import { NextResponse } from "next/server";
import { z } from "zod";

import { scanProblem } from "@/lib/scan";
import { compactWhitespace } from "@/lib/utils";

const requestSchema = z.object({
  problemText: z.string().trim().min(24).max(12000),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { problemText } = requestSchema.parse(body);
    const result = await scanProblem(compactWhitespace(problemText));

    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          message:
            "Нужно вставить более полный текст задачи. Минимум несколько осмысленных предложений.",
        },
        { status: 400 },
      );
    }

    return NextResponse.json(
      {
        message:
          "Сканер временно не смог собрать карточку. Попробуй еще раз через несколько секунд.",
      },
      { status: 500 },
    );
  }
}

