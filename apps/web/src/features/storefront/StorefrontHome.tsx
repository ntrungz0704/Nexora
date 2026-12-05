import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { StorefrontHeader } from './StorefrontHeader';
import { CategorySidebar } from './CategorySidebar';
import { HeroCarousel } from './HeroCarousel';
import { PromoCards } from './PromoCards';
import { ServicePolicyBar } from './ServicePolicyBar';
import { FlashSaleSection } from './FlashSaleSection';
import { ProductCatalogSection } from './ProductCatalogSection';
import { PromoPopup } from './PromoPopup';
import { StorefrontFooter } from './StorefrontFooter';
import { storefrontService } from '../../services/storefrontService';
import { cartService } from '../../services/cartService';
import { authService } from '../../services/authService';
import { wishlistService } from '../../services/wishlistService';
import type { AuthUser, ProductDto } from '@nexora/shared';

export const StorefrontHome: React.FC = () => {
  const queryClient = useQueryClient();
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(() =>
    authService.getCurrentUser(),
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // 1. Fetch Categories
  const {
    data: categories = [],
    isLoading: isCategoriesLoading,
    isError: isCategoriesError,
    error: categoriesError,
    refetch: refetchCategories,
  } = useQuery({
    queryKey: ['categories'],
    queryFn: () => storefrontService.getCategories(),
  });

  // 2. Fetch Products
  const { data: productsData } = useQuery({
    queryKey: ['products'],
    queryFn: () => storefrontService.getProducts({ limit: 1000 }),
  });
  const products = productsData?.products || [];

  // 3. Fetch Active Flash Sale Campaign (synced from Admin /admin/flash-sales)
  const { data: activeFlashSale } = useQuery({
    queryKey: ['active-flash-sale'],
    queryFn: () => storefrontService.getActiveFlashSale(),
  });

  const flashSaleProducts: ProductDto[] = activeFlashSale?.items?.map((item) => item.product) || [];

  // 3b. Fetch Active Brands, Published Posts & Customer Reviews from DB
  const { data: brands = [] } = useQuery({
    queryKey: ['brands'],
    queryFn: () => storefrontService.getBrands(),
  });

  const { data: posts = [] } = useQuery({
    queryKey: ['posts', 'home'],
    queryFn: () => storefrontService.getPosts(4),
  });

  const { data: reviews = [] } = useQuery({
    queryKey: ['reviews', 'home'],
    queryFn: () => storefrontService.getPublicReviews(4),
  });

  // 4. Fetch Cart
  const { data: cart } = useQuery({
    queryKey: ['cart'],
    queryFn: () => cartService.getCart(),
  });

  // 5. Fetch Wishlist Count for Authenticated User (Strict 0 when guest)
  const { data: wishlistCount = 0 } = useQuery({
    queryKey: ['wishlist-count'],
    queryFn: () => wishlistService.getWishlistCount(),
    enabled: !!currentUser,
  });

  // Add to Cart Mutation
  const addToCartMutation = useMutation({
    mutationFn: (product: ProductDto) => cartService.addItem(product.id, 1),
    onSuccess: (_, product) => {
      queryClient.invalidateQueries({ queryKey: ['cart'] });
      showToast(`Đã thêm "${product.name}" vào giỏ hàng thành công!`);
    },
    onError: (err: unknown) => {
      const errorResponse = err as { response?: { data?: { error?: { message?: string } } } };
      showToast(errorResponse.response?.data?.error?.message || 'Không thể thêm sản phẩm vào giỏ.');
    },
  });

  const handleLogout = () => {
    authService.logout();
    setCurrentUser(null);
    queryClient.invalidateQueries({ queryKey: ['cart'] });
    queryClient.invalidateQueries({ queryKey: ['wishlist-count'] });
    showToast('Đã đăng xuất tài khoản.');
  };

  return (
    <div className="home-page-wrapper">
      {/* Toast Notification */}
      {toastMessage && (
        <div
          style={{
            position: 'fixed',
            bottom: '24px',
            right: '24px',
            zIndex: 9999,
            backgroundColor: '#0A5BFF',
            color: '#FFFFFF',
            padding: '12px 20px',
            borderRadius: '12px',
            boxShadow: '0 8px 30px rgba(10, 91, 255, 0.3)',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            fontWeight: 700,
            fontSize: '13px',
          }}
        >
          <i
            className="fa-solid fa-circle-check"
            style={{ color: '#00C8FF', fontSize: '16px' }}
          ></i>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Main Storefront Header: Pure Navigation to Dedicated Pages */}
      <StorefrontHeader
        categories={categories}
        categoriesLoading={isCategoriesLoading}
        categoriesError={isCategoriesError}
        categoriesErrorMessage={
          categoriesError instanceof Error ? categoriesError.message : undefined
        }
        onRetryCategories={() => void refetchCategories()}
        cartCount={cart?.totalItems || 0}
        wishlistCount={currentUser ? wishlistCount : 0}
        currentUser={currentUser}
        onLogout={handleLogout}
      />

      {/* Main Content Area */}
      <main>
        {/* 4. HERO SECTION */}
        <section className="container hero-section">
          {/* Left: Vertical Category Menu */}
          <div className="hero-section__left" id="heroCategorySlot">
            <CategorySidebar
              isStatic={true}
              categories={categories}
              isLoading={isCategoriesLoading}
              isError={isCategoriesError}
              errorMessage={categoriesError instanceof Error ? categoriesError.message : undefined}
              onRetry={() => void refetchCategories()}
            />
          </div>

          {/* Center: Large Hero Banner Carousel */}
          <HeroCarousel />

          {/* Right: 3 Promotion Cards */}
          <PromoCards />
        </section>

        {/* 5. SERVICE FEATURES */}
        <ServicePolicyBar />

        {/* 6. FLASH SALE (Live DB sync with Admin /admin/flash-sales) */}
        {activeFlashSale && flashSaleProducts.length > 0 && (
          <FlashSaleSection
            campaignName={activeFlashSale.name}
            endTime={activeFlashSale.endTime}
            products={flashSaleProducts}
            onAddToCart={(p) => addToCartMutation.mutate(p)}
          />
        )}

        {/* 7. MAIN PRODUCTS CATALOG */}
        <ProductCatalogSection
          products={products}
          categories={categories}
          brands={brands}
          posts={posts}
          reviews={reviews}
          onAddToCart={(p) => addToCartMutation.mutate(p)}
        />
      </main>

      {/* 15. FOOTER */}
      <StorefrontFooter />

      {/* Shopee-style Promotional Opening Popup */}
      <PromoPopup />
    </div>
  );
};
