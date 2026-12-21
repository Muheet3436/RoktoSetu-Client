"use client";

import { Fragment, useMemo } from "react";

// Safe, dependency-free Markdown renderer. It returns React elements only, so
// model output is always escaped by React (raw HTML is shown as plain text)
// and never injected with dangerouslySetInnerHTML.
const SAFE_LINK = /^https?:\/\//i;
const INLINE_SOURCE =
  "`([^`\\n]+)`|\\*\\*([^*\\n]+)\\*\\*|__([^_\\n]+)__|\\*([^*\\n]+)\\*|(?<![\\w])_([^_\\n]+)_(?![\\w])|\\[([^\\]\\n]+)\\]\\(([^()\\s]+)\\)";

function renderInline(text, keyPrefix, depth = 0) {
  if (depth > 3) return [text];
  const nodes = [];
  const pattern = new RegExp(INLINE_SOURCE, "g");
  let lastIndex = 0;

  for (const match of text.matchAll(pattern)) {
    if (match.index > lastIndex) nodes.push(text.slice(lastIndex, match.index));
    const key = `${keyPrefix}-${nodes.length}`;
    const [, inlineCode, boldStar, boldUnderscore, italicStar, italicUnderscore, linkLabel, linkUrl] = match;

    if (inlineCode !== undefined) {
      nodes.push(
        <code
          key={key}
          className="rounded bg-[#EEF1F5] px-1 py-0.5 font-mono text-[0.82em] text-[#8D263D]"
        >
          {inlineCode}
        </code>,
      );
    } else if (boldStar !== undefined || boldUnderscore !== undefined) {
      nodes.push(
        <strong key={key} className="font-bold text-[#172B45]">
          {renderInline(boldStar ?? boldUnderscore, key, depth + 1)}
        </strong>,
      );
    } else if (italicStar !== undefined || italicUnderscore !== undefined) {
      nodes.push(
        <em key={key}>{renderInline(italicStar ?? italicUnderscore, key, depth + 1)}</em>,
      );
    } else if (linkLabel !== undefined) {
      if (SAFE_LINK.test(linkUrl)) {
        nodes.push(
          <a
            key={key}
            href={linkUrl}
            target="_blank"
            rel="noopener noreferrer nofollow"
            className="break-all font-semibold text-[#8D263D] underline decoration-[#8D263D]/40 underline-offset-2 hover:text-[#172B45]"
          >
            {renderInline(linkLabel, key, depth + 1)}
          </a>,
        );
      } else {
        nodes.push(`${linkLabel} (${linkUrl})`);
      }
    }
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) nodes.push(text.slice(lastIndex));
  return nodes;
}

const UL_PATTERN = /^\s*[-*•]\s+/;
const OL_PATTERN = /^\s*(?:\d+|[০-৯]+)[.)]\s+/;

function isBlockStart(line) {
  return (
    /^\s*```/.test(line) ||
    /^\s*#{1,4}\s+/.test(line) ||
    /^\s*>\s?/.test(line) ||
    UL_PATTERN.test(line) ||
    OL_PATTERN.test(line) ||
    /^\s*([-*_])(\s*\1){2,}\s*$/.test(line)
  );
}

function parseBlocks(source) {
  const lines = String(source ?? "").replace(/\r\n?/g, "\n").split("\n");
  const blocks = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (!line.trim()) {
      i += 1;
      continue;
    }

    const fence = line.match(/^\s*```/);
    if (fence) {
      const codeLines = [];
      i += 1;
      while (i < lines.length && !/^\s*```/.test(lines[i])) {
        codeLines.push(lines[i]);
        i += 1;
      }
      if (i < lines.length) i += 1;
      blocks.push({ type: "code", text: codeLines.join("\n") });
      continue;
    }

    const heading = line.match(/^\s*(#{1,4})\s+(.*)$/);
    if (heading) {
      blocks.push({ type: "heading", level: heading[1].length, text: heading[2].trim() });
      i += 1;
      continue;
    }

    if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(line)) {
      blocks.push({ type: "hr" });
      i += 1;
      continue;
    }

    if (/^\s*>\s?/.test(line)) {
      const quoteLines = [];
      while (i < lines.length && /^\s*>\s?/.test(lines[i])) {
        quoteLines.push(lines[i].replace(/^\s*>\s?/, ""));
        i += 1;
      }
      blocks.push({ type: "quote", lines: quoteLines });
      continue;
    }

    if (UL_PATTERN.test(line)) {
      const items = [];
      while (i < lines.length && UL_PATTERN.test(lines[i])) {
        items.push(lines[i].replace(UL_PATTERN, ""));
        i += 1;
      }
      blocks.push({ type: "list", ordered: false, items });
      continue;
    }

    if (OL_PATTERN.test(line)) {
      const items = [];
      while (i < lines.length && OL_PATTERN.test(lines[i])) {
        items.push(lines[i].replace(OL_PATTERN, ""));
        i += 1;
      }
      blocks.push({ type: "list", ordered: true, items });
      continue;
    }

    const paraLines = [];
    while (i < lines.length && lines[i].trim() && !isBlockStart(lines[i])) {
      paraLines.push(lines[i].trim());
      i += 1;
    }
    if (paraLines.length) {
      blocks.push({ type: "p", lines: paraLines });
    } else {
      i += 1; // Safety: always make progress.
    }
  }

  return blocks;
}

function renderLines(lines, keyPrefix) {
  return lines.map((line, index) => (
    <Fragment key={`${keyPrefix}-l${index}`}>
      {index > 0 ? <br /> : null}
      {renderInline(line, `${keyPrefix}-i${index}`)}
    </Fragment>
  ));
}

function renderBlock(block, index) {
  const key = `b-${index}`;
  switch (block.type) {
    case "heading": {
      const sizes = {
        1: "text-base",
        2: "text-[15px]",
        3: "text-sm",
        4: "text-sm",
      };
      const Tag = `h${Math.min(Math.max(block.level, 1), 4)}`;
      return (
        <Tag key={key} className={`mb-1.5 mt-3 font-extrabold leading-snug text-[#172B45] first:mt-0 ${sizes[block.level]}`}>
          {renderInline(block.text, key)}
        </Tag>
      );
    }
    case "code":
      return (
        <pre key={key} className="my-2 overflow-x-auto rounded-xl bg-[#172B45] p-3 font-mono text-xs leading-relaxed text-[#F7F8FA] first:mt-0 last:mb-0">
          <code>{block.text}</code>
        </pre>
      );
    case "quote":
      return (
        <blockquote key={key} className="my-2 border-l-[3px] border-[#8D263D]/50 bg-[#F7F8FA] py-1.5 pl-3 pr-2 text-[#475569] first:mt-0 last:mb-0">
          {renderLines(block.lines, key)}
        </blockquote>
      );
    case "list": {
      const ListTag = block.ordered ? "ol" : "ul";
      return (
        <ListTag
          key={key}
          className={`my-2 space-y-1 pl-5 first:mt-0 last:mb-0 marker:font-semibold marker:text-[#8D263D] ${
            block.ordered ? "list-decimal" : "list-disc"
          }`}
        >
          {block.items.map((item, itemIndex) => (
            <li key={`${key}-${itemIndex}`} className="pl-0.5">
              {renderInline(item, `${key}-${itemIndex}`)}
            </li>
          ))}
        </ListTag>
      );
    }
    case "hr":
      return <hr key={key} className="my-3 border-[#DCE3EA]" />;
    case "p":
    default:
      return (
        <p key={key} className="my-1.5 first:mt-0 last:mb-0">
          {renderLines(block.lines, key)}
        </p>
      );
  }
}

export default function ChatMarkdown({ content, className = "" }) {
  const blocks = useMemo(() => parseBlocks(content), [content]);
  return (
    <div className={`min-w-0 break-words text-sm leading-relaxed text-[#202938] [overflow-wrap:anywhere] ${className}`}>
      {blocks.map((block, index) => renderBlock(block, index))}
    </div>
  );
}
