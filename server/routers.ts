import { COOKIE_NAME } from "@shared/const";
import { z } from "zod";
import { createQuoteRequest } from "./db";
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
        })
      )
      .mutation(async ({ input }) => {
        await createQuoteRequest({
          ...input,
          email: null,
          location: "",
          details: "",
        });

        return { success: true } as const;
      }),
  }),
});

export type AppRouter = typeof appRouter;
