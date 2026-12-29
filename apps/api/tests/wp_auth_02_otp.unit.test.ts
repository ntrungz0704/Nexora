import { beforeEach, describe, expect, it } from 'vitest';
import { EmailService } from '../src/modules/email/email.service.js';
import { OtpService } from '../src/modules/email/otp.service.js';

describe('WP-AUTH-02 — OtpService security & lifecycle', () => {
  const email = 'customer-otp-test@nexora.io.vn';

  beforeEach(() => {
    process.env.EMAIL_PROVIDER = 'test';
    process.env.OTP_HMAC_SECRET = 'isolated-test-otp-hmac-secret-2026';
    process.env.OTP_EXPIRES_IN_SECONDS = '300';
    process.env.OTP_RESEND_COOLDOWN_SECONDS = '60';
    process.env.OTP_MAX_ATTEMPTS = '3';
    EmailService.clearSentEmails();
    OtpService.clearAllForTests();
  });

  function extractLastOtp(): string {
    const sent = EmailService.getSentEmails();
    expect(sent.length).toBeGreaterThan(0);
    const last = sent[sent.length - 1];
    const match = (last.text || last.html).match(/\b(\d{6})\b/);
    expect(match).not.toBeNull();
    return match![1];
  }

  it('issues a 6-digit OTP, verifies once, and prevents replay', async () => {
    const service = new OtpService();
    const issued = await service.issueOtp({ email, purpose: 'LOGIN_OTP' });
    expect(issued.expiresInSeconds).toBe(300);

    const code = extractLastOtp();
    expect(service.verifyOtp({ email, purpose: 'LOGIN_OTP', code })).toBe(true);
    // Replay must fail
    expect(service.verifyOtp({ email, purpose: 'LOGIN_OTP', code })).toBe(false);
  });

  it('enforces resend cooldown', async () => {
    const service = new OtpService();
    await service.issueOtp({ email, purpose: 'EMAIL_VERIFICATION' });
    await expect(service.issueOtp({ email, purpose: 'EMAIL_VERIFICATION' })).rejects.toMatchObject({
      code: 'OTP_COOLDOWN_ACTIVE',
    });
  });

  it('invalidates OTP after max failed attempts', async () => {
    const service = new OtpService();
    await service.issueOtp({ email, purpose: 'PASSWORD_RESET' });
    const realCode = extractLastOtp();

    expect(service.verifyOtp({ email, purpose: 'PASSWORD_RESET', code: '000000' })).toBe(false);
    expect(service.verifyOtp({ email, purpose: 'PASSWORD_RESET', code: '000001' })).toBe(false);
    expect(service.verifyOtp({ email, purpose: 'PASSWORD_RESET', code: '000002' })).toBe(false);
    // Even the real code is rejected after max attempts
    expect(service.verifyOtp({ email, purpose: 'PASSWORD_RESET', code: realCode })).toBe(false);
  });
});
