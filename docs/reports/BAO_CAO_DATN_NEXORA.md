# BÁO CÁO DỰ ÁN TỐT NGHIỆP — FPT POLYTECHNIC HỒ CHÍ MINH

**Đề Tài:** Website thương mại điện tử công nghệ Nexora  
_(Website the Nexora Technology E-Commerce Platform)_  
**Ngành:** Lập Trình Web  
**GVHD:** Nguyễn Thị Thanh Xuân  
**Nhóm:** Nexora

---

## DANH SÁCH THÀNH VIÊN

| STT | MSSV      | Họ và Tên               | Email                            | Vai Trò / Nhánh Git           |
| :-: | :-------- | :---------------------- | :------------------------------- | :---------------------------- |
|  1  | `PS47261` | Nguyễn Phạm Thành Trung | `ntrungz0704@gmail.com`          | Nhóm trưởng (`main`, `trung`) |
|  2  | `PS47378` | Nguyễn Minh Hiếu        | `Minhhieu3901@gmail.com`         | Thành viên (`hieu`)           |
|  3  | `PS47346` | Trần Ngọc Xuân Đình     | `tranngocxuandinh2004@gmail.com` | Thành viên (`dinh`)           |
|  4  | `PS47376` | Bàn Tiến Kim            | `bantienkim204@gmail.com`        | Thành viên (`kim`)            |
|  5  | `PS47318` | Lê Bùi Hồng Phúc        | `lephuc34tanlap@gmail.com`       | Thành viên (`phuc`)           |

---

## MỤC LỤC

- **PHẦN 1:** GIỚI THIỆU DỰ ÁN
- **PHẦN 2:** KHẢO SÁT NHU CẦU & TÍNH NĂNG HỆ THỐNG
- **PHẦN 3:** PHÂN TÍCH HIỆN TRẠNG
- **PHẦN 4:** THIẾT KẾ HỆ THỐNG (USE CASE, ĐẶC TẢ, ERD)
- **PHẦN 5:** THIẾT KẾ GIAO DIỆN & KIẾN TRÚC CÔNG NGHỆ (FIGMA & SITEMAP)
- **PHẦN 6:** KIỂM THỬ PHẦN MỀM
- **PHẦN 7:** TRIỂN KHAI VÀ SỬ DỤNG

---

## PHẦN 1: GIỚI THIỆU DỰ ÁN

### 1.1 Giới thiệu dự án

- **Tên dự án:** Nexora — Website thương mại điện tử công nghệ (`Website the Nexora Technology E-Commerce Platform`).
- **Slogan:** `Smart Tech. Better Life.`
- **Mô hình nghiệp vụ:** Cửa hàng bán lẻ công nghệ đơn lẻ (**Single-Vendor Store**), chuyên kinh doanh máy tính để bàn (PC), laptop, linh kiện phần cứng, phụ kiện và thiết bị ngoại vi.
- **Mục tiêu:** Xây dựng nền tảng mua sắm trực tuyến hiện đại, tích hợp công cụ xây dựng cấu hình PC (`PC Builder`), tư vấn & so sánh thông minh bằng AI, thanh toán trực tuyến, đồng thời hỗ trợ nhân viên/quản trị viên vận hành kho, đơn hàng và theo dõi biên lợi nhuận (**SellerMargin**).

### 1.2 Ban dự án & Phân công

- **GVHD:** Cô Nguyễn Thị Thanh Xuân.
- **Nhóm thực hiện:** 5 thành viên (PS47261, PS47378, PS47346, PS47376, PS47318), làm việc theo quy trình Git branch riêng (`trung`, `hieu`, `dinh`, `kim`, `phuc`) và merge vào `main` qua Pull Request có kiểm thử tự động CI.

---

## PHẦN 2: KHẢO SÁT NHU CẦU & TÍNH NĂNG HỆ THỐNG

### 2.1 Yêu cầu khách hàng & Vấn đề giải quyết

- Khách hàng mua thiết bị công nghệ cần: tìm kiếm nhanh theo thông số kỹ thuật, so sánh sản phẩm, kiểm tra tương thích khi tự lắp ráp PC (`PC Builder`), tư vấn cấu hình theo nhu cầu/ngân sách, thanh toán trực tuyến an toàn và theo dõi đơn hàng/bảo hành minh bạch.
- Cửa hàng cần: quản lý tồn kho chính xác, xử lý đơn hàng theo trạng thái chuẩn, quản lý khuyến mãi/flash sale/voucher, quản lý bài viết/đánh giá và theo dõi biên lợi nhuận thực tế (`SellerMargin`).

### 2.2 Các tính năng chính của Nexora

1. **Phân hệ Khách hàng (`CUSTOMER` / `GUEST`)**:
   - Trang chủ (`storefront`), danh mục & tìm kiếm/lọc sản phẩm (`catalog`), chi tiết & đánh giá sản phẩm.
   - Giỏ hàng (`cart` — hỗ trợ đồng bộ/merge giỏ hàng khi đăng nhập), đặt hàng & thanh toán trực tuyến VNPay (`checkout`, `payment`).
   - Tra cứu đơn hàng (`orderTracking`), xây dựng cấu hình PC (`pcBuilder`), so sánh sản phẩm (`compare`).
   - AI tư vấn & so sánh (`ai`), thu cũ đổi mới (`tradeIn`), danh sách yêu thích (`wishlist`), tin tức (`news`), hệ thống cửa hàng & chính sách (`stores`, `policy`), quản lý hồ sơ & yêu cầu đổi trả (`profile`).
2. **Phân hệ Nhân viên & Quản trị (`STAFF` / `ADMIN`)**:
   - Dashboard thống kê doanh thu & phân tích lợi nhuận **SellerMargin** (`admin`).
   - Quản lý sản phẩm, danh mục, thương hiệu, đơn hàng, khách hàng, mã giảm giá, flash sale, bài viết tin tức, đánh giá, banner (`admin`, `marketing`, `system`).

---

## PHẦN 3: PHÂN TÍCH HIỆN TRẠNG

- Hệ thống được xây dựng mới theo kiến trúc **Modular Monolith (npm Workspaces Monorepo)**, tách biệt rõ ràng:
  - `apps/web`: Ứng dụng SPA React 19 + TypeScript + Vite + Tailwind CSS v4.
  - `apps/api`: REST API Express + TypeScript + Prisma ORM + Zod validation.
  - `packages/shared` & `packages/config`: Hợp đồng DTO Zod và hằng số dùng chung.
  - `prisma/`: Lược đồ MySQL 8.4 (`26` models, `11` enums, `8` migrations).

---

## PHẦN 4: THIẾT KẾ HỆ THỐNG

### 4.1 Mô hình triển khai hệ thống

- Kiến trúc Monorepo đóng gói bằng Docker (`docker/api`, `docker/web`, `docker-compose.yml`) kết nối MySQL 8.4 LTS (`utf8mb4`).

### 4.2 Sơ đồ Use Case

- **Link file Draw.io chính thức:** `https://drive.google.com/file/d/1snWNiOPvgUQF6mEGF9iJCy0BOOjOB1ks/view`
- Gồm 3 sơ đồ chi tiết theo đúng 3 vai trò:
  1. **Use Case Khách Hàng (`CUSTOMER` / `GUEST`)**: Đăng ký/Đăng nhập, Xem & tìm kiếm sản phẩm, So sánh, Xây dựng cấu hình PC, AI tư vấn, Giỏ hàng, Thanh toán, Theo dõi đơn hàng, Đánh giá, Đổi trả.
  2. **Use Case Nhân Viên (`STAFF`)**: Xử lý đơn hàng, Quản lý sản phẩm/danh mục/kho, Hỗ trợ khách hàng, Xử lý đổi trả, Theo dõi SellerMargin.
  3. **Use Case Quản Trị Viên (`ADMIN`)**: Toàn quyền quản lý tài khoản, phân quyền RBAC, cấu hình hệ thống, báo cáo tài chính tổng thể & Audit Logs.

### 4.3 Sơ đồ ERD

- **Link file Draw.io chính thức (tab `ERD1`, `ERD2`):** `https://drive.google.com/file/d/1snWNiOPvgUQF6mEGF9iJCy0BOOjOB1ks/view`
- **Lược đồ thực tế trong `prisma/schema.prisma`**: Gồm **26 bảng (models)** và **11 enums**, quản lý đầy đủ: Người dùng & Phân quyền, Sản phẩm/Danh mục/Thương hiệu/Biến thể, Giỏ hàng, Đơn hàng/Thanh toán/Đổi trả, Khuyến mãi/Flash Sale/Voucher, Tin tức/Đánh giá/Banner, Nhật ký kiểm toán (Audit Logs).

---

## PHẦN 5: THIẾT KẾ GIAO DIỆN & CÔNG NGHỆ

### 5.1 Mô hình công nghệ (Tech Stack)

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, React Router, TanStack Query, React Hook Form, Zod, Axios.
- **Backend:** Node.js 22 LTS, TypeScript, Express, Prisma Client (`6.19.3`), Zod, Helmet, CORS, Swagger/OpenAPI (`/api/docs`).
- **Database:** MySQL 8.4 LTS, Prisma Migrate.
- **Testing & DevOps:** Vitest, Supertest, Playwright E2E, ESLint, Prettier, Docker, GitHub Actions.

### 5.2 Thiết kế giao diện (Figma)

- **Link Figma chính thức:** `https://www.figma.com/design/tRLNLCBUJaFrxwTkdCgkYD/DATN?node-id=1-2&t=1iGMJZoeAcbA4ehq-1`
- **Màn hình User:** Trang chủ, Danh sách sản phẩm, Chi tiết sản phẩm, Đăng nhập, Đăng ký, Giỏ hàng, Xây dựng cấu hình, AI tư vấn, AI so sánh, Khuyến mãi, Tin tức, Chi tiết tin tức.
- **Màn hình Admin:** Admin Dashboard, Sản phẩm, Đơn hàng, Khách hàng, Danh mục sản phẩm, Thương hiệu, Mã giảm giá, Flash sale, Bài viết, Đánh giá, Banner.

---

## PHẦN 6: KIỂM THỬ PHẦN MỀM

- **Kiểm thử tĩnh & Build:** `npm run typecheck`, `npm run lint`, `npm run format:check`, `npx prisma validate`, `npm run build` — **đều PASS**.
- **Kiểm thử tự động:**
  - Unit & Integration tests bằng **Vitest + Supertest** (`41` file test).
  - Kiểm thử giao diện đầu cuối (E2E) bằng **Playwright** (`tests/e2e`).

---

## PHẦN 7: TRIỂN KHAI VÀ SỬ DỤNG

- **Quản lý mã nguồn:** GitHub (`https://github.com/ntrungz0704/Nexora.git`), quy trình nhánh cá nhân + Pull Request + GitHub Actions CI.
- **Khởi chạy local:**
  1. `cp .env.example .env`
  2. `npm install`
  3. `docker compose up -d mysql`
  4. `npm run db:generate && npm run db:deploy && npm run db:seed`
  5. `npm run dev` (Backend port `3000`, Frontend port `5173`).
