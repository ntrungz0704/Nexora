# WP-LC-02 — Internal Live Chat ERD

```mermaid
erDiagram
  User ||--o{ ChatConversation : "customer (nullable)"
  User ||--o{ ChatConversation : "assignedStaff (nullable)"
  ChatConversation ||--o{ ChatMessage : contains

  ChatConversation {
    int id PK
    string conversationCode UK
    int customerId FK "nullable for guest"
    string guestSessionHash "nullable, SHA-256 of cookie token"
    enum status "OPEN | ASSIGNED | PENDING | RESOLVED | CLOSED"
    int assignedStaffId FK "nullable"
    datetime lastMessageAt
    datetime closedAt "nullable"
    datetime createdAt
    datetime updatedAt
  }

  ChatMessage {
    int id PK
    int conversationId FK
    enum senderType "CUSTOMER | GUEST | STAFF | SYSTEM"
    int senderId "nullable for guest/system"
    text content "plain text, max 2000 chars"
    datetime createdAt
  }
```

## Indexes

- `ChatConversation`: `(customerId, lastMessageAt)`, `(guestSessionHash, lastMessageAt)`, `(status, lastMessageAt)`, `(assignedStaffId, status)`
- `ChatMessage`: `(conversationId, createdAt)`
- Deletion policy: `onDelete: Restrict` on `User` references to preserve support history.
