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

1. **Phân hệ Khách hàng (`CUSTOMER` — không tách Actor `Khách vãng lai`)**:
   - **Không cần đăng nhập:** Trang chủ (`storefront`), danh mục & tìm kiếm/lọc sản phẩm (`catalog`), chi tiết sản phẩm, so sánh sản phẩm (`compare`), `PC Builder`, AI tư vấn (`ai`), giỏ hàng (`cart`), **đặt hàng trực tiếp bằng cách điền thông tin (không tích điểm, lưu thông tin trên đơn để theo dõi đơn & bảo hành sản phẩm/công ty)**, thanh toán `COD` / `SePay VietQR`, tra cứu đơn hàng (`orderTracking`), tin tức (`news`), cửa hàng & chính sách (`stores`, `policy`).
   - **Khách hàng có tài khoản (thành viên):** Hưởng **ưu đãi riêng (giảm `%` và giảm tiền mặt)** cùng các chức năng chỉ thành viên mới có: gộp giỏ hàng khi đăng nhập, hồ sơ & sổ địa chỉ hành chính Việt Nam (`profile`), lịch sử & hủy đơn, danh sách yêu thích (`wishlist`), đánh giá xác thực (`Verified Purchase`), yêu cầu đổi trả `RMA 7 ngày` và thông báo.
2. **Phân hệ Nhân viên vận hành (`STAFF` — tập trung 1 vai trò duy nhất)**:
   - Thực hiện toàn bộ nghiệp vụ vận hành cửa hàng: quản lý sản phẩm, danh mục, thương hiệu, tồn kho/nhập xuất (`InventoryLog`), xử lý đơn hàng & vận đơn, xử lý đổi trả/bảo hành (`RMA`), kiểm duyệt đánh giá, quản lý khuyến mãi (`coupon`, `flash sale`), `banner`, bài viết tin tức và xem danh sách khách hàng hỗ trợ đơn _(lộ trình mở rộng: NCC, `PO`, `GRN`, `MWAC` và nhập liệu chi phí vận hành/Marketing)_.
3. **Phân hệ Quản trị viên / Chủ cửa hàng (`ADMIN` — chỉ xem tổng quan, dòng tiền & lợi nhuận, bỏ duyệt)**:
   - Tập trung **xem tổng quan, không trực tiếp thao tác vận hành và bỏ bước duyệt** (`WP-RBAC-01` Read-Only trên `/api/v1/admin/*`).
   - Xem Dashboard tổng quan, giám sát **dòng tiền, chi phí Marketing và dòng lợi nhuận ròng (`SellerMargin` — lộ trình)**, xem nhật ký hoạt động (`audit_logs`), xem cấu hình cửa hàng (`store_settings`) và dữ liệu toàn hệ thống.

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
- **Cập nhật theo góp ý GVHD ngày `28/12/2026`:** Bỏ Actor `Khách vãng lai`, chuẩn hóa thành đúng **3 Actor chính** và chi tiết hóa từng chức năng (oval):
  1. **Use Case Khách hàng (`CUSTOMER` — gộp không đăng nhập + có tài khoản)**:
     - _Không cần đăng nhập:_ Xem danh sách/chi tiết SP, Tìm kiếm, Lọc & sắp xếp, So sánh SP, Xây dựng cấu hình PC (`PC Builder`), Hỏi đáp AI Chatbot / Khảo sát 5 bước / Hỏi đáp SP, Xem tin tức & chính sách, Quản lý giỏ hàng, **Đặt hàng không cần đăng nhập (điền thông tin, không tích điểm)**, Thanh toán (`COD` / `SePay VietQR` / `VNPay`), **Tra cứu đơn hàng & bảo hành SP/công ty theo thông tin đã lưu**.
     - _Chỉ khách có tài khoản:_ Đăng ký / Đăng nhập / Email OTP / Đăng xuất, Khôi phục mật khẩu, **Áp dụng ưu đãi riêng (giảm `%` / tiền mặt)**, Quản lý hồ sơ & sổ địa chỉ, Xem lịch sử & hủy đơn, Quản lý `Wishlist`, Đánh giá `Verified Purchase`, Gửi & theo dõi đổi trả (`RMA 7 ngày`), Xem thông báo.
  2. **Use Case Nhân viên (`STAFF` — tập trung 1 vai trò vận hành)**:
     - Quản lý sản phẩm, danh mục, thương hiệu (ưu tiên ẩn/hiện `soft delete`); Quản lý kho & nhật ký nhập xuất; Xử lý đơn hàng & vận đơn; Xử lý đổi trả & bảo hành (`RMA`); Kiểm duyệt đánh giá; Quản lý mã giảm giá (`%` / tiền mặt), Flash Sale, Banner, Bài viết tin tức; Xem khách hàng hỗ trợ đơn _(lộ trình: NCC, `PO`, `GRN`, `MWAC` và nhập liệu chi phí vận hành/Marketing)_.
  3. **Use Case Quản trị viên / Chủ cửa hàng (`ADMIN` — chỉ xem tổng quan, dòng tiền & lợi nhuận, bỏ duyệt)**:
     - Xem Dashboard tổng quan; **Theo dõi dòng tiền & lợi nhuận ròng (`SellerMargin`)**; **Theo dõi hiệu quả chi phí Marketing**; Xem nhật ký hoạt động (`audit_logs`); Xem cấu hình cửa hàng (`store_settings`); Xem dữ liệu toàn bộ phân hệ vận hành ở chế độ **chỉ xem (`Read-Only`)**; Xuất báo cáo tổng quan/tài chính _(lộ trình)_. **Không bao gồm các use case duyệt hoặc thao tác thêm/sửa/xóa nghiệp vụ.**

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
