import ReactMarkdown from 'react-markdown';
import rehypeKatex from 'rehype-katex';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import { CodeBlock } from './CodeBlock';

interface MarkdownRendererProps {
  content: string;
  discourageCopy?: boolean;
  className?: string;
}

export function MarkdownRenderer({
  content,
  discourageCopy = false,
  className = '',
}: MarkdownRendererProps) {
  return (
    <div className={`space-y-3 text-sm sm:text-[15px] leading-relaxed text-[var(--mq-text)] ${className}`}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex]}
        components={{
          h3: ({ children }) => (
            <h3 className="text-base sm:text-lg font-black mt-4 mb-1.5 text-[var(--mq-text)]">
              {children}
            </h3>
          ),
          h4: ({ children }) => (
            <h4 className="text-sm sm:text-base font-extrabold mt-3 mb-1 text-[var(--mq-text)]">
              {children}
            </h4>
          ),
          p: ({ children }) => <p className="leading-relaxed">{children}</p>,
          ul: ({ children }) => (
            <ul className="list-disc pl-5 space-y-1.5">{children}</ul>
          ),
          ol: ({ children }) => (
            <ol className="list-decimal pl-5 space-y-1.5">{children}</ol>
          ),
          li: ({ children }) => <li className="leading-relaxed">{children}</li>,
          blockquote: ({ children }) => (
            <blockquote className="rounded-2xl border-l-4 border-[#1CB0F6] bg-[#1CB0F6]/10 px-4 py-3 text-sm font-semibold text-[var(--mq-text)]">
              {children}
            </blockquote>
          ),
          table: ({ children }) => (
            <div className="overflow-x-auto rounded-2xl border-2 border-[var(--mq-border)] my-3">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                {children}
              </table>
            </div>
          ),
          thead: ({ children }) => (
            <thead className="bg-[var(--mq-surface-muted)] border-b-2 border-[var(--mq-border)] font-black">
              {children}
            </thead>
          ),
          th: ({ children }) => (
            <th className="px-3.5 py-2.5 whitespace-nowrap">{children}</th>
          ),
          td: ({ children }) => (
            <td className="px-3.5 py-2 border-t border-[var(--mq-border)] align-top">
              {children}
            </td>
          ),
          code: ({ className: codeClassName, children }) => {
            const match = /language-(\w+)/.exec(codeClassName || '');
            const text = String(children).replace(/\n$/, '');
            const isBlock = Boolean(match) || text.includes('\n');
            if (isBlock) {
              return (
                <CodeBlock
                  code={text}
                  language={match?.[1] ?? 'text'}
                  discourageCopy={discourageCopy}
                />
              );
            }
            return (
              <code className="px-1.5 py-0.5 rounded-md bg-[var(--mq-surface-muted)] border border-[var(--mq-border)] font-mono text-[0.88em] font-semibold text-[#148BC4] dark:text-[#57C9FF]">
                {children}
              </code>
            );
          },
          pre: ({ children }) => <>{children}</>,
          strong: ({ children }) => (
            <strong className="font-black text-[var(--mq-text)]">{children}</strong>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
