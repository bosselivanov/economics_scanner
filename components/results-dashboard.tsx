"use client";

import { useMemo } from "react";

import { MarkdownMath } from "@/components/markdown-math";
import { ActionButton, Pill, SecondaryButton, Surface } from "@/components/ui";
import type { ScanResponse } from "@/lib/schema";

type ResultsDashboardProps = {
  result: ScanResponse;
  isFavorite: boolean;
  onCopySkeleton: () => Promise<void> | void;
  onToggleFavorite: () => void;
};

const confidenceLabel: Record<ScanResponse["confidence"], string> = {
  high: "Высокая уверенность",
  medium: "Средняя уверенность",
  low: "Низкая уверенность",
};

export function ResultsDashboard({
  result,
  isFavorite,
  onCopySkeleton,
  onToggleFavorite,
}: ResultsDashboardProps) {
  const skeletonText = useMemo(
    () =>
      result.skeleton.steps
        .map((step, index) => `${index + 1}. ${step}`)
        .join("\n"),
    [result.skeleton.steps],
  );

  return (
    <section className="space-y-6">
      <Surface className="overflow-hidden p-6 md:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <Pill>{result.detectedType}</Pill>
              <Pill className="border-lagoon/20 bg-lagoon/10 text-lagoon">
                {confidenceLabel[result.confidence]}
              </Pill>
              <Pill className="border-brass/20 bg-brass/10 text-amber-800">
                {result.engine === "gemini" ? "Gemini" : "Локальный fallback"}
              </Pill>
            </div>
            <div className="space-y-2">
              <h2 className="font-display text-3xl text-ink md:text-4xl">
                Карточка паттерна
              </h2>
              <p className="max-w-3xl text-sm leading-7 text-slate-600 md:text-base">
                Сервис определил тип задачи, выделил модель и собрал методологический
                скелет без вычислений и числового ответа.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {result.tags.map((tag) => (
                <Pill key={tag} className="normal-case tracking-normal">
                  #{tag}
                </Pill>
              ))}
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <ActionButton onClick={onCopySkeleton}>Скопировать скелет</ActionButton>
            <SecondaryButton onClick={onToggleFavorite}>
              {isFavorite ? "Убрать из избранного" : "Сохранить в избранное"}
            </SecondaryButton>
          </div>
        </div>
      </Surface>

      <div className="grid gap-6 xl:grid-cols-[1.3fr,0.7fr]">
        <div className="grid gap-6 md:grid-cols-2">
          <Surface className="p-6">
            <div className="mb-4 flex items-center gap-3">
              <Pill className="border-brass/20 bg-brass/10 text-amber-800">
                Базовый ствол
              </Pill>
              <span className="text-xs uppercase tracking-[0.16em] text-slate-500">
                Тема и модель
              </span>
            </div>
            <div className="space-y-4">
              <h3 className="font-display text-2xl text-ink">{result.model.title}</h3>
              <MarkdownMath content={result.model.summary} />
              <ul className="space-y-3 text-sm leading-7 text-slate-700">
                {result.model.keyQuestions.map((question) => (
                  <li key={question} className="rounded-2xl bg-white/70 px-4 py-3">
                    <MarkdownMath content={question} />
                  </li>
                ))}
              </ul>
            </div>
          </Surface>

          <Surface className="p-6">
            <div className="mb-4 flex items-center gap-3">
              <Pill className="border-lagoon/20 bg-lagoon/10 text-lagoon">
                Обвесы
              </Pill>
              <span className="text-xs uppercase tracking-[0.16em] text-slate-500">
                Твисты и модификаторы
              </span>
            </div>
            <div className="space-y-4">
              <MarkdownMath content={result.twists.summary} />
              <ul className="space-y-3 text-sm leading-7 text-slate-700">
                {result.twists.items.map((twist) => (
                  <li key={twist} className="rounded-2xl bg-white/70 px-4 py-3">
                    <MarkdownMath content={twist} />
                  </li>
                ))}
              </ul>
            </div>
          </Surface>

          <Surface className="p-6 md:col-span-2">
            <div className="mb-4 flex items-center gap-3">
              <Pill className="border-ink/10 bg-ink/5 text-ink">Скелет</Pill>
              <span className="text-xs uppercase tracking-[0.16em] text-slate-500">
                Алгоритм без расчётов
              </span>
            </div>
            <div className="space-y-5">
              <MarkdownMath content={result.skeleton.overview} />
              <ol className="space-y-3">
                {result.skeleton.steps.map((step, index) => (
                  <li
                    key={step}
                    className="flex gap-4 rounded-2xl bg-white/75 px-4 py-4 text-sm leading-7 text-slate-700"
                  >
                    <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ink text-xs font-semibold text-white">
                      {index + 1}
                    </span>
                    <MarkdownMath content={step} />
                  </li>
                ))}
              </ol>
            </div>
          </Surface>
        </div>

        <div className="space-y-6">
          <Surface className="p-6">
            <div className="mb-4 flex items-center gap-3">
              <Pill className="border-ember/20 bg-amber-100 text-amber-800">
                Ловушка
              </Pill>
              <span className="text-xs uppercase tracking-[0.16em] text-slate-500">
                Где чаще ошибаются
              </span>
            </div>
            <div className="space-y-4">
              <h3 className="font-display text-2xl text-ink">{result.trap.title}</h3>
              <MarkdownMath content={result.trap.summary} />
              <ul className="space-y-3 text-sm leading-7 text-slate-700">
                {result.trap.checks.map((check) => (
                  <li key={check} className="rounded-2xl bg-white/70 px-4 py-3">
                    <MarkdownMath content={check} />
                  </li>
                ))}
              </ul>
            </div>
          </Surface>

          <Surface className="p-6">
            <div className="mb-4 flex items-center gap-3">
              <Pill className="normal-case tracking-normal">Текст после разбора</Pill>
            </div>
            <p className="mb-4 text-sm leading-7 text-slate-600">
              Этот блок пригодится и для будущего OCR: здесь пользователь сможет
              проверить, что сервис понял условие корректно.
            </p>
            <div className="rounded-3xl border border-line bg-white/80 p-4 text-sm leading-7 text-slate-700">
              {result.normalizedText}
            </div>
          </Surface>

          <Surface className="p-6">
            <div className="mb-4 flex items-center gap-3">
              <Pill className="normal-case tracking-normal">Быстрый экспорт</Pill>
            </div>
            <textarea
              readOnly
              value={skeletonText}
              className="min-h-40 w-full resize-none rounded-3xl border border-line bg-white/80 p-4 text-sm leading-7 text-slate-700 outline-none"
            />
          </Surface>
        </div>
      </div>
    </section>
  );
}

