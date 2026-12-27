import { useMemo } from 'react';
import katex from 'katex';

interface KaTeXMathProps {
  math: string;
  display?: boolean;
  className?: string;
}

export function KaTeXMath({ math, display = false, className = '' }: KaTeXMathProps) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(math, {
        displayMode: display,
        throwOnError: false,
        strict: false,
      });
    } catch {
      return math;
    }
  }, [math, display]);

  if (display) {
    return (
      <div
        className={`overflow-x-auto py-1 ${className}`}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }

  return (
    <span
      className={className}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
