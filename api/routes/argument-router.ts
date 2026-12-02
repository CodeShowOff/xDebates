import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { createArgumentInputSchema } from "@contracts/debate-inputs";
import { createRouter, publicQuery, authedQuery } from "../core/middleware";
import {
  findDebateById,
  insertArgument,
  listDebateArguments,
} from "../queries/debates";

export const argumentRouter = createRouter({
  listByDebate: publicQuery
    .input(
      z.object({
        debateId: z.number().int().positive(),
        limit: z.number().int().min(1).max(200).default(100),
      })
    )
    .query(({ input }) => listDebateArguments(input.debateId, input.limit)),

  create: authedQuery
    .input(createArgumentInputSchema)
    .mutation(async ({ ctx, input }) => {
      const debate = await findDebateById(input.debateId);
      if (!debate) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Debate not found",
        });
      }

      const argument = await insertArgument(ctx.user.id, input);
      return argument;
    }),
});
