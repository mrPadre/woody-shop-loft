import React from "react";

/**
 * Minimal safe markdown → React nodes (no raw HTML).
 * Supports: # ## ###, paragraphs, **bold**, *italic*, `code`, - lists, > quote, [text](url).
 */
export function renderMarkdown(source: string): React.ReactNode {
  const lines = source.replace(/\r\n/g, "\n").split("\n");
  const nodes: React.ReactNode[] = [];
  let para: string[] = [];
  let list: string[] = [];
  let quote: string[] = [];
  let key = 0;

  const flushPara = () => {
    if (!para.length) return;
    nodes.push(<p key={key++}>{inline(para.join(" "))}</p>);
    para = [];
  };
  const flushList = () => {
    if (!list.length) return;
    nodes.push(
      <ul key={key++}>
        {list.map((item, i) => (
          <li key={i}>{inline(item)}</li>
        ))}
      </ul>,
    );
    list = [];
  };
  const flushQuote = () => {
    if (!quote.length) return;
    nodes.push(<blockquote key={key++}>{inline(quote.join(" "))}</blockquote>);
    quote = [];
  };
  const flushAll = () => {
    flushPara();
    flushList();
    flushQuote();
  };

  for (const raw of lines) {
    const line = raw.trimEnd();
    if (!line.trim()) {
      flushAll();
      continue;
    }
    const h = /^(#{1,3})\s+(.*)$/.exec(line);
    if (h) {
      flushAll();
      const level = h[1].length;
      const Tag = (`h${Math.min(level + 2, 6)}` as "h3" | "h4" | "h5") ;
      nodes.push(<Tag key={key++}>{inline(h[2])}</Tag>);
      continue;
    }
    if (/^[-*]\s+/.test(line)) {
      flushPara();
      flushQuote();
      list.push(line.replace(/^[-*]\s+/, ""));
      continue;
    }
    if (/^>\s?/.test(line)) {
      flushPara();
      flushList();
      quote.push(line.replace(/^>\s?/, ""));
      continue;
    }
    flushList();
    flushQuote();
    para.push(line.trim());
  }
  flushAll();
  return nodes;
}

function inline(text: string): React.ReactNode {
  const parts: React.ReactNode[] = [];
  const re =
    /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let k = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    const token = m[0];
    if (token.startsWith("**")) {
      parts.push(<strong key={k++}>{token.slice(2, -2)}</strong>);
    } else if (token.startsWith("*")) {
      parts.push(<em key={k++}>{token.slice(1, -1)}</em>);
    } else if (token.startsWith("`")) {
      parts.push(<code key={k++}>{token.slice(1, -1)}</code>);
    } else {
      const lm = /\[([^\]]+)\]\(([^)]+)\)/.exec(token);
      if (lm) {
        const href = lm[2];
        const safe = /^(https?:\/\/|\/|#)/i.test(href) ? href : "#";
        parts.push(
          <a key={k++} href={safe} rel="noopener noreferrer">
            {lm[1]}
          </a>,
        );
      }
    }
    last = m.index + token.length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts;
}
