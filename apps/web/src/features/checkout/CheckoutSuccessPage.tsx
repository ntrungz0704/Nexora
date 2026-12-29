import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { StorefrontHeader } from '../storefront/StorefrontHeader';
import { StorefrontFooter } from '../storefront/StorefrontFooter';
import { useQuery } from '@tanstack/react-query';
import { storefrontService } from '../../services/storefrontService';
import { authService } from '../../services/authService';

interface OrderSummary {
  orderCode: string;
  fullName: string;
  phone: string;
  address: string;
  paymentMethod: string;
  totalAmount: number;
  itemsCount: number;
  createdAt: string;
}

export const CheckoutSuccessPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const codeParam = searchParams.get('code') || 'NEX-20261119-8921';
  const [orderInfo] = useState<OrderSummary | null>(() => {
    try {
      const stored = sessionStorage.getItem('lastOrder');
      if (stored) {
        return JSON.parse(stored);
      }
    } catch {
      // ignore
    }
    return null;
  });

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: () => storefrontService.getCategories(),
  });

  const [isPaid, setIsPaid] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(() => {
    const createdMs = orderInfo?.createdAt ? new Date(orderInfo.createdAt).getTime() : NaN;
    const deadlineKey = `nexora_vietqr_deadline_${orderInfo?.orderCode || codeParam}`;
    let deadline = Number.isFinite(createdMs) ? createdMs + 15 * 60 * 1000 : 0;
    if (!deadline) {
      try {
        const stored = Number(localStorage.getItem(deadlineKey));
        if (Number.isFinite(stored) && stored > 0) {
          deadline = stored;
        } else {
          deadline = Date.now() + 15 * 60 * 1000;
          localStorage.setItem(deadlineKey, String(deadline));
        }
      } catch {
        deadline = Date.now() + 15 * 60 * 1000;
      }
    }
    return Math.max(0, Math.floor((deadline - Date.now()) / 1000));
  });

  const isVietQrExpired = orderInfo?.paymentMethod === 'VIETQR' && !isPaid && secondsLeft === 0;
  const isVietQrPending = orderInfo?.paymentMethod === 'VIETQR' && !isPaid && secondsLeft > 0;

  useEffect(() => {
    if (!isVietQrPending) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [isVietQrPending]);

  useEffect(() => {
    if (!isVietQrPending || !orderInfo?.orderCode) return;
    const apiUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api/v1';
    const poll = setInterval(async () => {
      try {
        const res = await fetch(
          `${apiUrl}/orders/track?code=${encodeURIComponent(orderInfo.orderCode)}`,
        );
        if (!res.ok) return;
        const json = await res.json();
        const paymentStatus = json?.data?.order?.paymentStatus || json?.data?.paymentStatus;
        if (paymentStatus === 'PAID') {
          setIsPaid(true);
        }
      } catch {
        // ignore transient poll errors
      }
    }, 3000);
    return () => clearInterval(poll);
  }, [isVietQrPending, orderInfo?.orderCode]);

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  const formatPrice = (val: number) => {
    return val.toLocaleString('vi-VN') + 'đ';
  };

  return (
    <div className="home-page-wrapper">
      <StorefrontHeader
        categories={categories}
        cartCount={0}
        wishlistCount={0}
        currentUser={authService.getCurrentUser()}
        onOpenCart={() => {}}
        onOpenAuth={() => {}}
        onLogout={() => authService.logout()}
      />

      <main style={{ minHeight: '600px', padding: '60px 16px 100px 16px' }}>
        <div
          className="container"
          style={{
            maxWidth: isVietQrPending ? '960px' : '640px',
            margin: '0 auto',
            backgroundColor: 'var(--surface-card, #FFFFFF)',
            borderRadius: '20px',
            border: '1px solid var(--border, #E5E7EB)',
            padding: '40px 32px',
            textAlign: 'center',
            boxShadow: '0 10px 30px rgba(0,0,0,0.05)',
          }}
        >
          {/* Status Icon */}
          <div
            style={{
              width: '72px',
              height: '72px',
              borderRadius: '50%',
              backgroundColor: isVietQrExpired
                ? '#FEE2E2'
                : isVietQrPending
                  ? '#FEF3C7'
                  : '#DCFCE7',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 20px auto',
            }}
          >
            <i
              className={`fa-solid ${isVietQrExpired ? 'fa-xmark' : isVietQrPending ? 'fa-clock' : 'fa-check'}`}
              style={{
                color: isVietQrExpired ? '#DC2626' : isVietQrPending ? '#D97706' : '#16A34A',
                fontSize: '32px',
              }}
            ></i>
          </div>

          <h1
            style={{
              fontSize: '24px',
              fontWeight: 900,
              color: 'var(--text-primary)',
              marginBottom: '8px',
            }}
          >
            {isVietQrExpired
              ? 'Đơn hàng quá hạn thanh toán'
              : isVietQrPending
                ? 'Chờ thanh toán VietQR'
                : 'Đặt hàng thành công!'}
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '20px' }}>
            {isVietQrExpired ? (
              <>Đã hết thời gian chờ thanh toán VietQR (15 phút). Vui lòng đặt lại đơn hàng mới.</>
            ) : isVietQrPending ? (
              <>
                Vui lòng quét mã QR bên dưới trong{' '}
                <strong style={{ color: '#DC2626' }}>
                  {mm}:{ss}
                </strong>
                . Hệ thống đang tự động chờ ngân hàng xác nhận...
              </>
            ) : (
              <>
                Cảm ơn bạn đã tin tưởng mua sắm tại <strong>Nexora</strong>. Đơn hàng của bạn đã
                được tiếp nhận và đang được đóng gói.
              </>
            )}
          </p>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: isVietQrPending ? 'repeat(auto-fit, minmax(300px, 1fr))' : '1fr',
              gap: '20px',
              alignItems: 'start',
              marginBottom: '24px',
            }}
          >
            {/* Real VietQR Payment Block (SePay / VietinBank) */}
            {orderInfo?.paymentMethod === 'VIETQR' && (
              <div
                style={{
                  backgroundColor: '#EFF6FF',
                  border: '1.5px solid #BFDBFE',
                  borderRadius: '16px',
                  padding: '20px',
                  marginBottom: '0px',
                  textAlign: 'center',
                }}
              >
                <div
                  style={{
                    fontSize: '14px',
                    fontWeight: 800,
                    color: '#1E3A8A',
                    marginBottom: '6px',
                  }}
                >
                  Quét mã VietQR để thanh toán tự động
                </div>
                <p style={{ fontSize: '12px', color: '#1E40AF', marginBottom: '14px' }}>
                  Hệ thống SePay sẽ tự động xác nhận <strong>Đã thanh toán</strong> ngay sau khi
                  tiền vào tài khoản.
                </p>
                <img
                  src={`https://img.vietqr.io/image/ICB-108875292318-compact2.png?amount=${Math.round(
                    orderInfo.totalAmount,
                  )}&addInfo=${encodeURIComponent(
                    orderInfo.orderCode || codeParam,
                  )}&accountName=${encodeURIComponent('NGUYEN TRUNG')}`}
                  alt="Mã VietQR thanh toán VietinBank"
                  style={{
                    width: '240px',
                    maxWidth: '100%',
                    borderRadius: '12px',
                    border: '1px solid #DBEAFE',
                    backgroundColor: '#FFFFFF',
                    margin: '0 auto 12px auto',
                    display: 'block',
                  }}
                />
                <div style={{ fontSize: '12px', color: '#1E293B', lineHeight: 1.7 }}>
                  <div>
                    Ngân hàng: <strong>VietinBank (ICB)</strong>
                  </div>
                  <div>
                    Số tài khoản: <strong>108875292318</strong> — Chủ TK:{' '}
                    <strong>NGUYEN TRUNG</strong>
                  </div>
                  <div>
                    Số tiền: <strong>{formatPrice(orderInfo.totalAmount)}</strong>
                  </div>
                  <div>
                    Nội dung CK: <strong>{orderInfo.orderCode || codeParam}</strong>
                  </div>
                </div>
              </div>
            )}

            {/* Order Info Card */}
            <div
              style={{
                backgroundColor: 'var(--surface-muted, #F8FAFC)',
                borderRadius: '12px',
                border: '1px solid var(--border, #E2E8F0)',
                padding: '20px',
                textAlign: 'left',
                marginBottom: '0px',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  marginBottom: '12px',
                  fontSize: '13px',
                }}
              >
                <span style={{ color: 'var(--text-secondary)' }}>Mã đơn hàng:</span>
                <strong style={{ color: '#0A5BFF', fontSize: '14px' }}>
                  {orderInfo?.orderCode || codeParam}
                </strong>
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  marginBottom: '12px',
                  fontSize: '13px',
                }}
              >
                <span style={{ color: 'var(--text-secondary)' }}>Người nhận hàng:</span>
                <strong>
                  {orderInfo?.fullName || 'Khách hàng'} - {orderInfo?.phone || '0901234567'}
                </strong>
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  marginBottom: '12px',
                  fontSize: '13px',
                }}
              >
                <span style={{ color: 'var(--text-secondary)' }}>Địa chỉ nhận:</span>
                <span style={{ textAlign: 'right', maxWidth: '300px', fontWeight: 600 }}>
                  {orderInfo?.address || 'Quận 1, TP. Hồ Chí Minh'}
                </span>
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  marginBottom: '12px',
                  fontSize: '13px',
                }}
              >
                <span style={{ color: 'var(--text-secondary)' }}>Phương thức:</span>
                <strong>
                  {orderInfo?.paymentMethod === 'VNPAY'
                    ? 'Cổng VNPAY (Đã thanh toán)'
                    : orderInfo?.paymentMethod === 'VIETQR'
                      ? 'Chuyển khoản VietQR Napas 247'
                      : 'Thanh toán tiền mặt khi nhận (COD)'}
                </strong>
              </div>

              <div
                style={{
                  borderTop: '1px solid var(--border)',
                  paddingTop: '12px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '14px',
                }}
              >
                <span style={{ fontWeight: 700 }}>Tổng tiền thanh toán:</span>
                <strong style={{ color: '#0A5BFF', fontSize: '16px' }}>
                  {formatPrice(orderInfo?.totalAmount || 34500000)}
                </strong>
              </div>
            </div>
          </div>

          {/* Timeline */}
          <div style={{ marginBottom: '32px' }}>
            <h4
              style={{ fontSize: '13px', fontWeight: 700, textAlign: 'left', marginBottom: '12px' }}
            >
              Trạng thái đơn hàng:
            </h4>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                position: 'relative',
              }}
            >
              <div style={{ textAlign: 'center', flex: 1 }}>
                <div
                  style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '50%',
                    backgroundColor: '#0A5BFF',
                    color: '#fff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 6px auto',
                    fontSize: '12px',
                  }}
                >
                  <i className="fa-solid fa-check"></i>
                </div>
                <div style={{ fontSize: '11px', fontWeight: 700 }}>Đã tiếp nhận</div>
              </div>
              <div style={{ textAlign: 'center', flex: 1 }}>
                <div
                  style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '50%',
                    backgroundColor: '#EFF6FF',
                    color: '#0A5BFF',
                    border: '2px solid #0A5BFF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 6px auto',
                    fontSize: '12px',
                  }}
                >
                  <i className="fa-solid fa-box"></i>
                </div>
                <div style={{ fontSize: '11px', fontWeight: 700, color: '#0A5BFF' }}>
                  Đang đóng gói
                </div>
              </div>
              <div style={{ textAlign: 'center', flex: 1 }}>
                <div
                  style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '50%',
                    backgroundColor: '#F3F4F6',
                    color: '#9CA3AF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 6px auto',
                    fontSize: '12px',
                  }}
                >
                  <i className="fa-solid fa-truck"></i>
                </div>
                <div style={{ fontSize: '11px', color: '#9CA3AF' }}>Đang giao hàng</div>
              </div>
              <div style={{ textAlign: 'center', flex: 1 }}>
                <div
                  style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '50%',
                    backgroundColor: '#F3F4F6',
                    color: '#9CA3AF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 6px auto',
                    fontSize: '12px',
                  }}
                >
                  <i className="fa-solid fa-circle-check"></i>
                </div>
                <div style={{ fontSize: '11px', color: '#9CA3AF' }}>Giao thành công</div>
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
            <Link
              to="/order-tracking"
              className="btn btn--outline"
              style={{
                flex: 1,
                padding: '12px 20px',
                borderRadius: '10px',
                border: '1.5px solid var(--border)',
                fontWeight: 700,
                fontSize: '14px',
                textDecoration: 'none',
                color: 'var(--text-primary)',
              }}
            >
              Tra cứu đơn hàng
            </Link>
            <Link
              to="/"
              className="auth-btn-primary"
              style={{
                flex: 1,
                lineHeight: '48px',
                borderRadius: '10px',
                fontWeight: 700,
                fontSize: '14px',
                textDecoration: 'none',
              }}
            >
              Tiếp tục mua sắm
            </Link>
          </div>
        </div>
      </main>

      <StorefrontFooter />
    </div>
  );
};
