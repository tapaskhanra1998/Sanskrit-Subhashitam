import React from 'react';

interface HighlightTextProps {
  text: string;
  query: string;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export const HighlightText: React.FC<HighlightTextProps> = ({ text, query }) => {
  const trimmed = query.trim();
  if (!trimmed || trimmed.length < 1) {
    return <>{text}</>;
  }

  // Keep regex simple and safe; handle exact substring matches directly without dangerouslySetInnerHTML
  let regex: RegExp;
  try {
    regex = new RegExp(`(${escapeRegExp(trimmed)})`, 'gi');
  } catch {
    return <>{text}</>;
  }

  const parts = text.split(regex);
  if (parts.length === 1) {
    return <>{text}</>;
  }

  return (
    <>
      {parts.map((part, idx) =>
        idx % 2 === 1 ? (
          <mark key={idx} className="search-hit">
            {part}
          </mark>
        ) : (
          <React.Fragment key={idx}>{part}</React.Fragment>
        ),
      )}
    </>
  );
};
