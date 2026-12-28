import crypto from 'node:crypto';
import { AppError } from '../../common/errors.js';
import { EmailService } from './email.service.js';

export type OtpPurpose = 'EMAIL_VERIFICATION' | 'LOGIN_OTP' | 'PASSWORD_RESET' | 'ORDER_CLAIM';

interface OtpChallenge {
  email: string;
  purpose: OtpPurpose;
  codeHash: string;
  expiresAt: number;
  resendAvailableAt: number;
  attemptsLeft: number;
  consumed: boolean;
}

const DEFAULT_EXPIRES_SECONDS = 300;
const DEFAULT_COOLDOWN_SECONDS = 60;
const DEFAULT_MAX_ATTEMPTS = 5;

export class OtpService {
  private static challenges = new Map<string, OtpChallenge>();

  constructor(private readonly emailService: EmailService = new EmailService()) {}

  private static makeKey(email: string, purpose: OtpPurpose): string {
    return `${purpose}:${email.trim().toLowerCase()}`;
  }

  private static getHmacSecret(): string {
    const secret = process.env.OTP_HMAC_SECRET?.trim();
    if (!secret) {
      if (process.env.NODE_ENV === 'production') {
        throw new AppError(
          500,
          'OTP_CONFIG_ERROR',
          'OTP_HMAC_SECRET bắt buộc phải được cấu hình trong môi trường Production.',
        );
      }
      throw new AppError(
        500,
        'OTP_CONFIG_ERROR',
        'OTP_HMAC_SECRET chưa được cấu hình trong biến môi trường.',
      );
    }
    return secret;
  }

  private static hashCode(code: string, email: string, purpose: OtpPurpose): string {
    const secret = OtpService.getHmacSecret();
    return crypto
      .createHmac('sha256', secret)
      .update(`${purpose}:${email.trim().toLowerCase()}:${code}`)
      .digest('hex');
  }

  static clearAllForTests(): void {
    OtpService.challenges.clear();
  }

  async issueOtp(params: { email: string; purpose: OtpPurpose }): Promise<{
    expiresInSeconds: number;
    resendCooldownSeconds: number;
  }> {
    const normalizedEmail = params.email.trim().toLowerCase();
    const key = OtpService.makeKey(normalizedEmail, params.purpose);
    const now = Date.now();

    const expiresInSeconds = Number(process.env.OTP_EXPIRES_IN_SECONDS || DEFAULT_EXPIRES_SECONDS);
    const resendCooldownSeconds = Number(
      process.env.OTP_RESEND_COOLDOWN_SECONDS || DEFAULT_COOLDOWN_SECONDS,
    );
    const maxAttempts = Number(process.env.OTP_MAX_ATTEMPTS || DEFAULT_MAX_ATTEMPTS);

    const existing = OtpService.challenges.get(key);
    if (existing && !existing.consumed && existing.resendAvailableAt > now) {
      const waitSeconds = Math.ceil((existing.resendAvailableAt - now) / 1000);
      throw new AppError(
        429,
        'OTP_COOLDOWN_ACTIVE',
        `Vui lòng chờ ${waitSeconds} giây trước khi yêu cầu mã OTP mới.`,
      );
    }

    // Cryptographically secure 6-digit OTP
    const code = String(crypto.randomInt(100000, 1000000));
    const codeHash = OtpService.hashCode(code, normalizedEmail, params.purpose);

    const challenge: OtpChallenge = {
      email: normalizedEmail,
      purpose: params.purpose,
      codeHash,
      expiresAt: now + expiresInSeconds * 1000,
      resendAvailableAt: now + resendCooldownSeconds * 1000,
      attemptsLeft: maxAttempts,
      consumed: false,
    };

    // Invalidate any previous challenge for the same email + purpose
    OtpService.challenges.set(key, challenge);

    const purposeLabel: Record<OtpPurpose, string> = {
      EMAIL_VERIFICATION: 'Xác minh địa chỉ email',
      LOGIN_OTP: 'Đăng nhập không cần mật khẩu',
      PASSWORD_RESET: 'Đặt lại mật khẩu',
      ORDER_CLAIM: 'Xác minh liên kết đơn hàng',
    };

    const minutes = Math.max(1, Math.ceil(expiresInSeconds / 60));
    try {
      await this.emailService.sendEmail({
        to: normalizedEmail,
        subject: `[Nexora] Mã xác thực OTP — ${purposeLabel[params.purpose]}`,
        text: `Mã OTP của bạn là: ${code}. Mã có hiệu lực trong ${minutes} phút. Tuyệt đối không chia sẻ mã này cho bất kỳ ai.`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; border: 1px solid #e5e7eb; border-radius: 12px;">
            <h2 style="color: #0A5BFF; margin: 0 0 12px;">Nexora — ${purposeLabel[params.purpose]}</h2>
            <p style="color: #374151; font-size: 14px;">Mã xác thực OTP của bạn là:</p>
            <div style="font-size: 28px; font-weight: 800; letter-spacing: 6px; color: #0F172A; background: #F1F5F9; padding: 14px; text-align: center; border-radius: 8px; margin: 16px 0;">
              ${code}
            </div>
            <p style="color: #6B7280; font-size: 13px;">Mã có hiệu lực trong <strong>${minutes} phút</strong>. Tuyệt đối không chia sẻ mã này cho bất kỳ ai.</p>
            <p style="color: #9CA3AF; font-size: 12px;">Nếu bạn không thực hiện yêu cầu này, vui lòng bỏ qua email này.</p>
          </div>
        `,
      });
    } catch (err) {
      // Do not leave a usable challenge behind if email delivery fails
      OtpService.challenges.delete(key);
      throw err;
    }

    return { expiresInSeconds, resendCooldownSeconds };
  }

  verifyOtp(params: { email: string; purpose: OtpPurpose; code: string }): boolean {
    const normalizedEmail = params.email.trim().toLowerCase();
    const key = OtpService.makeKey(normalizedEmail, params.purpose);
    const challenge = OtpService.challenges.get(key);

    if (!challenge || challenge.consumed) {
      return false;
    }

    if (Date.now() > challenge.expiresAt) {
      OtpService.challenges.delete(key);
      return false;
    }

    if (challenge.attemptsLeft <= 0) {
      OtpService.challenges.delete(key);
      return false;
    }

    const candidateHash = OtpService.hashCode(params.code.trim(), normalizedEmail, params.purpose);
    const candidateBuf = Buffer.from(candidateHash, 'hex');
    const storedBuf = Buffer.from(challenge.codeHash, 'hex');

    const matches =
      candidateBuf.length === storedBuf.length && crypto.timingSafeEqual(candidateBuf, storedBuf);

    if (!matches) {
      challenge.attemptsLeft -= 1;
      if (challenge.attemptsLeft <= 0) {
        OtpService.challenges.delete(key);
      }
      return false;
    }

    // One-time use: mark consumed and delete
    challenge.consumed = true;
    OtpService.challenges.delete(key);
    return true;
  }
}
