import React from 'react';

export function slugifyHeading(text: string) {
  return String(text)
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 70);
}

export type Heading = { id: string; text: string; level: number };

export function extractHeadings(source: string): Heading[] {
  if (!source) return [];
  const headings: Heading[] = [];
  const seen = new Map<string, number>();
  for (const raw of source.split('\n')) {
    const match = /^(#{2,3})\s+(.*)$/.exec(raw.trim());
    if (!match) continue;
    const text = match[2].replace(/[*`]/g, '').trim();
    let id = slugifyHeading(text) || 'section';
    const count = seen.get(id) || 0;
    seen.set(id, count + 1);
    if (count) id = `${id}-${count}`;
    headings.push({ id, text, level: match[1].length });
  }
  return headings;
}

function inline(text: string, keyPrefix: string): React.ReactNode[] {
  const pattern = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
  const parts = text.split(pattern).filter((part) => part !== '');
  return parts.map((part, index) => {
    const key = `${keyPrefix}-${index}`;
    if (/^\*\*[^*]+\*\*$/.test(part)) return <strong key={key}>{part.slice(2, -2)}</strong>;
    if (/^\*[^*]+\*$/.test(part)) return <em key={key}>{part.slice(1, -1)}</em>;
    if (/^`[^`]+`$/.test(part)) return <code key={key}>{part.slice(1, -1)}</code>;
    const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
    if (link) {
      const external = /^https?:/i.test(link[2]);
      return (
        <a key={key} href={link[2]} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
          {link[1]}
        </a>
      );
    }
    return <React.Fragment key={key}>{part}</React.Fragment>;
  });
}

/** Minimal, dependency-free Markdown renderer for scientific articles. */
export function Markdown({ source }: { source: string }) {
  const blocks: React.ReactNode[] = [];
  const lines = String(source || '').replace(/\r/g, '').split('\n');
  const usedIds = new Map<string, number>();

  const headingId = (text: string) => {
    let id = slugifyHeading(text) || 'section';
    const count = usedIds.get(id) || 0;
    usedIds.set(id, count + 1);
    if (count) id = `${id}-${count}`;
    return id;
  };

  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      i += 1;
      continue;
    }

    const heading = /^(#{1,4})\s+(.*)$/.exec(line.trim());
    if (heading) {
      const level = heading[1].length;
      const text = heading[2].replace(/[*`]/g, '').trim();
      const id = headingId(text);
      const content = inline(heading[2], `h-${i}`);
      if (level <= 2) blocks.push(<h2 key={`h-${i}`} id={id}>{content}</h2>);
      else blocks.push(<h3 key={`h-${i}`} id={id}>{content}</h3>);
      i += 1;
      continue;
    }

    if (/^>\s?/.test(line)) {
      const quote: string[] = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) {
        quote.push(lines[i].replace(/^>\s?/, ''));
        i += 1;
      }
      blocks.push(
        <blockquote key={`q-${i}`}>
          {quote.map((q, index) => (
            <p key={index}>{inline(q, `q-${i}-${index}`)}</p>
          ))}
        </blockquote>,
      );
      continue;
    }

    if (/^[-*]\s+/.test(line.trim())) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*]\s+/, ''));
        i += 1;
      }
      blocks.push(
        <ul key={`ul-${i}`}>
          {items.map((item, index) => (
            <li key={index}>{inline(item, `ul-${i}-${index}`)}</li>
          ))}
        </ul>,
      );
      continue;
    }

    if (/^\d+\.\s+/.test(line.trim())) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ''));
        i += 1;
      }
      blocks.push(
        <ol key={`ol-${i}`}>
          {items.map((item, index) => (
            <li key={index}>{inline(item, `ol-${i}-${index}`)}</li>
          ))}
        </ol>,
      );
      continue;
    }

    if (/^\|/.test(line.trim())) {
      const rows: string[][] = [];
      while (i < lines.length && /^\|/.test(lines[i].trim())) {
        const cells = lines[i].trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());
        if (!/^:?-{2,}:?$/.test(cells.join('').trim())) rows.push(cells);
        i += 1;
      }
      if (rows.length) {
        const [head, ...body] = rows;
        blocks.push(
          <table key={`t-${i}`}>
            <thead>
              <tr>{head.map((cell, index) => <th key={index}>{inline(cell, `th-${i}-${index}`)}</th>)}</tr>
            </thead>
            <tbody>
              {body.map((row, rowIndex) => (
                <tr key={rowIndex}>
                  {row.map((cell, cellIndex) => <td key={cellIndex}>{inline(cell, `td-${i}-${rowIndex}-${cellIndex}`)}</td>)}
                </tr>
              ))}
            </tbody>
          </table>,
        );
      }
      continue;
    }

    if (/^---+$/.test(line.trim())) {
      blocks.push(<hr key={`hr-${i}`} />);
      i += 1;
      continue;
    }

    const paragraph: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^(#{1,4}\s|>\s?|[-*]\s|\d+\.\s|\|)/.test(lines[i].trim())
    ) {
      paragraph.push(lines[i].trim());
      i += 1;
    }
    blocks.push(<p key={`p-${i}`}>{inline(paragraph.join(' '), `p-${i}`)}</p>);
  }

  return <div className="article-prose">{blocks}</div>;
}
