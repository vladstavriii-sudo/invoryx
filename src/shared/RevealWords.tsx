import type { CSSProperties } from 'react';

export function RevealWords({ text, start = 0 }: { text: string; start?: number }) {
  let index = start;

  return text.split(/(\s+)/).map((part, position) => {
    if (!part || /^\s+$/.test(part)) return part;

    return (
      <span
        className="reveal-word"
        key={position}
        style={{ '--word-delay': `${Math.min(index++, 8) * 85}ms` } as CSSProperties}
      >
        {part}
      </span>
    );
  });
}
