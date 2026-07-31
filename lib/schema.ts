import { z } from "zod";

const boundedText = z.string().trim().min(3).max(600);

export const scanResponseSchema = z.object({
  engine: z.enum(["gemini", "local-fallback"]),
  detectedType: boundedText,
  confidence: z.enum(["high", "medium", "low"]),
  tags: z.array(boundedText).min(2).max(6),
  normalizedText: z.string().trim().min(20).max(10000),
  model: z.object({
    title: boundedText,
    summary: z.string().trim().min(12).max(800),
    keyQuestions: z.array(boundedText).min(2).max(5),
  }),
  twists: z.object({
    summary: z.string().trim().min(12).max(800),
    items: z.array(boundedText).min(2).max(6),
  }),
  skeleton: z.object({
    overview: z.string().trim().min(12).max(800),
    steps: z.array(z.string().trim().min(8).max(400)).min(4).max(8),
  }),
  trap: z.object({
    title: boundedText,
    summary: z.string().trim().min(12).max(800),
    checks: z.array(boundedText).min(2).max(5),
  }),
  safety: z.object({
    noCalculations: z.boolean(),
    noNumericAnswer: z.boolean(),
  }),
});

export type ScanResponse = z.infer<typeof scanResponseSchema>;

