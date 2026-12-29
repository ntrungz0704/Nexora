import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { StorefrontHeader } from '../storefront/StorefrontHeader';
import { StorefrontFooter } from '../storefront/StorefrontFooter';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { storefrontService } from '../../services/storefrontService';
import { cartService } from '../../services/cartService';
import { authService } from '../../services/authService';
import { getProductImage } from '../../lib/productImage';
import type { AuthUser } from '@nexora/shared';

export const CheckoutPage: React.FC = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [currentUser] = useState<AuthUser | null>(() => authService.getCurrentUser());

  const isInternalAccount = currentUser?.role === 'ADMIN' || currentUser?.role === 'STAFF';

  // Guest checkout is allowed — only ADMIN/STAFF internal accounts are blocked from ordering.
  useEffect(() => {
    // intentionally no forced login redirect for guests
  }, [currentUser, navigate]);

  // Form states
  const [fullName, setFullName] = useState(currentUser?.fullName || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [city, setCity] = useState('');
  const [district, setDistrict] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'COD' | 'VNPAY' | 'VIETQR'>('COD');
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    discountAmount: number;
  } | null>(null);
  const [couponMessage, setCouponMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null,
  );
  const [isCheckingCoupon, setIsCheckingCoupon] = useState(false);
  const [isCouponPickerOpen, setIsCouponPickerOpen] = useState(false);
  const [selectedAddressId, setSelectedAddressId] = useState<string>('new');
  const [saveToAddressBook, setSaveToAddressBook] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const { data: savedAddresses = [] } = useQuery<
    Array<{
      id: number;
      recipientName: string;
      phone: string;
      streetAddress: string;
      ward?: string | null;
      district?: string | null;
      province?: string | null;
      isDefault?: boolean;
    }>
  >({
    queryKey: ['profile-addresses'],
    enabled: currentUser?.role === 'CUSTOMER',
    queryFn: async () => {
      const apiUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api/v1';
      const token = authService.getToken();
      if (!token) return [];
      const res = await fetch(`${apiUrl}/profile/addresses`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) return [];
      const json = await res.json();
      return json?.data?.addresses || json?.data || [];
    },
  });

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: () => storefrontService.getCategories(),
  });

  const { data: availableCoupons = [] } = useQuery({
    queryKey: ['active-coupons'],
    queryFn: () => storefrontService.getActiveCoupons(),
  });

  const { data: cart } = useQuery({
    queryKey: ['cart'],
    queryFn: () => cartService.getCart(),
  });

  const items = cart?.items || [];
  const rawTotal = cart?.subtotal ? Number(cart.subtotal) : 0;
  const shippingFee = rawTotal >= 500000 || rawTotal === 0 ? 0 : 30000;
  const discountAmount = appliedCoupon ? appliedCoupon.discountAmount : 0;
  const finalTotal = Math.max(0, rawTotal - discountAmount + shippingFee);

  const handleApplyCoupon = async () => {
    const code = couponInput.trim().toUpperCase();
    if (!code) return;
    setIsCheckingCoupon(true);
    setCouponMessage(null);
    try {
      const result = await storefrontService.validateCoupon(code, rawTotal);
      setAppliedCoupon({ code: result.coupon.code, discountAmount: result.discountAmount });
      setCouponMessage({
        type: 'ok',
        text: `Đã áp dụng mã ${result.coupon.code} (-${result.discountAmount.toLocaleString('vi-VN')}đ)`,
      });
    } catch (err: unknown) {
      const errorResponse = err as { response?: { data?: { error?: { message?: string } } } };
      setAppliedCoupon(null);
      setCouponMessage({
        type: 'err',
        text:
          errorResponse.response?.data?.error?.message ||
          'Mã giảm giá không hợp lệ hoặc đã hết hạn.',
      });
    } finally {
      setIsCheckingCoupon(false);
    }
  };

  const applySpecificCoupon = async (code: string) => {
    setCouponInput(code);
    setIsCheckingCoupon(true);
    setCouponMessage(null);
    try {
      const result = await storefrontService.validateCoupon(code, rawTotal);
      setAppliedCoupon({ code: result.coupon.code, discountAmount: result.discountAmount });
      setCouponMessage({
        type: 'ok',
        text: `Đã áp dụng mã ${result.coupon.code} (-${result.discountAmount.toLocaleString('vi-VN')}đ)`,
      });
    } catch (err: unknown) {
      const errorResponse = err as { response?: { data?: { error?: { message?: string } } } };
      setAppliedCoupon(null);
      setCouponMessage({
        type: 'err',
        text:
          errorResponse.response?.data?.error?.message ||
          'Mã giảm giá không hợp lệ hoặc đã hết hạn.',
      });
    } finally {
      setIsCheckingCoupon(false);
    }
  };

  const formatPrice = (val: number) => {
    return val.toLocaleString('vi-VN') + 'đ';
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isInternalAccount) {
      setErrorMsg(
        'Tài khoản quản trị (ADMIN/STAFF) không được phép đặt mua hàng. Vui lòng đăng xuất và dùng tài khoản Khách hàng (CUSTOMER).',
      );
      return;
    }
    if (!fullName.trim() || !phone.trim() || !city.trim() || !district.trim() || !address.trim()) {
      setErrorMsg('Vui lòng điền đầy đủ họ tên, số điện thoại và địa chỉ giao hàng.');
      return;
    }
    const cleanPhone = phone.replace(/\D/g, '');
    if (!/^0\d{9,10}$/.test(cleanPhone)) {
      setErrorMsg('Số điện thoại không hợp lệ (bắt đầu bằng 0 và gồm 10–11 chữ số).');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg('');

    try {
      const apiUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api/v1';
      const token = authService.getToken();

      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      // 1. Submit Order to real API
      const res = await fetch(`${apiUrl}/orders`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          customerName: fullName,
          customerPhone: phone,
          customerEmail: email || 'khachhang@nexora.local',
          shippingAddress: `${address}, ${district}, ${city}`,
          province: city,
          district: district,
          customerNotes: notes || undefined,
          paymentMethod,
          couponCode: appliedCoupon?.code || undefined,
          items: items.map((i) => ({ productId: i.product.id, quantity: i.quantity })),
        }),
      });

      if (!res.ok) {
        const errJson = await res.json();
        throw new Error(errJson.error?.message || 'Không thể tạo đơn hàng.');
      }

      const json = await res.json();
      const order = json.data;

      // 2. Sync Cart, Catalog Stock, Admin Dashboard & Customer Orders
      queryClient.invalidateQueries({ queryKey: ['cart'] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['admin-data'] });
      queryClient.invalidateQueries({ queryKey: ['my-orders'] });

      // Save order info for success page
      sessionStorage.setItem(
        'lastOrder',
        JSON.stringify({
          orderCode: order.orderCode,
          fullName: order.customerName,
          phone: order.customerPhone,
          email: order.customerEmail,
          address: order.shippingAddress,
          paymentMethod: order.paymentMethod,
          totalAmount: Number(order.totalAmount),
          itemsCount: order.items?.length || 1,
          createdAt: order.createdAt,
        }),
      );

      navigate(`/checkout/success?code=${order.orderCode}`);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Có lỗi xảy ra khi tạo đơn hàng. Vui lòng thử lại.';
      setErrorMsg(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="home-page-wrapper">
      <StorefrontHeader
        categories={categories}
        cartCount={cart?.totalItems || 0}
        wishlistCount={0}
        currentUser={currentUser}
        onOpenCart={() => navigate('/cart')}
        onOpenAuth={() => navigate('/auth/login')}
        onLogout={() => authService.logout()}
      />

      <main style={{ minHeight: '600px', paddingBottom: '80px' }}>
        <div className="container" style={{ padding: '16px 0' }}>
          <nav
            style={{
              fontSize: '13px',
              color: 'var(--text-secondary, #6B7280)',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <Link to="/" style={{ color: 'var(--primary, #0A5BFF)', textDecoration: 'none' }}>
              Trang chủ
            </Link>
            <i className="fa-solid fa-chevron-right" style={{ fontSize: '10px' }}></i>
            <Link to="/cart" style={{ color: 'var(--primary, #0A5BFF)', textDecoration: 'none' }}>
              Giỏ hàng
            </Link>
            <i className="fa-solid fa-chevron-right" style={{ fontSize: '10px' }}></i>
            <span style={{ fontWeight: 600, color: 'var(--text-primary, #111827)' }}>
              Thanh toán
            </span>
          </nav>
        </div>

        <section className="container">
          <h1
            style={{
              fontSize: '24px',
              fontWeight: 800,
              marginBottom: '24px',
              color: 'var(--text-primary)',
            }}
          >
            Thông tin thanh toán & Đặt hàng
          </h1>

          {errorMsg && (
            <div className="auth-alert auth-alert--error" style={{ marginBottom: '20px' }}>
              <i className="fa-solid fa-circle-exclamation"></i>
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handlePlaceOrder}>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'minmax(0, 1.4fr) minmax(0, 1fr)',
                gap: '24px',
                alignItems: 'flex-start',
              }}
            >
              {/* Left Column: Form Info */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {/* 1. Customer Shipping Info */}
                <div
                  style={{
                    backgroundColor: 'var(--surface-card, #FFFFFF)',
                    borderRadius: '16px',
                    border: '1px solid var(--border, #E5E7EB)',
                    padding: '24px',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.03)',
                  }}
                >
                  <h3
                    style={{
                      fontSize: '16px',
                      fontWeight: 800,
                      margin: '0 0 16px 0',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                    }}
                  >
                    <i className="fa-solid fa-location-dot" style={{ color: '#0A5BFF' }}></i>
                    1. Địa chỉ nhận hàng
                  </h3>

                  {currentUser?.role === 'CUSTOMER' && (
                    <div className="auth-field" style={{ marginBottom: '14px' }}>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          marginBottom: '6px',
                        }}
                      >
                        <label className="auth-label" style={{ margin: 0 }}>
                          Chọn từ sổ địa chỉ
                        </label>
                        <Link
                          to="/profile/addresses"
                          style={{ fontSize: '12px', fontWeight: 700, color: '#0A5BFF' }}
                        >
                          Quản lý sổ địa chỉ
                        </Link>
                      </div>
                      <select
                        className="auth-input"
                        value={selectedAddressId}
                        onChange={(e) => {
                          const val = e.target.value;
                          setSelectedAddressId(val);
                          if (val === 'new') {
                            setCity('');
                            setDistrict('');
                            setAddress('');
                            return;
                          }
                          const picked = savedAddresses.find((a) => String(a.id) === val);
                          if (picked) {
                            setFullName(picked.recipientName || fullName);
                            setPhone((picked.phone || '').replace(/\D/g, '').slice(0, 11));
                            setCity(picked.province || '');
                            setDistrict(picked.ward || picked.district || '');
                            setAddress(picked.streetAddress || '');
                          }
                        }}
                      >
                        <option value="new">
                          {savedAddresses.length === 0
                            ? 'Chưa có địa chỉ đã lưu — Nhập địa chỉ mới'
                            : 'Nhập địa chỉ khác'}
                        </option>
                        {savedAddresses.map((a) => (
                          <option key={a.id} value={String(a.id)}>
                            {a.recipientName} — {a.streetAddress}
                            {a.isDefault ? ' (Mặc định)' : ''}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                    <div className="auth-field">
                      <label className="auth-label">Họ và tên người nhận *</label>
                      <input
                        type="text"
                        className="auth-input"
                        placeholder="Nguyễn Văn A"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                      />
                    </div>
                    <div className="auth-field">
                      <label className="auth-label">Số điện thoại liên hệ *</label>
                      <input
                        type="tel"
                        className="auth-input"
                        placeholder="0901234567"
                        required
                        value={phone}
                        maxLength={11}
                        inputMode="numeric"
                        onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 11))}
                      />
                    </div>
                  </div>

                  <div className="auth-field" style={{ marginTop: '14px' }}>
                    <label className="auth-label">Địa chỉ Email (nhận hóa đơn điện tử) *</label>
                    <input
                      type="email"
                      className="auth-input"
                      placeholder="email@example.com"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr',
                      gap: '14px',
                      marginTop: '14px',
                    }}
                  >
                    <div className="auth-field">
                      <label className="auth-label">Tỉnh / Thành phố *</label>
                      <input
                        type="text"
                        className="auth-input"
                        placeholder="Nhập tỉnh / thành phố"
                        required
                        value={city}
                        onChange={(e) => {
                          setCity(e.target.value);
                          if (district) setDistrict('');
                        }}
                      />
                    </div>
                    <div className="auth-field">
                      <label className="auth-label">Phường / Xã / Đặc khu *</label>
                      <input
                        type="text"
                        className="auth-input"
                        placeholder="Nhập phường / xã / đặc khu"
                        required
                        disabled={!city.trim()}
                        value={district}
                        onChange={(e) => setDistrict(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="auth-field" style={{ marginTop: '14px' }}>
                    <label className="auth-label">Số nhà, tên đường *</label>
                    <input
                      type="text"
                      className="auth-input"
                      placeholder="Số 123 Đường Nguyễn Trãi, Phường Bến Thành"
                      required
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                    />
                  </div>

                  <div className="auth-field" style={{ marginTop: '14px' }}>
                    <label className="auth-label">Ghi chú cho shipper (tùy chọn)</label>
                    <input
                      type="text"
                      className="auth-input"
                      placeholder="Ví dụ: Giao giờ hành chính, gọi trước khi đến"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                    />
                  </div>

                  {currentUser?.role === 'CUSTOMER' && selectedAddressId === 'new' && (
                    <label
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        marginTop: '14px',
                        padding: '12px 14px',
                        backgroundColor: '#F8FAFC',
                        border: '1px solid #E2E8F0',
                        borderRadius: '12px',
                        cursor: 'pointer',
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={saveToAddressBook}
                        onChange={(e) => setSaveToAddressBook(e.target.checked)}
                        style={{ width: '16px', height: '16px', accentColor: '#0A5BFF' }}
                      />
                      <div>
                        <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>
                          Lưu thông tin giao hàng vào sổ địa chỉ
                        </div>
                        <div style={{ fontSize: '11.5px', color: '#64748B' }}>
                          Dùng lại nhanh chóng cho lần mua hàng tiếp theo.
                        </div>
                      </div>
                    </label>
                  )}
                </div>

                {/* 2. Payment Method */}
                <div
                  style={{
                    backgroundColor: 'var(--surface-card, #FFFFFF)',
                    borderRadius: '16px',
                    border: '1px solid var(--border, #E5E7EB)',
                    padding: '24px',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.03)',
                  }}
                >
                  <h3
                    style={{
                      fontSize: '16px',
                      fontWeight: 800,
                      margin: '0 0 16px 0',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                    }}
                  >
                    <i className="fa-solid fa-credit-card" style={{ color: '#0A5BFF' }}></i>
                    2. Phương thức thanh toán
                  </h3>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {/* COD */}
                    <label
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        padding: '14px',
                        borderRadius: '10px',
                        border:
                          paymentMethod === 'COD'
                            ? '2px solid #0A5BFF'
                            : '1px solid var(--border, #E5E7EB)',
                        backgroundColor:
                          paymentMethod === 'COD' ? 'rgba(10, 91, 255, 0.1)' : 'transparent',
                        cursor: 'pointer',
                      }}
                    >
                      <input
                        type="radio"
                        name="payment"
                        checked={paymentMethod === 'COD'}
                        onChange={() => setPaymentMethod('COD')}
                        style={{ accentColor: '#0A5BFF', width: '18px', height: '18px' }}
                      />
                      <i
                        className="fa-solid fa-money-bill-wave"
                        style={{ color: '#16A34A', fontSize: '20px' }}
                      ></i>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '14px' }}>
                          Thanh toán khi nhận hàng (COD)
                        </div>
                        <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                          Nhận hàng, kiểm tra tem niêm phong và thanh toán tiền mặt cho nhân viên
                          giao hàng.
                        </div>
                      </div>
                    </label>

                    {/* VNPay */}
                    <label
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        padding: '14px',
                        borderRadius: '10px',
                        border:
                          paymentMethod === 'VNPAY'
                            ? '2px solid #0A5BFF'
                            : '1px solid var(--border, #E5E7EB)',
                        backgroundColor:
                          paymentMethod === 'VNPAY' ? 'rgba(10, 91, 255, 0.1)' : 'transparent',
                        cursor: 'pointer',
                      }}
                    >
                      <input
                        type="radio"
                        name="payment"
                        checked={paymentMethod === 'VNPAY'}
                        onChange={() => setPaymentMethod('VNPAY')}
                        style={{ accentColor: '#0A5BFF', width: '18px', height: '18px' }}
                      />
                      <i
                        className="fa-solid fa-qrcode"
                        style={{ color: '#0A5BFF', fontSize: '20px' }}
                      ></i>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '14px' }}>
                          Cổng thanh toán trực tuyến VNPAY
                        </div>
                        <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                          Hỗ trợ quét VNPAY-QR, thẻ ATM nội địa 40+ ngân hàng hoặc thẻ quốc tế
                          Visa/MasterCard.
                        </div>
                      </div>
                    </label>

                    {/* VietQR */}
                    <label
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        padding: '14px',
                        borderRadius: '10px',
                        border:
                          paymentMethod === 'VIETQR'
                            ? '2px solid #0A5BFF'
                            : '1px solid var(--border, #E5E7EB)',
                        backgroundColor:
                          paymentMethod === 'VIETQR' ? 'rgba(10, 91, 255, 0.1)' : 'transparent',
                        cursor: 'pointer',
                      }}
                    >
                      <input
                        type="radio"
                        name="payment"
                        checked={paymentMethod === 'VIETQR'}
                        onChange={() => setPaymentMethod('VIETQR')}
                        style={{ accentColor: '#0A5BFF', width: '18px', height: '18px' }}
                      />
                      <i
                        className="fa-solid fa-building-columns"
                        style={{ color: '#8B5CF6', fontSize: '20px' }}
                      ></i>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '14px' }}>
                          Chuyển khoản VietQR Napas 247
                        </div>
                        <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                          Chuyển khoản nhanh qua mã VietQR tự động xác nhận trong 30 giây.
                        </div>
                      </div>
                    </label>
                  </div>
                </div>
              </div>

              {/* Right Column: Order Review */}
              <div
                style={{
                  backgroundColor: 'var(--surface-card, #FFFFFF)',
                  borderRadius: '16px',
                  border: '1px solid var(--border, #E5E7EB)',
                  padding: '24px',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.03)',
                  position: 'sticky',
                  top: '90px',
                }}
              >
                <h3 style={{ fontSize: '16px', fontWeight: 800, margin: '0 0 16px 0' }}>
                  Đơn hàng của bạn ({cart?.totalItems || 0} món)
                </h3>

                <div
                  style={{
                    maxHeight: '260px',
                    overflowY: 'auto',
                    borderBottom: '1px solid var(--border)',
                    marginBottom: '16px',
                    paddingRight: '6px',
                  }}
                >
                  {items.map((item) => {
                    const img = getProductImage(item.product);
                    return (
                      <div
                        key={item.id}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '12px',
                          marginBottom: '14px',
                        }}
                      >
                        <img
                          src={img}
                          alt={item.product.name}
                          style={{
                            width: '50px',
                            height: '50px',
                            borderRadius: '8px',
                            objectFit: 'contain',
                            border: '1px solid var(--border)',
                            padding: '4px',
                            backgroundColor: '#F9FAFB',
                          }}
                        />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div
                            style={{
                              fontSize: '13px',
                              fontWeight: 700,
                              whiteSpace: 'nowrap',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                            }}
                          >
                            {item.product.name}
                          </div>
                          <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                            x{item.quantity} ·{' '}
                            {formatPrice(Number(item.product.salePrice || item.product.price))}
                          </div>
                        </div>
                        <div style={{ fontWeight: 700, fontSize: '13px' }}>
                          {formatPrice(
                            Number(item.product.salePrice || item.product.price) * item.quantity,
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Coupon Code Input (Live DB Sync with Admin Coupons) */}
                <div
                  style={{
                    marginBottom: '16px',
                    paddingBottom: '14px',
                    borderBottom: '1px solid var(--border)',
                  }}
                >
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <input
                      type="text"
                      className="auth-input"
                      placeholder="Nhập mã giảm giá..."
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                      style={{
                        flex: 1,
                        height: '40px',
                        fontSize: '13px',
                        fontFamily: 'monospace',
                        fontWeight: 700,
                      }}
                    />
                    <button
                      type="button"
                      onClick={handleApplyCoupon}
                      disabled={isCheckingCoupon || !couponInput.trim()}
                      style={{
                        padding: '0 16px',
                        height: '40px',
                        borderRadius: '10px',
                        border: 'none',
                        backgroundColor: '#0A5BFF',
                        color: '#FFFFFF',
                        fontWeight: 700,
                        fontSize: '12.5px',
                        cursor: 'pointer',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {isCheckingCoupon ? 'Đang kiểm tra...' : 'Áp dụng'}
                    </button>
                  </div>
                  {couponMessage && (
                    <div
                      style={{
                        marginTop: '8px',
                        fontSize: '12px',
                        fontWeight: 600,
                        color: couponMessage.type === 'ok' ? '#16A34A' : '#EF4444',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <span>{couponMessage.text}</span>
                      {appliedCoupon && (
                        <button
                          type="button"
                          onClick={() => {
                            setAppliedCoupon(null);
                            setCouponInput('');
                            setCouponMessage(null);
                          }}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: '#EF4444',
                            cursor: 'pointer',
                            fontSize: '11px',
                            fontWeight: 700,
                          }}
                        >
                          Bỏ mã
                        </button>
                      )}
                    </div>
                  )}

                  {/* Selectable Voucher List */}
                  {availableCoupons.length > 0 && (
                    <div
                      style={{
                        marginTop: '14px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '8px',
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => setIsCouponPickerOpen((open) => !open)}
                        style={{
                          fontSize: '12px',
                          fontWeight: 700,
                          color: '#0A5BFF',
                          backgroundColor: 'rgba(10, 91, 255, 0.06)',
                          border: '1px solid rgba(10, 91, 255, 0.25)',
                          borderRadius: '10px',
                          padding: '9px 12px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          cursor: 'pointer',
                          width: '100%',
                        }}
                      >
                        <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <i className="fa-solid fa-ticket" style={{ color: '#0A5BFF' }}></i>
                          <span>Chọn mã ưu đãi ({availableCoupons.length} mã)</span>
                        </span>
                        <i
                          className={`fa-solid ${isCouponPickerOpen ? 'fa-chevron-up' : 'fa-chevron-down'}`}
                          style={{ fontSize: '11px' }}
                        ></i>
                      </button>
                      {isCouponPickerOpen && (
                        <div
                          style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '8px',
                            maxHeight: '260px',
                            overflowY: 'auto',
                            paddingRight: '4px',
                          }}
                        >
                          {availableCoupons.map((cp) => {
                            const isCurrentActive = appliedCoupon?.code === cp.code;
                            const isEligible = rawTotal >= Number(cp.minOrderValue);
                            return (
                              <div
                                key={cp.id}
                                onClick={() => {
                                  if (isCurrentActive) {
                                    setAppliedCoupon(null);
                                    setCouponInput('');
                                    setCouponMessage(null);
                                  } else {
                                    applySpecificCoupon(cp.code);
                                  }
                                }}
                                style={{
                                  border: isCurrentActive
                                    ? '1.5px solid #0A5BFF'
                                    : '1px dashed var(--border, #D1D5DB)',
                                  backgroundColor: isCurrentActive
                                    ? 'rgba(10, 91, 255, 0.06)'
                                    : 'var(--bg-subtle, #F9FAFB)',
                                  borderRadius: '10px',
                                  padding: '10px 12px',
                                  cursor: 'pointer',
                                  transition: 'all 0.2s ease',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'space-between',
                                }}
                              >
                                <div>
                                  <div
                                    style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                                  >
                                    <span
                                      style={{
                                        fontFamily: 'monospace',
                                        fontWeight: 800,
                                        fontSize: '12.5px',
                                        color: '#0A5BFF',
                                      }}
                                    >
                                      {cp.code}
                                    </span>
                                    <span
                                      style={{
                                        fontSize: '12px',
                                        fontWeight: 700,
                                        color: 'var(--text-primary, #1F2937)',
                                      }}
                                    >
                                      {cp.discountType === 'PERCENTAGE'
                                        ? `Giảm ${cp.discountValue}%`
                                        : `Giảm ${Number(cp.discountValue).toLocaleString('vi-VN')}đ`}
                                    </span>
                                  </div>
                                  <div
                                    style={{
                                      fontSize: '10.5px',
                                      color: isEligible
                                        ? 'var(--text-secondary, #6B7280)'
                                        : '#EF4444',
                                      marginTop: '2px',
                                      display: 'flex',
                                      alignItems: 'center',
                                      gap: '4px',
                                    }}
                                  >
                                    <span>
                                      {Number(cp.minOrderValue) > 0
                                        ? `Đơn tối thiểu ${Number(cp.minOrderValue).toLocaleString('vi-VN')}đ`
                                        : 'Áp dụng cho mọi giá trị đơn'}
                                    </span>
                                    {!isEligible && (
                                      <span style={{ fontWeight: 600 }}>· Chưa đủ điều kiện</span>
                                    )}
                                  </div>
                                </div>
                                <div>
                                  {isCurrentActive ? (
                                    <span
                                      style={{
                                        fontSize: '10.5px',
                                        fontWeight: 800,
                                        color: '#16A34A',
                                        backgroundColor: '#DCFCE7',
                                        padding: '3px 8px',
                                        borderRadius: '6px',
                                      }}
                                    >
                                      ✓ Đang dùng
                                    </span>
                                  ) : (
                                    <span
                                      style={{
                                        fontSize: '10.5px',
                                        fontWeight: 700,
                                        color: isEligible ? '#0A5BFF' : '#9CA3AF',
                                        backgroundColor: isEligible
                                          ? 'rgba(10, 91, 255, 0.08)'
                                          : '#F3F4F6',
                                        padding: '3px 8px',
                                        borderRadius: '6px',
                                      }}
                                    >
                                      Áp dụng
                                    </span>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginBottom: '8px',
                    fontSize: '13px',
                  }}
                >
                  <span style={{ color: 'var(--text-secondary)' }}>Tạm tính:</span>
                  <span style={{ fontWeight: 600 }}>{formatPrice(rawTotal)}</span>
                </div>
                {discountAmount > 0 && (
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      marginBottom: '8px',
                      fontSize: '13px',
                    }}
                  >
                    <span style={{ color: '#16A34A', fontWeight: 600 }}>
                      Giảm giá ({appliedCoupon?.code}):
                    </span>
                    <span style={{ fontWeight: 700, color: '#16A34A' }}>
                      -{formatPrice(discountAmount)}
                    </span>
                  </div>
                )}
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginBottom: '14px',
                    fontSize: '13px',
                  }}
                >
                  <span style={{ color: 'var(--text-secondary)' }}>Phí vận chuyển:</span>
                  <span
                    style={{
                      fontWeight: 600,
                      color: shippingFee === 0 ? '#16A34A' : 'var(--text-primary)',
                    }}
                  >
                    {shippingFee === 0 ? 'Miễn phí' : formatPrice(shippingFee)}
                  </span>
                </div>

                <div
                  style={{
                    borderTop: '1.5px dashed var(--border)',
                    paddingTop: '14px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'baseline',
                    marginBottom: '20px',
                  }}
                >
                  <span style={{ fontSize: '15px', fontWeight: 800 }}>Tổng tiền:</span>
                  <span
                    style={{ fontSize: '22px', fontWeight: 900, color: 'var(--primary, #0A5BFF)' }}
                  >
                    {formatPrice(finalTotal)}
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting || items.length === 0}
                  className="auth-btn-primary"
                  style={{
                    width: '100%',
                    height: '52px',
                    fontSize: '16px',
                    opacity: isSubmitting || items.length === 0 ? 0.7 : 1,
                  }}
                >
                  {isSubmitting ? 'Đang xử lý đơn hàng...' : 'Xác nhận Đặt hàng ngay'}
                </button>

                <p
                  style={{
                    fontSize: '11px',
                    color: 'var(--text-secondary)',
                    textAlign: 'center',
                    marginTop: '12px',
                  }}
                >
                  Bằng cách nhấn Đặt hàng, bạn đồng ý với Điều khoản dịch vụ và Chính sách bảo hành
                  của Nexora.
                </p>
              </div>
            </div>
          </form>
        </section>
      </main>

      <StorefrontFooter />
    </div>
  );
};
