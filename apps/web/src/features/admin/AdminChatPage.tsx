import React, { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { authService } from '../../services/authService';

interface ChatConversation {
  id: number;
  conversationCode: string;
  customerId: number | null;
  status: 'OPEN' | 'ASSIGNED' | 'PENDING' | 'RESOLVED' | 'CLOSED';
  assignedStaffId: number | null;
  lastMessageAt: string;
}

interface ChatMessage {
  id: number;
  senderType: 'CUSTOMER' | 'GUEST' | 'STAFF' | 'SYSTEM';
  content: string;
  createdAt: string;
}

export const AdminChatPage: React.FC = () => {
  const user = authService.getCurrentUser();
  const isAuthorized = user?.role === 'STAFF' || user?.role === 'ADMIN';
  const isReadOnlyAdmin = user?.role === 'ADMIN';
  const apiUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api/v1';

  const [conversations, setConversations] = useState<ChatConversation[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [reply, setReply] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  const authHeaders = () => ({
    'Content-Type': 'application/json',
    ...(authService.getToken() ? { Authorization: `Bearer ${authService.getToken()}` } : {}),
  });

  useEffect(() => {
    if (!isAuthorized) return;
    (async () => {
      try {
        const res = await fetch(`${apiUrl}/chat/admin/conversations`, { headers: authHeaders() });
        const data = await res.json();
        if (!res.ok) {
          setError(data?.error?.message || 'Hộp thư Live Chat đang chờ kích hoạt bảng dữ liệu.');
          return;
        }
        const list: ChatConversation[] = data?.data?.conversations || [];
        setConversations(list);
        if (list.length > 0 && list[0]) setSelectedId(list[0].id);
      } catch {
        setError('Không thể kết nối máy chủ chat.');
      }
    })();
  }, [apiUrl, isAuthorized]);

  useEffect(() => {
    if (!selectedId) return;
    (async () => {
      try {
        const res = await fetch(`${apiUrl}/chat/conversations/${selectedId}/messages`, {
          headers: authHeaders(),
        });
        if (!res.ok) return;
        const data = await res.json();
        setMessages(data?.data?.messages || []);
      } catch {
        // ignore transient errors
      }
    })();
  }, [selectedId, apiUrl]);

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedId || !reply.trim() || isReadOnlyAdmin || sending) return;
    setSending(true);
    try {
      const res = await fetch(`${apiUrl}/chat/conversations/${selectedId}/messages`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ content: reply.trim() }),
      });
      const data = await res.json();
      if (res.ok && data?.data?.message) {
        setMessages((prev) => [...prev, data.data.message]);
        setReply('');
      } else {
        setError(data?.error?.message || 'Không gửi được phản hồi.');
      }
    } finally {
      setSending(false);
    }
  };

  if (!user) {
    return <Navigate to="/auth/login?redirect=/admin/chat" replace />;
  }
  if (!isAuthorized) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="min-h-screen bg-[#F9FAFB] flex flex-col">
      <header className="h-[64px] bg-[#091830] text-white px-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link to="/admin" className="text-slate-300 hover:text-white text-sm font-semibold">
            ← Quay lại Quản trị
          </Link>
          <span className="font-extrabold text-[15px]">Hộp thư Hỗ trợ Trực tiếp (Live Chat)</span>
          {isReadOnlyAdmin && (
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
              ADMIN • CHỈ XEM
            </span>
          )}
        </div>
        <span className="text-xs text-slate-300">{user?.fullName || ''}</span>
      </header>

      <div className="flex-1 flex min-h-0">
        <aside className="w-80 bg-white border-r border-slate-200 overflow-y-auto p-4 space-y-2">
          <div className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">
            Hội thoại ({conversations.length})
          </div>
          {error && (
            <div className="text-xs bg-amber-50 text-amber-800 border border-amber-200 rounded-lg p-3">
              {error}
            </div>
          )}
          {conversations.length === 0 && !error && (
            <div className="text-xs text-slate-400 py-8 text-center">Chưa có hội thoại nào.</div>
          )}
          {conversations.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setSelectedId(c.id)}
              className={`w-full text-left p-3 rounded-xl border transition-colors ${
                selectedId === c.id
                  ? 'bg-blue-50 border-blue-300 text-blue-900'
                  : 'bg-white border-slate-200 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center justify-between text-xs font-bold">
                <span>{c.conversationCode}</span>
                <span className="px-1.5 py-0.5 rounded bg-slate-100 text-[10px]">{c.status}</span>
              </div>
              <div className="text-[11px] text-slate-500 mt-1">
                {c.customerId ? `Khách hàng #${c.customerId}` : 'Khách vãng lai (Guest)'}
              </div>
            </button>
          ))}
        </aside>

        <main className="flex-1 flex flex-col bg-slate-50">
          <div className="flex-1 overflow-y-auto p-6 space-y-3">
            {!selectedId && (
              <div className="text-sm text-slate-400 text-center mt-20">
                Chọn một hội thoại bên trái để xem nội dung.
              </div>
            )}
            {messages.map((m) => {
              const isStaff = m.senderType === 'STAFF';
              return (
                <div key={m.id} className={`flex ${isStaff ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[70%] px-4 py-2.5 rounded-2xl text-sm ${
                      isStaff
                        ? 'bg-[#0A5BFF] text-white'
                        : 'bg-white text-slate-900 border border-slate-200'
                    }`}
                  >
                    <div className="text-[10px] opacity-70 mb-0.5 font-bold">{m.senderType}</div>
                    <div>{m.content}</div>
                  </div>
                </div>
              );
            })}
          </div>

          <form
            onSubmit={handleSendReply}
            className="p-4 bg-white border-t border-slate-200 flex gap-3"
          >
            <input
              type="text"
              value={reply}
              disabled={isReadOnlyAdmin || !selectedId}
              onChange={(e) => setReply(e.target.value)}
              placeholder={
                isReadOnlyAdmin
                  ? 'ADMIN chỉ có quyền xem hội thoại (STAFF trả lời)'
                  : 'Nhập phản hồi cho khách hàng...'
              }
              className="flex-1 px-4 py-2.5 border border-slate-300 rounded-xl text-sm disabled:bg-slate-100 disabled:cursor-not-allowed"
            />
            {!isReadOnlyAdmin && (
              <button
                type="submit"
                disabled={!selectedId || !reply.trim() || sending}
                className="px-5 py-2.5 bg-[#0A5BFF] text-white font-bold text-sm rounded-xl disabled:opacity-50"
              >
                Gửi phản hồi
              </button>
            )}
          </form>
        </main>
      </div>
    </div>
  );
};
