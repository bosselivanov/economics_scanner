"use client";

import { useEffect, useState } from "react";

import { ResultsDashboard } from "@/components/results-dashboard";
import { ActionButton, Pill, SecondaryButton, Surface } from "@/components/ui";
import type { ScanResponse } from "@/lib/schema";
import { compactWhitespace } from "@/lib/utils";

const DEMO_PROMPTS = [
  "На рынке яблок спрос и предложение линейны. Государство вводит потолок цены ниже равновесной. Опишите, как изменятся объем продаж, дефицит и излишки потребителей и производителей.",
  "Монополист с постоянными предельными издержками продает товар на рынке с линейным спросом. Государство рассматривает введение потолка цены. Сравните монопольный режим и режим после регулирования.",
  "Два игрока одновременно выбирают высокую или низкую цену. В таблице выигрышей задана прибыль каждой фирмы. Найдите равновесие и объясните, почему совместно лучший исход может не совпадать с устойчивым.",
];

const FAVORITES_KEY = "economics-scanner:favorites";

function resultFingerprint(result: ScanResponse) {
  return `${result.detectedType}::${result.normalizedText}`;
}

function hasErrorMessage(
  payload: ScanResponse | { message?: string },
): payload is { message?: string } {
  return !("engine" in payload);
}

export function ScanWorkbench() {
  const [problemText, setProblemText] = useState("");
  const [result, setResult] = useState<ScanResponse | null>(null);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");

  useEffect(() => {
    const raw = window.localStorage.getItem(FAVORITES_KEY);
    if (raw) {
      try {
        const parsed = JSON.parse(raw) as string[];
        setFavorites(parsed);
      } catch {
        window.localStorage.removeItem(FAVORITES_KEY);
      }
    }
  }, []);

  useEffect(() => {
    if (!toast) {
      return;
    }

    const timeoutId = window.setTimeout(() => setToast(""), 2200);
    return () => window.clearTimeout(timeoutId);
  }, [toast]);

  async function handleScan() {
    setError("");
    const normalizedInput = compactWhitespace(problemText);

    if (normalizedInput.length < 24) {
      setError("Вставь более полное условие задачи, чтобы сканер нашел устойчивый паттерн.");
      return;
    }

    setIsPending(true);
    try {
      const response = await fetch("/api/scan", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ problemText: normalizedInput }),
      });

      const payload = (await response.json()) as ScanResponse | { message?: string };

      if (!response.ok) {
        throw new Error(
          hasErrorMessage(payload)
            ? payload.message ?? "Не удалось построить карточку."
            : "Не удалось построить карточку.",
        );
      }

      setResult(payload as ScanResponse);
      setToast("Карточка готова");
    } catch (scanError) {
      setError(
        scanError instanceof Error
          ? scanError.message
          : "Сканер не ответил. Попробуй отправить задачу еще раз.",
      );
    } finally {
      setIsPending(false);
    }
  }

  async function handleCopySkeleton() {
    if (!result) {
      return;
    }

    await navigator.clipboard.writeText(
      result.skeleton.steps.map((step, index) => `${index + 1}. ${step}`).join("\n"),
    );
    setToast("Скелет скопирован");
  }

  function handleToggleFavorite() {
    if (!result) {
      return;
    }

    const key = resultFingerprint(result);
    const nextFavorites = favorites.includes(key)
      ? favorites.filter((item) => item !== key)
      : [key, ...favorites].slice(0, 20);

    setFavorites(nextFavorites);
    window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(nextFavorites));
    setToast(nextFavorites.includes(key) ? "Добавлено в избранное" : "Удалено из избранного");
  }

  const isFavorite = result ? favorites.includes(resultFingerprint(result)) : false;

  return (
    <div className="space-y-8">
      <Surface className="relative overflow-hidden p-6 md:p-8">
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brass to-transparent" />
        <div className="absolute inset-0 bg-grid bg-[size:28px_28px] opacity-20" />
        <div className="relative grid gap-8 xl:grid-cols-[1.15fr,0.85fr]">
          <div className="space-y-6">
            <div className="space-y-4">
              <Pill className="border-brass/20 bg-brass/10 text-amber-800">
                MVP / Гостевой режим
              </Pill>
              <div className="space-y-3">
                <h1 className="font-display text-4xl leading-tight text-ink md:text-6xl">
                  Сканер олимпиадных задач по экономике
                </h1>
                <p className="max-w-2xl text-sm leading-7 text-slate-600 md:text-base">
                  Вставь условие задачи, а сервис определит тип, выделит модель,
                  твисты, скелет решения и ловушку авторов без численных вычислений.
                </p>
              </div>
            </div>

            <div className="rounded-[28px] border border-line bg-white/75 p-4 shadow-sm">
              <label htmlFor="problem-text" className="mb-3 block text-sm font-semibold text-ink">
                Текст задачи
              </label>
              <div className="relative overflow-hidden rounded-[24px] border border-line bg-cream/60">
                {isPending ? (
                  <div className="pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-brass/20 to-transparent animate-sweep" />
                ) : null}
                <textarea
                  id="problem-text"
                  value={problemText}
                  onChange={(event) => setProblemText(event.target.value)}
                  placeholder="Например: монополист продает товар на рынке с линейным спросом, государство вводит потолок цены..."
                  className="min-h-72 w-full resize-none bg-transparent px-5 py-4 text-sm leading-7 text-ink outline-none placeholder:text-slate-400"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <ActionButton onClick={handleScan} disabled={isPending}>
                {isPending ? "Сканирую паттерн..." : "Сканировать паттерн"}
              </ActionButton>
              <SecondaryButton
                onClick={() => {
                  setProblemText("");
                  setError("");
                }}
              >
                Очистить поле
              </SecondaryButton>
            </div>

            {error ? (
              <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            ) : null}
          </div>

          <div className="space-y-5">
            <Surface className="animate-floaty bg-ink px-6 py-6 text-white">
              <div className="space-y-3">
                <Pill className="border-white/15 bg-white/10 text-white">
                  Что уже умеет MVP
                </Pill>
                <ul className="space-y-3 text-sm leading-7 text-slate-100">
                  <li>Определяет тип задачи и выводит теги темы.</li>
                  <li>Строит 4 обязательных блока без вычислений.</li>
                  <li>Показывает нормализованный текст, который потом пригодится для OCR.</li>
                  <li>Сохраняет избранное локально для гостевого режима.</li>
                </ul>
              </div>
            </Surface>

            <Surface className="p-6">
              <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-2xl text-ink">Быстрые примеры</h2>
                  <p className="text-sm leading-7 text-slate-600">
                    Нажми, чтобы моментально подставить демо-задачу.
                  </p>
                </div>
                <Pill>{favorites.length} избранных</Pill>
              </div>
              <div className="space-y-3">
                {DEMO_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    onClick={() => setProblemText(prompt)}
                    className="w-full rounded-2xl border border-line bg-white/70 px-4 py-4 text-left text-sm leading-7 text-slate-700 transition hover:-translate-y-0.5 hover:bg-white"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </Surface>
          </div>
        </div>
      </Surface>

      {toast ? (
        <div className="fixed bottom-6 right-6 z-50 rounded-full border border-line bg-white/95 px-4 py-2 text-sm font-medium text-ink shadow-soft">
          {toast}
        </div>
      ) : null}

      {result ? (
        <ResultsDashboard
          isFavorite={isFavorite}
          onCopySkeleton={handleCopySkeleton}
          onToggleFavorite={handleToggleFavorite}
          result={result}
        />
      ) : (
        <Surface className="p-8">
          <div className="grid gap-6 md:grid-cols-4">
            {["Модель", "Твисты", "Скелет", "Ловушка"].map((card) => (
              <div
                key={card}
                className="rounded-[28px] border border-dashed border-line bg-white/50 p-6"
              >
                <Pill className="mb-4">{card}</Pill>
                <div className="space-y-3">
                  <div className="h-4 w-4/5 rounded-full bg-slate-200" />
                  <div className="h-4 w-full rounded-full bg-slate-100" />
                  <div className="h-4 w-3/4 rounded-full bg-slate-100" />
                </div>
              </div>
            ))}
          </div>
        </Surface>
      )}
    </div>
  );
}
