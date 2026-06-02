import { useEffect, useState, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuthContext } from '../context/AuthContext';
import { useChat } from '../hooks/useChat';
import Sidebar from '../components/layout/Sidebar';
import ChatWindow from '../components/chat/ChatWindow';

export default function ChatPage() {
  const { user, logout } = useAuthContext();
  const navigate = useNavigate();
  const { conversationId } = useParams<{ conversationId: string }>();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const avatarRef = useRef<HTMLDivElement>(null);

  const {
    conversations,
    activeConversation,
    messages,
    loading,
    sending,
    loadConversations,
    selectConversation,
    resetToNewChat,
    sendMessage,
    deleteConversation,
    startConversationWithMessage,
  } = useChat(navigate);

  // Keep a ref so the deep-link effect can read the current active id
  // without adding activeConversation to its dep array (which would cause
  // a re-run mid-reset while conversationId is still the old URL value).
  const activeConvIdRef = useRef<string | undefined>(undefined);
  activeConvIdRef.current = activeConversation?.id;

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  // Deep-link: once conversations are loaded, select the conversation from the URL param
  useEffect(() => {
    if (!conversationId || conversations.length === 0 || loading) return;
    if (activeConvIdRef.current === conversationId) return;
    const match = conversations.find((c) => c.id === conversationId);
    if (match) {
      selectConversation(match);
    } else {
      navigate('/');
    }
  }, [conversationId, conversations, loading, selectConversation, navigate]);

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (avatarRef.current && !avatarRef.current.contains(e.target as Node)) {
        setShowUserMenu(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const initial = (user?.email ?? 'U').charAt(0).toUpperCase();
  const firstName = user?.email?.split('@')[0] ?? 'there';
  const handleSend = activeConversation ? sendMessage : startConversationWithMessage;

  return (
    <div className="flex h-screen w-full overflow-hidden bg-bg">
      <Sidebar
        conversations={conversations}
        activeId={activeConversation?.id ?? null}
        onSelect={selectConversation}
        onNew={resetToNewChat}
        onDelete={deleteConversation}
      />

      <main className="flex-1 flex flex-col relative overflow-hidden">
        {/* Top-right user avatar */}
        <div className="absolute top-4 right-5 z-20 flex items-center gap-3" ref={avatarRef}>
          {activeConversation && (
            <p className="text-sm text-slate-500 truncate max-w-xs hidden sm:block">
              {activeConversation.title}
            </p>
          )}
          <button
            onClick={() => setShowUserMenu((v) => !v)}
            className="w-8 h-8 rounded-full bg-accent hover:bg-accent-hover flex items-center justify-center text-white text-sm font-medium transition-colors"
          >
            {initial}
          </button>

          {showUserMenu && (
            <div className="absolute right-0 top-11 bg-sidebar border border-border rounded-2xl py-2 shadow-2xl w-52 overflow-hidden">
              <p className="px-4 py-1.5 text-xs text-slate-500 truncate">{user?.email}</p>
              <div className="h-px bg-border mx-3 my-1" />
              <button
                onClick={() => { logout(); setShowUserMenu(false); }}
                className="w-full px-4 py-2 text-sm text-slate-300 hover:text-white hover:bg-white/5 text-left transition-colors"
              >
                Sign out
              </button>
            </div>
          )}
        </div>

        {/* Conversation title bar (only in active chat) */}
        {activeConversation && (
          <div className="absolute top-0 left-0 right-0 h-14 flex items-center px-6 border-b border-border/50 z-10">
            <h2 className="text-sm font-medium text-slate-300 truncate pr-32">{activeConversation.title}</h2>
          </div>
        )}

        <ChatWindow
          conversation={activeConversation}
          messages={messages}
          loading={loading}
          sending={sending}
          onSend={handleSend}
          userName={firstName}
        />
      </main>
    </div>
  );
}
