import type { Metadata } from "next";

import "./globals.css";

export const metadata: Metadata = {
  title: "Сканер Олимпиадных Задач",
  description:
    "MVP веб-сервиса, который распознает тип экономической задачи и выдает логический скелет решения без вычислений.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}
