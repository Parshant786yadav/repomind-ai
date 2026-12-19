import React from "react";

function renderInline(text: string): React.ReactNode[] {
  const tokens = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g);
  return tokens.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-slate-900">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      return (
        <em key={idx} className="italic text-slate-800">
          {part.slice(1, -1)}
        </em>
      );
    }
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <code
          key={idx}
          className="font-mono text-xs bg-slate-200/70 text-slate-800 px-1.5 py-0.5 rounded break-all"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export function MarkdownRenderer({ content }: { content: string }) {
  const lines = content.split(/\r?\n/);
  const elements: React.ReactNode[] = [];
  let listItems: string[] = [];
  let listType: "ul" | "ol" | null = null;

  const flushList = (keyPrefix: string) => {
    if (listItems.length === 0) return;
    if (listType === "ol") {
      elements.push(
        <ol key={`${keyPrefix}-ol`} className="list-decimal list-inside space-y-1 my-2 text-slate-800">
          {listItems.map((item, i) => (
            <li key={i} className="leading-relaxed">
              {renderInline(item)}
            </li>
          ))}
        </ol>
      );
    } else {
      elements.push(
        <ul key={`${keyPrefix}-ul`} className="list-disc list-inside space-y-1 my-2 text-slate-800">
          {listItems.map((item, i) => (
            <li key={i} className="leading-relaxed">
              {renderInline(item)}
            </li>
          ))}
        </ul>
      );
    }
    listItems = [];
    listType = null;
  };

  lines.forEach((rawLine, idx) => {
    const line = rawLine.trim();
    if (!line) {
      flushList(`line-${idx}`);
      return;
    }

    const headingMatch = line.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      flushList(`line-${idx}`);
      const level = headingMatch[1].length;
      const text = headingMatch[2];
      const cls =
        level <= 2
          ? "text-base font-bold text-slate-900 mt-3 mb-1.5"
          : "text-sm font-bold text-slate-900 mt-3 mb-1";
      elements.push(
        <h4 key={`h-${idx}`} className={cls}>
          {renderInline(text)}
        </h4>
      );
      return;
    }

    const ulMatch = line.match(/^[-*]\s+(.+)$/);
    if (ulMatch) {
      if (listType === "ol") flushList(`line-${idx}`);
      listType = "ul";
      listItems.push(ulMatch[1]);
      return;
    }

    const olMatch = line.match(/^\d+\.\s+(.+)$/);
    if (olMatch) {
      if (listType === "ul") flushList(`line-${idx}`);
      listType = "ol";
      listItems.push(olMatch[1]);
      return;
    }

    flushList(`line-${idx}`);
    elements.push(
      <p key={`p-${idx}`} className="leading-relaxed text-slate-800 my-1.5">
        {renderInline(line)}
      </p>
    );
  });

  flushList("end");

  return <div className="text-sm break-words">{elements}</div>;
}
