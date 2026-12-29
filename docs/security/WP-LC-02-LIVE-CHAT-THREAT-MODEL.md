# WP-LC-02 — Internal Live Chat Threat Model

| Threat                                                     | Mitigation                                                                                                                         |
| ---------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| **IDOR (cross-customer / cross-guest read)**               | Derive identity server-side from JWT or signed guest session cookie (`HttpOnly`, `SameSite=Lax`); verify ownership on every query. |
| **Sender spoofing (`GUEST`/`CUSTOMER` posing as `STAFF`)** | Ignore any client-supplied `senderType` or `senderId`; derive strictly from authenticated server context.                          |
| **ADMIN mutation bypass**                                  | Apply existing `ADMIN_READ_ONLY` middleware to all write routes under `/api/v1/chat/admin/*`.                                      |
| **Stored XSS**                                             | Store plain text only (`max 2000` chars); render as escaped React text nodes (never `dangerouslySetInnerHTML`).                    |
| **Spam / flooding**                                        | Apply rate limiting per user/guest session/IP and message length cap.                                                              |
| **Conversation enumeration**                               | Use non-sequential `conversationCode` externally and never expose public list endpoints.                                           |
