import { eq, sql } from "drizzle-orm";
import { randomInt, randomUUID } from "node:crypto";
import { TRPCError } from "@trpc/server";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertQuoteRequest, InsertUser, quoteNotifications, quoteRequests, quoteSheetAppends, users } from "../drizzle/schema";
import { notificationRecipients } from "./leadEmail";
import { sheetRowValues } from "./leadSheets";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function createQuoteRequest(request: InsertQuoteRequest) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database is not available");
  }

  const recipients = notificationRecipients();
  const submissionId = request.submissionId ?? randomUUID();
  return db.transaction(async tx => {
    // A duplicate UUID takes the quote-row lock without overwriting any lead data.
    await tx.insert(quoteRequests).values({ ...request, submissionId, submittedAtMs: Date.now() }).onDuplicateKeyUpdate({
      set: { id: sql`${quoteRequests.id}` },
    });
    const [lead] = await tx.select().from(quoteRequests).where(eq(quoteRequests.submissionId, submissionId)).limit(1).for("update");
    if (!lead) throw new Error("Quote write could not be verified");
    if (lead.name !== request.name || lead.phone !== request.phone || lead.projectType !== request.projectType) {
      throw new TRPCError({ code: "CONFLICT", message: "This request reference belongs to a different submission. Please start a new request." });
    }
    const existing = await tx.select({ id: quoteNotifications.id }).from(quoteNotifications)
      .where(eq(quoteNotifications.quoteRequestId, lead.id)).limit(1).for("update");
    if (existing.length === 0) {
      const now = Date.now();
      await tx.insert(quoteNotifications).values(recipients.map(recipient => ({
        id: randomUUID(), quoteRequestId: lead.id, recipient,
        status: "pending" as const, availableAt: now, createdAt: now, updatedAt: now,
      })));
    }
    // Old deployed clients/rows have no submittedAtMs. Do not create Sheets
    // intents for those historical leads, even if an old UUID is retried.
    if (lead.submittedAtMs !== null) {
      const existingSheet = await tx.select({ id: quoteSheetAppends.id }).from(quoteSheetAppends)
        .where(eq(quoteSheetAppends.quoteRequestId, lead.id)).limit(1).for("update");
      if (existingSheet.length === 0) {
        const now = Date.now();
        await tx.insert(quoteSheetAppends).values({ id: randomUUID(), quoteRequestId: lead.id,
          metadataId: randomInt(1, 2_000_000_000), valuesJson: JSON.stringify(sheetRowValues(lead)),
          status: "pending", availableAt: now, createdAt: now, updatedAt: now });
      }
    }
    return { id: lead.id };
  });
}
