import React, { useEffect, useRef, useState } from 'react';
import { authService } from '../services/authService';

interface ChatMessage {
  id: number;
  senderType: 'CUSTOMER' | 'GUEST' | 'STAFF' | 'SYSTEM';
  content: string;
  createdAt: string;
}

const GUEST_SESSION_KEY = 'nexora_live_chat_guest_token';

function getOrCreateGuestToken(): string {
  try {
    let token = localStorage.getItem(GUEST_SESSION_KEY);
    if (!token || token.length < 16) {
      const bytes = new Uint8Array(24);
      crypto.getRandomValues(bytes);
      token = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
      localStorage.setItem(GUEST_SESSION_KEY, token);
    }
    return token;
  } catch {
    return '';
  }
}

export const LiveChatWidget: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [conversationId, setConversationId] = useState<number | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  const apiUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api/v1';

  const getHeaders = () => {
    const token = authService.getToken();
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    } else {
      const guestToken = getOrCreateGuestToken();
      if (guestToken) headers['x-guest-chat-session'] = guestToken;
    }
    return headers;
  };

  useEffect(() => {
    if (!open) return;
    let active = true;
    (async () => {
      try {
        const res = await fetch(`${apiUrl}/chat/conversations`, {
          method: 'POST',
          headers: getHeaders(),
        });
        const data = await res.json();
        if (!res.ok) {
          if (active) {
            setError(
              'Hệ thống Live Chat đang được kích hoạt. Trong lúc chờ, vui lòng gọi Hotline 1800 2097 hoặc dùng Chatbot AI nhé!',
            );
          }
          return;
        }
        if (active) setError(null);
        const convId = data?.data?.conversation?.id;
        if (convId && active) {
          setConversationId(convId);
          const msgRes = await fetch(`${apiUrl}/chat/conversations/${convId}/messages`, {
            headers: getHeaders(),
          });
          if (msgRes.ok) {
            const msgData = await msgRes.json();
            if (active) setMessages(msgData?.data?.messages || []);
          }
        }
      } catch {
        if (active) setError('Không thể kết nối máy chủ hỗ trợ.');
      }
    })();
    return () => {
      active = false;
    };
  }, [open, apiUrl]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text || !conversationId || sending) return;
    setSending(true);
    setError(null);
    try {
      const res = await fetch(`${apiUrl}/chat/conversations/${conversationId}/messages`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ content: text }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error?.message || 'Không gửi được tin nhắn.');
        return;
      }
      if (data?.data?.message) {
        setMessages((prev) => [...prev, data.data.message]);
        setDraft('');
      }
    } catch {
      setError('Lỗi mạng khi gửi tin nhắn.');
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setError(null);
          setOpen((v) => !v);
        }}
        aria-label="Chat với cửa hàng Nexora"
        title="Chat hỗ trợ trực tiếp với nhân viên Nexora"
        style={{
          position: 'fixed',
          bottom: '146px',
          right: '28px',
          width: '44px',
          height: '44px',
          borderRadius: '50%',
          backgroundColor: '#10B981',
          color: '#FFFFFF',
          border: '1.5px solid rgba(255,255,255,0.85)',
          boxShadow: '0 6px 18px rgba(16, 185, 129, 0.32)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          zIndex: 100005,
        }}
      >
        <i
          className={`fa-solid ${open ? 'fa-xmark' : 'fa-headset'}`}
          style={{ fontSize: '18px' }}
        ></i>
      </button>

      {open && (
        <div
          style={{
            position: 'fixed',
            bottom: '208px',
            right: '24px',
            width: '340px',
            maxWidth: 'calc(100vw - 32px)',
            height: '430px',
            backgroundColor: '#FFFFFF',
            borderRadius: '16px',
            boxShadow: '0 16px 40px rgba(15,23,42,0.22)',
            border: '1px solid #E2E8F0',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            zIndex: 100006,
          }}
        >
          <div
            style={{
              backgroundColor: '#091830',
              color: '#FFFFFF',
              padding: '12px 14px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div>
              <div style={{ fontWeight: 800, fontSize: '13.5px' }}>Hỗ trợ trực tiếp Nexora</div>
              <div style={{ fontSize: '11px', color: '#94A3B8' }}>
                Hotline:{' '}
                <a href="tel:18002097" style={{ color: '#38BDF8', fontWeight: 700 }}>
                  1800 2097
                </a>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              style={{
                background: 'none',
                border: 'none',
                color: '#CBD5E1',
                cursor: 'pointer',
                fontSize: '16px',
              }}
              aria-label="Đóng"
            >
              ×
            </button>
          </div>

          <div
            style={{
              flex: 1,
              overflowY: 'auto',
              padding: '12px',
              backgroundColor: '#F8FAFC',
              fontSize: '12.5px',
            }}
          >
            {error && (
              <div
                style={{
                  background: '#FEF2F2',
                  color: '#B91C1C',
                  border: '1px solid #FECACA',
                  borderRadius: '8px',
                  padding: '8px 10px',
                  marginBottom: '8px',
                }}
              >
                {error}
              </div>
            )}
            {messages.length === 0 && !error && (
              <div style={{ color: '#64748B', textAlign: 'center', marginTop: '48px' }}>
                Gửi lời nhắn để nhân viên Nexora hỗ trợ bạn trực tiếp nhé!
              </div>
            )}
            {messages.map((m) => {
              const isMine = m.senderType === 'CUSTOMER' || m.senderType === 'GUEST';
              return (
                <div
                  key={m.id}
                  style={{
                    display: 'flex',
                    justifyContent: isMine ? 'flex-end' : 'flex-start',
                    marginBottom: '8px',
                  }}
                >
                  <div
                    style={{
                      maxWidth: '80%',
                      padding: '8px 11px',
                      borderRadius: '12px',
                      backgroundColor: isMine ? '#0A5BFF' : '#FFFFFF',
                      color: isMine ? '#FFFFFF' : '#0F172A',
                      border: isMine ? 'none' : '1px solid #E2E8F0',
                      wordBreak: 'break-word',
                    }}
                  >
                    {m.content}
                  </div>
                </div>
              );
            })}
            <div ref={endRef} />
          </div>

          <form
            onSubmit={handleSend}
            style={{
              padding: '10px',
              borderTop: '1px solid #E2E8F0',
              display: 'flex',
              gap: '8px',
              backgroundColor: '#FFFFFF',
            }}
          >
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Nhập tin nhắn..."
              maxLength={2000}
              style={{
                flex: 1,
                border: '1px solid #CBD5E1',
                borderRadius: '10px',
                padding: '8px 10px',
                fontSize: '12.5px',
                outline: 'none',
              }}
            />
            <button
              type="submit"
              disabled={sending || !conversationId || !draft.trim()}
              style={{
                backgroundColor: '#0A5BFF',
                color: '#FFFFFF',
                border: 'none',
                borderRadius: '10px',
                padding: '0 14px',
                fontWeight: 700,
                fontSize: '12px',
                cursor: 'pointer',
                opacity: sending || !conversationId || !draft.trim() ? 0.6 : 1,
              }}
            >
              Gửi
            </button>
          </form>
        </div>
      )}
    </>
  );
};
