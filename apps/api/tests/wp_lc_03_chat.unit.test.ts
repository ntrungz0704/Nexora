import { describe, expect, it } from 'vitest';
import {
  assertCanAccessConversation,
  assertStaffCanMutate,
  deriveSenderType,
  hashGuestSessionToken,
  sanitizePlainTextMessage,
  validateChatStatus,
} from '../src/modules/chat/chat.service.js';

describe('WP-LC-03 — Live Chat authorization & message security', () => {
  it('hashes guest session tokens deterministically without storing plaintext', () => {
    const token = 'guest-secret-session-token-123456';
    const hash = hashGuestSessionToken(token);
    expect(hash).not.toBe(token);
    expect(hash).toHaveLength(64);
    expect(hashGuestSessionToken(token)).toBe(hash);
  });

  it('rejects empty and oversized messages', () => {
    expect(() => sanitizePlainTextMessage('   ')).toThrow();
    expect(() => sanitizePlainTextMessage('a'.repeat(2500))).toThrow();
    expect(sanitizePlainTextMessage('  Xin chao Nexora  ')).toBe('Xin chao Nexora');
  });

  it('enforces ADMIN read-only and derives sender type server-side', () => {
    expect(deriveSenderType({ role: 'CUSTOMER', userId: 10 })).toBe('CUSTOMER');
    expect(deriveSenderType({ role: 'GUEST', guestSessionHash: 'abc' })).toBe('GUEST');
    expect(deriveSenderType({ role: 'STAFF', userId: 2 })).toBe('STAFF');
    expect(() => deriveSenderType({ role: 'ADMIN', userId: 1 })).toThrow();
    expect(() => assertStaffCanMutate({ role: 'ADMIN', userId: 1 })).toThrow();
    expect(() => assertStaffCanMutate({ role: 'CUSTOMER', userId: 10 })).toThrow();
  });

  it('blocks cross-customer and cross-guest IDOR access', () => {
    const customerConv = { customerId: 10, guestSessionHash: null };
    expect(() =>
      assertCanAccessConversation({ role: 'CUSTOMER', userId: 10 }, customerConv),
    ).not.toThrow();
    expect(() =>
      assertCanAccessConversation({ role: 'CUSTOMER', userId: 99 }, customerConv),
    ).toThrow();
    expect(() =>
      assertCanAccessConversation({ role: 'GUEST', guestSessionHash: 'g1' }, customerConv),
    ).toThrow();
    expect(() =>
      assertCanAccessConversation({ role: 'STAFF', userId: 2 }, customerConv),
    ).not.toThrow();
    expect(() =>
      assertCanAccessConversation({ role: 'ADMIN', userId: 1 }, customerConv),
    ).not.toThrow();
  });

  it('validates allowed chat statuses', () => {
    expect(validateChatStatus('OPEN')).toBe('OPEN');
    expect(validateChatStatus('CLOSED')).toBe('CLOSED');
    expect(() => validateChatStatus('INVALID')).toThrow();
  });
});
