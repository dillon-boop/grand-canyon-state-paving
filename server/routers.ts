import { COOKIE_NAME } from "@shared/const";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { createQuoteRequest } from "./db";
import { dispatchNotifications } from "./leadNotifications";
import { dispatchSheetAppends } from "./leadSheetDispatcher";
import { leadAdminRouter } from "./leadAdminRouter";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  quote: router({
    submit: publicProcedure
      .input(
        z.object({
          name: z.string().trim().min(2).max(120),
          phone: z.string().trim().min(7).max(32),
          projectType: z.enum([
            "residential-driveway",
            "commercial-lot",
            "private-road",
          ]),
          submissionId: z.string().uuid().optional(),
        })
      )
      .mutation(async ({ input }) => {
        let lead: { id: number };
        try {
          lead = await createQuoteRequest({ ...input, email: null, location: "", details: "" });
        } catch (error) {
          if (error instanceof TRPCError && error.code === "CONFLICT") throw error;
          throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "We couldn’t save your request just now. Please retry or call (928) 660-0330." });
        }
        try {
          await dispatchNotifications(lead.id, 1);
        } catch {
          console.warn("[Lead notification] Dispatch deferred; the committed lead and outbox are retained.");
        }
        try {
          await dispatchSheetAppends(lead.id, 1);
        } catch {
          console.warn("[Lead Sheets] Dispatch deferred; the committed lead and append intent are retained.");
        }

        return { success: true } as const;
      }),
  }),
  leadAdmin: leadAdminRouter,
});

export type AppRouter = typeof appRouter;
