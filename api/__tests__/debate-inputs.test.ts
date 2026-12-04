import { describe, expect, it } from "vitest";
import {
  createArgumentInputSchema,
  createDebateInputSchema,
} from "@contracts/debate-inputs";

describe("Debate & Argument Input Models", () => {
  it("validates debate creation input fields", () => {
    const valid = createDebateInputSchema.safeParse({
      title: "Should open-source AI weights be regulated?",
      topic: "AI Policy",
      description:
        "Debating whether safety audits or open access best serves society.",
      category: "technology",
    });

    expect(valid.success).toBe(true);

    const invalid = createDebateInputSchema.safeParse({
      title: "Hi",
      topic: "A",
      description: "Short",
      category: "invalid_category",
    });

    expect(invalid.success).toBe(false);
  });

  it("validates argument input fields for both sides", () => {
    const forArg = createArgumentInputSchema.safeParse({
      debateId: 12,
      side: "for",
      title: "Independent audits improve transparency",
      content:
        "Open-weight inspection lets researchers identify edge-case vulnerabilities early.",
      evidence: "Peer-reviewed audit benchmarks",
    });

    expect(forArg.success).toBe(true);

    const badSide = createArgumentInputSchema.safeParse({
      debateId: 12,
      side: "neutral",
      title: "Valid title",
      content: "Valid body content here.",
    });

    expect(badSide.success).toBe(false);
  });
});
