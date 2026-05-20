import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import type { Message } from '../../types';

interface Props {
  message: Message;
}

const StarIcon = () => (
  <svg className="w-3.5 h-3.5 text-white" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17l-6.2 4.3 2.4-7.4L2 9.4z" />
  </svg>
);

function CopyButton({ text }: { text: string }) {
  const copy = () => navigator.clipboard.writeText(text);
  return (
    <button
      onClick={copy}
      className="text-xs text-slate-400 hover:text-white transition-colors px-2 py-0.5 rounded hover:bg-slate-600"
    >
      Copy
    </button>
  );
}

export default function MessageBubble({ message }: Props) {
  const isUser = message.role === 'user';

  if (isUser) {
    return (
      <div className="flex justify-end mb-6">
        <div className="max-w-[72%] px-5 py-3 rounded-3xl bg-msg-user text-white text-sm leading-relaxed whitespace-pre-wrap break-words">
          {message.content}
        </div>
      </div>
    );
  }

  return (
    <div className="flex gap-4 mb-6">
      <div className="w-7 h-7 rounded-full bg-accent flex items-center justify-center flex-shrink-0 mt-0.5">
        <StarIcon />
      </div>
      <div className="flex-1 pt-0.5 min-w-0">
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={{
            p: ({ children }) => (
              <p className="text-slate-200 text-sm leading-relaxed mb-3 last:mb-0">{children}</p>
            ),
            code({ className, children, ...props }) {
              const match = /language-(\w+)/.exec(className || '');
              const codeText = String(children).replace(/\n$/, '');
              const isBlock = !!match || codeText.includes('\n');

              if (isBlock) {
                const lang = match ? match[1] : 'text';
                return (
                  <div className="my-3 rounded-lg overflow-hidden border border-slate-700">
                    <div className="flex items-center justify-between px-4 py-1.5 bg-slate-800 border-b border-slate-700">
                      <span className="text-xs text-slate-400 font-mono">{lang}</span>
                      <CopyButton text={codeText} />
                    </div>
                    <SyntaxHighlighter
                      style={oneDark}
                      language={lang}
                      PreTag="div"
                      customStyle={{ margin: 0, borderRadius: 0, background: '#1a2332', fontSize: '0.8rem' }}
                      {...props}
                    >
                      {codeText}
                    </SyntaxHighlighter>
                  </div>
                );
              }

              return (
                <code className="px-1.5 py-0.5 rounded bg-slate-700 text-sky-300 text-xs font-mono" {...props}>
                  {children}
                </code>
              );
            },
            pre: ({ children }) => <>{children}</>,
            h1: ({ children }) => <h1 className="text-white text-xl font-semibold mt-4 mb-2">{children}</h1>,
            h2: ({ children }) => <h2 className="text-white text-lg font-semibold mt-4 mb-2">{children}</h2>,
            h3: ({ children }) => <h3 className="text-white text-base font-semibold mt-3 mb-1.5">{children}</h3>,
            ul: ({ children }) => <ul className="text-slate-200 text-sm list-disc list-outside pl-5 mb-3 space-y-1">{children}</ul>,
            ol: ({ children }) => <ol className="text-slate-200 text-sm list-decimal list-outside pl-5 mb-3 space-y-1">{children}</ol>,
            li: ({ children }) => <li className="leading-relaxed">{children}</li>,
            blockquote: ({ children }) => (
              <blockquote className="border-l-4 border-accent pl-4 my-3 text-slate-400 italic">{children}</blockquote>
            ),
            a: ({ href, children }) => (
              <a href={href} target="_blank" rel="noreferrer" className="text-accent hover:underline">
                {children}
              </a>
            ),
            strong: ({ children }) => <strong className="text-white font-semibold">{children}</strong>,
            em: ({ children }) => <em className="text-slate-300 italic">{children}</em>,
            hr: () => <hr className="border-slate-700 my-4" />,
            table: ({ children }) => (
              <div className="my-3 overflow-x-auto">
                <table className="w-full text-sm text-slate-200 border-collapse">{children}</table>
              </div>
            ),
            thead: ({ children }) => <thead className="bg-slate-800">{children}</thead>,
            th: ({ children }) => (
              <th className="px-3 py-2 text-left font-semibold text-white border border-slate-700">{children}</th>
            ),
            td: ({ children }) => (
              <td className="px-3 py-2 border border-slate-700">{children}</td>
            ),
            tr: ({ children }) => <tr className="even:bg-slate-800/40">{children}</tr>,
          }}
        >
          {message.content}
        </ReactMarkdown>
      </div>
    </div>
  );
}
