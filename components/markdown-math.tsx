"use client";

import ReactMarkdown from "react-markdown";
import rehypeKatex from "rehype-katex";
import remarkMath from "remark-math";

type MarkdownMathProps = {
  content: string;
};

export function MarkdownMath({ content }: MarkdownMathProps) {
  return (
    <div className="prose prose-slate max-w-none text-sm leading-7 prose-p:my-0 prose-strong:text-ink prose-li:my-1">
      <ReactMarkdown rehypePlugins={[rehypeKatex]} remarkPlugins={[remarkMath]}>
        {content}
      </ReactMarkdown>
    </div>
  );
}
