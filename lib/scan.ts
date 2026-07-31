import { GoogleGenerativeAI } from "@google/generative-ai";

import { buildFallbackScanResponse } from "@/lib/fallback";
import { ECON_SCAN_SYSTEM_PROMPT } from "@/lib/prompt";
import { scanResponseSchema, type ScanResponse } from "@/lib/schema";
import { compactWhitespace } from "@/lib/utils";

const FORBIDDEN_PATTERN =
  /(?:ответ|итогов|получаем|равно\s*\d|\d+\s*[-+/*=<>]\s*\d|=\s*\d)/i;

function hasForbiddenDetail(candidate: ScanResponse) {
  const fields = [
    candidate.detectedType,
    candidate.normalizedText,
    candidate.model.title,
    candidate.model.summary,
    ...candidate.model.keyQuestions,
    candidate.twists.summary,
    ...candidate.twists.items,
    candidate.skeleton.overview,
    ...candidate.skeleton.steps,
    candidate.trap.title,
    candidate.trap.summary,
    ...candidate.trap.checks,
  ];

  return fields.some((field) => FORBIDDEN_PATTERN.test(field));
}

function normalizeCandidate(candidate: ScanResponse): ScanResponse {
  return {
    ...candidate,
    normalizedText: compactWhitespace(candidate.normalizedText),
    tags: candidate.tags.map(compactWhitespace),
    model: {
      ...candidate.model,
      title: compactWhitespace(candidate.model.title),
      summary: compactWhitespace(candidate.model.summary),
      keyQuestions: candidate.model.keyQuestions.map(compactWhitespace),
    },
    twists: {
      ...candidate.twists,
      summary: compactWhitespace(candidate.twists.summary),
      items: candidate.twists.items.map(compactWhitespace),
    },
    skeleton: {
      ...candidate.skeleton,
      overview: compactWhitespace(candidate.skeleton.overview),
      steps: candidate.skeleton.steps.map(compactWhitespace),
    },
    trap: {
      ...candidate.trap,
      title: compactWhitespace(candidate.trap.title),
      summary: compactWhitespace(candidate.trap.summary),
      checks: candidate.trap.checks.map(compactWhitespace),
    },
  };
}

async function scanWithGemini(problemText: string): Promise<ScanResponse> {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return buildFallbackScanResponse(problemText);
  }

  const client = new GoogleGenerativeAI(apiKey);
  const model = client.getGenerativeModel({
    model: process.env.GEMINI_MODEL ?? "gemini-1.5-flash",
    systemInstruction: ECON_SCAN_SYSTEM_PROMPT,
  });

  const result = await model.generateContent({
    contents: [
      {
        role: "user",
        parts: [
          {
            text: `Проанализируй задачу и верни JSON по правилам.\n\n${problemText}`,
          },
        ],
      },
    ],
    generationConfig: {
      temperature: 0.2,
      topP: 0.8,
      responseMimeType: "application/json",
    },
  });

  const rawText = result.response.text();
  const parsed = JSON.parse(rawText) as unknown;
  const candidate = normalizeCandidate(scanResponseSchema.parse(parsed));

  if (hasForbiddenDetail(candidate)) {
    return buildFallbackScanResponse(problemText);
  }

  return candidate;
}

export async function scanProblem(problemText: string) {
  try {
    return await scanWithGemini(problemText);
  } catch {
    return buildFallbackScanResponse(problemText);
  }
}

