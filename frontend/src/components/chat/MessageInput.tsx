import { useState, useRef } from 'react';
import type { KeyboardEvent } from 'react';

interface Props {
  onSend: (content: string) => void;
  disabled: boolean;
  variant?: 'hero' | 'chat';
}

export default function MessageInput({ onSend, disabled, variant = 'chat' }: Props) {
  const [value, setValue] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  function adjustHeight() {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 200) + 'px';
  }

  function submit() {
    const trimmed = value.trim();
    if (!trimmed || disabled) return;
    onSend(trimmed);
    setValue('');
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
  }

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  }

  const isHero = variant === 'hero';

  return (
    <div
      className="w-full rounded-[28px] bg-sidebar border border-border flex flex-col"
      style={{ minHeight: isHero ? '148px' : undefined }}
    >
      {/* Text area */}
      <div className="flex-1 px-5 pt-5 pb-2">
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => { setValue(e.target.value); adjustHeight(); }}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          placeholder="Message"
          rows={1}
          className="w-full bg-transparent text-white placeholder-slate-500 focus:outline-none resize-none text-base leading-relaxed"
          style={{ minHeight: isHero ? '72px' : '28px', maxHeight: '200px' }}
        />
      </div>

      {/* Toolbar */}
      <div className="flex items-center justify-end px-4 pb-4 pt-1">
        {/* Right: send */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={submit}
            disabled={disabled || !value.trim()}
            className="w-9 h-9 flex items-center justify-center rounded-full bg-accent hover:bg-accent-hover disabled:opacity-40 disabled:cursor-not-allowed text-white transition-colors flex-shrink-0"
          >
            {disabled ? (
              <span className="block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
