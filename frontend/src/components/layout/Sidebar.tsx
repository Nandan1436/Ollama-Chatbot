import type { Conversation } from '../../types';

interface Props {
  conversations: Conversation[];
  activeId: string | null;
  onSelect: (conv: Conversation) => void;
  onNew: () => void;
  onDelete: (id: string) => void;
}

export default function Sidebar({ conversations, activeId, onSelect, onNew, onDelete }: Props) {
  return (
    <div className="w-[260px] flex-shrink-0 flex flex-col bg-sidebar overflow-hidden">
      {/* Logo */}
      <div className="px-4 pt-5 pb-4">
        <div className="flex items-center gap-2.5 px-2 mb-5">
          <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center flex-shrink-0">
            <img 
              src="/public/ollama.webp" 
              alt="Ollama Logo" 
              className="w-4 h-4" 
            />
          </div>
          <span className="text-white font-semibold text-lg tracking-tight">Chatbot</span>
        </div>

        <button
          onClick={onNew}
          className="flex items-center gap-2.5 w-full px-4 py-2.5 rounded-full hover:bg-white/10 text-slate-300 hover:text-white transition-colors text-sm"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          New chat
        </button>
      </div>

      {/* Conversation list */}
      <div className="flex-1 overflow-y-auto">
        {conversations.length === 0 && (
          <p className="text-slate-600 text-xs text-center mt-10 px-6">
            Start a new chat to begin
          </p>
        )}
        {conversations.length > 0 && (
          <>
            <p className="px-5 pb-1 pt-1 text-xs text-slate-500 uppercase tracking-wider font-medium">
              Recent
            </p>
            {conversations.map((conv) => (
              <div
                key={conv.id}
                onClick={() => onSelect(conv)}
                className={`group relative flex items-center gap-2 ml-3 mr-0 pl-3 pr-3 py-2.5 cursor-pointer transition-all text-sm rounded-r-3xl ${
                  conv.id === activeId
                    ? 'bg-surface text-slate-200'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                }`}
              >
                <span className="flex-1 truncate leading-5 min-w-0">{conv.title}</span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(conv.id);
                  }}
                  className="opacity-0 group-hover:opacity-100 flex-shrink-0 w-5 h-5 flex items-center justify-center text-slate-500 hover:text-red-400 transition-all"
                  title="Delete"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
}
