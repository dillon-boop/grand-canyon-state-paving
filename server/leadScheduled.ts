import type { Express, Request, Response } from "express";
import { sdk } from "./_core/sdk";
import { dispatchNotifications } from "./leadNotifications";
import { dispatchSheetAppends } from "./leadSheetDispatcher";
import { recordWorkerRun, workerStatus } from "./leadStore";

export async function leadRetryHandler(req: Request, res: Response) {
  let actor;
  try { actor = await sdk.authenticateRequest(req); } catch { return res.status(403).json({ error: "cron-only" }); }
  if (!actor.isCron || !actor.taskUid) return res.status(403).json({ error: "cron-only" });
  try {
    const worker = await workerStatus();
    if (!worker || worker.scheduleCronTaskUid !== actor.taskUid) return res.json({ ok: true, skipped: "orphan" });
    const result = await dispatchNotifications(undefined, 5);
    const sheets = await dispatchSheetAppends(undefined, 2);
    await recordWorkerRun(actor.taskUid, null);
    return res.json({ ok: true, ...result, ...sheets });
  } catch {
    await recordWorkerRun(actor.taskUid, "Notification worker failed; stored leads remain intact.").catch(() => undefined);
    return res.status(500).json({ error: "Notification worker failed; stored leads remain intact.", context: { taskUid: actor.taskUid, url: "/api/scheduled/lead-notifications" }, timestamp: Date.now() });
  }
}

export function registerLeadScheduledRoutes(app: Express) {
  app.post("/api/scheduled/lead-notifications", leadRetryHandler);
}
