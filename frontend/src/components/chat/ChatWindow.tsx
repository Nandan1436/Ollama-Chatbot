import { useEffect, useRef } from 'react';
import type { Message, Conversation } from '../../types';
import MessageBubble from './MessageBubble';
import MessageInput from './MessageInput';

const SUGGESTION_CHIPS = [
  'Explain a concept to me',
  'Help me brainstorm ideas',
  'Write something creative',
  'Summarize a topic',
];

const StarIcon = () => (
  <svg className="w-3.5 h-3.5 text-white" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17l-6.2 4.3 2.4-7.4L2 9.4h7.6z" />
  </svg>
);

interface Props {
  conversation: Conversation | null;
  messages: Message[];
  loading: boolean;
  sending: boolean;
  onSend: (content: string) => void;
  userName: string;
}

export default function ChatWindow({ conversation, messages, loading, sending, onSend, userName }: Props) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  /* ── Hero / landing state ── */
  if (!conversation) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-bg overflow-hidden px-4 pb-12">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-normal text-slate-400 mb-2">
            Hi, <span className="text-slate-200">{userName}</span>
          </h2>
          <h1
            className="text-5xl font-medium leading-tight pb-1"
            style={{
              background: 'linear-gradient(135deg, #93c5fd 0%, #60a5fa 40%, #94a3b8 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            Where should we start?
          </h1>
        </div>

        <div className="w-full max-w-[820px]">
          <MessageInput onSend={onSend} disabled={sending} variant="hero" />
        </div>

        <div className="flex flex-wrap gap-2 justify-center mt-6 max-w-[820px] w-full">
          {SUGGESTION_CHIPS.map((chip) => (
            <button
              key={chip}
              onClick={() => !sending && onSend(chip)}
              disabled={sending}
              className="h-9 px-4 rounded-xl border border-border bg-transparent hover:bg-surface text-slate-300 hover:text-white text-sm transition-colors disabled:opacity-40"
            >
              {chip}
            </button>
          ))}
        </div>
      </div>
    );
  }

  /* ── Active conversation state ── */
  return (
    <div className="flex-1 flex flex-col bg-bg overflow-hidden pt-14">
      <div className="flex-1 overflow-y-auto">
        {loading && messages.length === 0 && (
          <div className="flex justify-center pt-16">
            <span className="text-slate-500 text-sm animate-pulse">Loading…</span>
          </div>
        )}
        <div className="max-w-2xl mx-auto px-6 py-6">
          {messages.map((msg) => (
            <MessageBubble key={msg.id} message={msg} />
          ))}
          {sending && (
            <div className="flex gap-4 mb-6">
              <div className="w-7 h-7 rounded-full bg-accent flex items-center justify-center flex-shrink-0 mt-0.5">
                <img src = "/public/ollama.webp"></img>
              </div>
              <div className="flex items-center gap-1 pt-2">
                <span className="w-2 h-2 bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-2 h-2 bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-2 h-2 bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>
      </div>

      <div className="pb-6 px-4">
        <div className="max-w-2xl mx-auto">
          <MessageInput onSend={onSend} disabled={sending} variant="chat" />
        </div>
      </div>
    </div>
  );
}
