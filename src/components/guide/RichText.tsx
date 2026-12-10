import { Fragment, type ReactNode } from "react";

/** Markdown mínimo e seguro: parágrafos, listas com "- ", **negrito** e links http(s). */
function inline(text: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|https?:\/\/[^\s)]+)/g);
  return parts.map((p, i) => {
    if (p.startsWith("**") && p.endsWith("**")) return <strong key={i}>{p.slice(2, -2)}</strong>;
    if (/^https?:\/\//.test(p))
      return (
        <a key={i} href={p} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 break-all">
          {p.replace(/^https?:\/\//, "")}
        </a>
      );
    return <Fragment key={i}>{p}</Fragment>;
  });
}

export function RichText({ text, className = "" }: { text?: string | null; className?: string }) {
  if (!text?.trim()) return null;
  const blocks = text.replace(/\r/g, "").split(/\n{2,}/);
  return (
    <div className={`prose-guide ${className}`}>
      {blocks.map((b, i) => {
        const lines = b.split("\n").filter((l) => l.trim());
        if (lines.length && lines.every((l) => /^\s*[-•*]\s+/.test(l)))
          return (
            <ul key={i}>
              {lines.map((l, j) => (
                <li key={j}>{inline(l.replace(/^\s*[-•*]\s+/, ""))}</li>
              ))}
            </ul>
          );
        return (
          <p key={i}>
            {lines.map((l, j) => (
              <Fragment key={j}>
                {j > 0 && <br />}
                {inline(l)}
              </Fragment>
            ))}
          </p>
        );
      })}
    </div>
  );
}

/** Versão texto puro para o PDF. */
export function parseBlocks(text?: string | null): { type: "p" | "ul"; lines: string[] }[] {
  if (!text?.trim()) return [];
  return text
    .replace(/\r/g, "")
    .split(/\n{2,}/)
    .map((b) => {
      const lines = b.split("\n").filter((l) => l.trim());
      const isList = lines.length > 0 && lines.every((l) => /^\s*[-•*]\s+/.test(l));
      return {
        type: isList ? ("ul" as const) : ("p" as const),
        lines: isList ? lines.map((l) => l.replace(/^\s*[-•*]\s+/, "")) : lines,
      };
    });
}
