import { z } from "zod";

export const DEBATE_CATEGORIES = [
  "politics",
  "technology",
  "science",
  "philosophy",
  "ethics",
  "economics",
  "environment",
  "health",
  "education",
  "society",
  "sports",
  "entertainment",
  "other",
] as const;

export type DebateCategory = (typeof DEBATE_CATEGORIES)[number];

export const ARGUMENT_SIDES = ["for", "against"] as const;
export type ArgumentSide = (typeof ARGUMENT_SIDES)[number];

export const createDebateInputSchema = z.object({
  title: z
    .string()
    .trim()
    .min(5, "Debate title must be at least 5 characters")
    .max(500, "Debate title must be 500 characters or fewer"),
  topic: z
    .string()
    .trim()
    .min(2, "Topic must be at least 2 characters")
    .max(500, "Topic must be 500 characters or fewer"),
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters")
    .max(5000, "Description must be 5000 characters or fewer"),
  category: z.enum(DEBATE_CATEGORIES).default("other"),
});

export type CreateDebateInput = z.infer<typeof createDebateInputSchema>;

export const createArgumentInputSchema = z.object({
  debateId: z.number().int().positive(),
  side: z.enum(ARGUMENT_SIDES),
  title: z
    .string()
    .trim()
    .min(3, "Argument title must be at least 3 characters")
    .max(500, "Argument title must be 500 characters or fewer"),
  content: z
    .string()
    .trim()
    .min(5, "Argument body must be at least 5 characters")
    .max(10000, "Argument body must be 10000 characters or fewer"),
  evidence: z
    .string()
    .trim()
    .max(2000, "Evidence note must be 2000 characters or fewer")
    .optional(),
});

export type CreateArgumentInput = z.infer<typeof createArgumentInputSchema>;
