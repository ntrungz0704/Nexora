# Nexora — Nền tảng Thương mại Điện tử và Quản lý Cửa hàng Công nghệ

> **Trạng thái:** `Hoàn thành Nền tảng (Foundation Hardened)` | **Kiến trúc:** `Modular Monolith (npm Monorepo)` | **Mô hình nghiệp vụ:** `Cửa hàng đơn lẻ (Single-Vendor Store)` _(KHÔNG phải sàn thương mại điện tử đa gian hàng / Marketplace)_ | **Slogan:** `Smart Tech. Better Life.`

Nexora là nền tảng thương mại điện tử và quản lý cửa hàng công nghệ chuyên kinh doanh máy tính để bàn (PC), laptop, linh kiện phần cứng, phụ kiện và thiết bị ngoại vi. Hệ thống tích hợp trực tiếp phân hệ quản lý vận hành nội bộ và công cụ phân tích hiệu quả tài chính **SellerMargin**.

---

## 1. Công nghệ Chính thức (Locked Tech Stack)

- **Giao diện người dùng (`apps/web`):** React 19, TypeScript, Vite, Tailwind CSS v4, React Router, TanStack Query, React Hook Form, Zod, Axios.
- **Dịch vụ máy chủ (`apps/api`):** Node.js 22 LTS, TypeScript, Express.js, Prisma Client, Zod, Helmet, CORS, Swagger/OpenAPI (`/api/docs`).
- **Cơ sở dữ liệu (`prisma/`):** MySQL 8.4 LTS (`utf8mb4`), Prisma ORM, Prisma Migrate, seeders dữ liệu mẫu an toàn bằng TypeScript.
- **Chất lượng mã nguồn & DevOps:** npm Workspaces, ESLint, Prettier, Vitest, Supertest, Playwright, Docker, Docker Compose, GitHub Actions.

---

## 2. Mô hình Nghiệp vụ & 3 Vai trò Người dùng (User Roles)

Nexora phục vụ **duy nhất MỘT cửa hàng bán lẻ công nghệ**. Hệ thống nghiêm cấm mọi hình thức mở rộng thành sàn thương mại điện tử (Marketplace), không cho phép đăng ký người bán ngoài (External Seller), không có chiết khấu hoa hồng gian hàng, không chia tách đơn hàng đa người bán.

Hệ thống có chính xác 3 vai trò tài khoản:

1. **ADMIN (Quản trị viên cấp cao):** Quản lý toàn quyền tài khoản, cấu hình hệ thống, phân quyền vai trò (RBAC), xem báo cáo tài chính tổng thể và nhật ký kiểm toán (Audit Logs).
2. **STAFF (Nhân viên nội bộ cửa hàng):** Nhân viên thuộc biên chế cửa hàng, trực tiếp vận hành danh mục sản phẩm (Catalog), kho hàng (Inventory), đơn hàng (Orders), nhà cung cấp (Suppliers), nhập hàng (Purchasing), bảo hành đổi trả (Returns & Warranty) và theo dõi chỉ số lợi nhuận **SellerMargin**.
3. **CUSTOMER (Khách hàng):** Người mua hàng trực tuyến, thực hiện tìm kiếm, xem chi tiết, giỏ hàng, đặt hàng (Checkout), thanh toán trực tuyến (VNPay), theo dõi đơn hàng, đánh giá sản phẩm và yêu cầu bảo hành.
4. _Ghi chú:_ `GUEST` là khách vãng lai chưa đăng nhập, chỉ có quyền xem danh mục công khai. Phân hệ **SellerMargin** là tên gọi của mô hình phân tích biên lợi nhuận của cửa hàng, không phải là vai trò tài khoản người dùng.

---

## 3. Cấu trúc Thư mục Dự án (Monorepo)

```text
Nexora/
├── AGENTS.md / GEMINI.md        # Quy tắc bắt buộc dành cho AI coding agents
├── .github/                     # Mẫu PR, Issue template, CODEOWNERS, CI workflow
├── apps/
│   ├── web/                     # Frontend (FE) — Ứng dụng SPA React + Vite + Tailwind CSS
│   │   ├── public/              # Tài nguyên tĩnh (favicon, hình ảnh, assets)
│   │   └── src/
│   │       ├── app/             # Khởi tạo ứng dụng & providers
│   │       ├── components/      # Các UI component dùng chung
│   │       ├── features/        # Các phân hệ nghiệp vụ giao diện
│   │       │   ├── admin/       # Giao diện quản trị Backoffice (Admin/Staff)
│   │       │   ├── ai/          # Trợ lý AI tư vấn cấu hình & sản phẩm
│   │       │   ├── auth/        # Đăng nhập, đăng ký, quên mật khẩu
│   │       │   ├── cart/        # Giỏ hàng
│   │       │   ├── catalog/     # Danh mục, tìm kiếm & chi tiết sản phẩm
│   │       │   ├── checkout/    # Đặt hàng & thanh toán trực tuyến (VNPay)
│   │       │   ├── compare/     # So sánh thông số sản phẩm
│   │       │   ├── errors/      # Trang lỗi (404, 403, 500)
│   │       │   ├── info/        # Giới thiệu & thông tin cửa hàng
│   │       │   ├── news/        # Tin tức & bài viết công nghệ
│   │       │   ├── orderTracking/ # Tra cứu & theo dõi trạng thái đơn hàng
│   │       │   ├── pcBuilder/   # Công cụ tự xây dựng cấu hình PC (Build PC)
│   │       │   ├── policy/      # Chính sách bảo hành, đổi trả, giao hàng
│   │       │   ├── profile/     # Hồ sơ cá nhân, sổ địa chỉ, lịch sử đơn hàng
│   │       │   ├── storefront/  # Trang chủ, banner, flash sale, sản phẩm nổi bật
│   │       │   ├── stores/      # Hệ thống cửa hàng / showroom
│   │       │   ├── system/      # Cấu hình & trạng thái hệ thống
│   │       │   ├── tradeIn/     # Thu cũ đổi mới thiết bị
│   │       │   └── wishlist/    # Danh sách sản phẩm yêu thích
│   │       ├── hooks/           # Custom React hooks
│   │       ├── layouts/         # Bố cục Storefront & Admin
│   │       ├── lib/             # Tiện ích, cấu hình Axios & TanStack Query
│   │       ├── routes/          # Định tuyến & bảo vệ route theo vai trò
│   │       ├── services/        # Tầng gọi REST API tới Backend
│   │       └── types/           # Kiểu dữ liệu TypeScript phía FE
│   └── api/                     # Backend (BE) — Dịch vụ REST API Express + TypeScript + Prisma
│       └── src/
│           ├── common/          # Tiện ích, hằng số, xử lý lỗi chuẩn hóa
│           ├── config/          # Cấu hình môi trường (Zod env), Swagger/OpenAPI
│           ├── middleware/      # Xác thực JWT, phân quyền RBAC, rate-limit, validate
│           ├── routes/          # Đăng ký router trung tâm (`/api/v1/*`)
│           └── modules/         # Các phân hệ nghiệp vụ Backend (Modular Monolith)
│               ├── admin/       # Quản trị Backoffice, tồn kho, nhân sự, SellerMargin
│               ├── ai/          # API AI tư vấn sản phẩm & cấu hình
│               ├── auth/        # Đăng nhập, đăng ký, refresh token, RBAC
│               ├── cart/        # Quản lý giỏ hàng
│               ├── catalog/     # Sản phẩm, danh mục, thương hiệu, đánh giá
│               ├── email/       # Gửi email xác nhận & thông báo đơn hàng
│               ├── marketing/   # Banner, flash sale, mã giảm giá, tin tức
│               ├── order/       # Tạo đơn, theo dõi, hủy đơn, đổi trả
│               ├── payment/     # Tích hợp thanh toán trực tuyến & VNPay webhook
│               ├── profile/     # Quản lý hồ sơ người dùng & địa chỉ
│               ├── system/      # Health check, cấu hình hệ thống
│               └── wishlist/    # Danh sách yêu thích
├── packages/
│   ├── config/                  # @nexora/config — Hằng số cấu hình không bảo mật dùng chung
│   └── shared/                  # @nexora/shared — Hợp đồng dữ liệu DTO Zod và định dạng API chung
├── prisma/                      # Cơ sở dữ liệu MySQL 8.4 (schema, migrations, seeders)
├── docker/                      # Dockerfile tối ưu đa tầng cho API và Web
├── docker-compose.yml           # Môi trường container hoàn chỉnh (MySQL 8.4 + API + Web)
├── docs/                        # Tài liệu quản trị, chuẩn kỹ thuật, kiến trúc, database, ảnh chụp
├── scripts/                     # Kịch bản tiện ích kiểm tra & tự động hóa
└── tests/                       # Cấu hình và kịch bản kiểm thử tự động Playwright E2E
```

### Các nhóm chức năng chính của Frontend (`apps/web`)

1. **Trang chủ & Khám phá sản phẩm** (`storefront`, `catalog`, `compare`, `wishlist`) — Hiển thị banner, flash sale, tìm kiếm, lọc theo danh mục/thương hiệu, xem chi tiết & so sánh cấu hình.
2. **Giỏ hàng, Đặt hàng & Theo dõi đơn** (`cart`, `checkout`, `orderTracking`) — Quản lý giỏ hàng, áp dụng mã giảm giá, thanh toán trực tuyến (VNPay) và tra cứu tiến độ đơn hàng.
3. **Công cụ chuyên biệt công nghệ** (`pcBuilder`, `ai`, `tradeIn`) — Tự xây dựng cấu hình PC tương thích (Build PC), trợ lý AI tư vấn cấu hình và chương trình thu cũ đổi mới.
4. **Tài khoản & Xác thực người dùng** (`auth`, `profile`) — Đăng nhập, đăng ký, quản lý thông tin cá nhân, sổ địa chỉ và lịch sử mua hàng.
5. **Nội dung & Hỗ trợ khách hàng** (`news`, `policy`, `stores`, `info`) — Tin tức công nghệ, chính sách bảo hành/đổi trả và thông tin showroom.
6. **Giao diện Quản trị Backoffice** (`admin`) — Bảng điều khiển cho Admin & Staff quản lý sản phẩm, đơn hàng, tồn kho, khách hàng và báo cáo lợi nhuận.

### Các nhóm chức năng chính của Backend (`apps/api`)

1. **Xác thực, Phân quyền & Bảo mật** (`auth`, `profile`, `middleware`)
2. **Quản lý Danh mục, Sản phẩm & Đánh giá** (`catalog`, `wishlist`)
3. **Thương mại, Giỏ hàng, Đơn hàng & Đổi trả** (`cart`, `order`, `payment`)
4. **Khuyến mãi & Nội dung** (`marketing`, `email`)
5. **Hệ thống AI tư vấn** (`ai`)
6. **Vận hành cửa hàng Backoffice & Tài liệu API** (`admin`, `system`, `swagger`)

---

## 3.1. Giao diện Trực quan (Screenshots)

|               Trang chủ (Storefront Home)                |               Danh sách & Tìm kiếm Sản phẩm (Catalog)                |
| :------------------------------------------------------: | :------------------------------------------------------------------: |
| ![Trang chủ Nexora](docs/assets/screenshots/01-home.png) | ![Danh sách sản phẩm Nexora](docs/assets/screenshots/02-catalog.png) |

|                     Chi tiết Sản phẩm (Product Detail)                     |               Xây dựng cấu hình PC (PC Builder)               |
| :------------------------------------------------------------------------: | :-----------------------------------------------------------: |
| ![Chi tiết sản phẩm Nexora](docs/assets/screenshots/03-product-detail.png) | ![Build PC Nexora](docs/assets/screenshots/04-pc-builder.png) |

|                Giỏ hàng (Shopping Cart)                 |                Đăng nhập hệ thống (Login)                 |
| :-----------------------------------------------------: | :-------------------------------------------------------: |
| ![Giỏ hàng Nexora](docs/assets/screenshots/05-cart.png) | ![Đăng nhập Nexora](docs/assets/screenshots/06-login.png) |

---

## 4. Danh sách Thành viên, Phân công Chi tiết & Nhánh Git

Dự án có 6 nhánh Git chính thức (`main` và 5 nhánh thành viên):

| STT | Thành viên                  | MSSV    | Vai trò (Chuyên môn)                  | Nhánh Git       | Phạm vi phụ trách chính                                                                                                                                                                                        |
| :-- | :-------------------------- | :------ | :------------------------------------ | :-------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | **Nguyễn Phạm Thành Trung** | PS47261 | DEV FE + BE _(Technical Lead)_        | `main`, `trung` | Kiến trúc Modular Monolith & npm Workspaces; Database/Prisma & migrations; Auth/JWT/RBAC & bảo mật; Checkout, VNPay & webhook; tích hợp FE–BE, review PR, Docker & CI/CD.                                      |
| 2   | **Nguyễn Minh Hiếu**        | PS47378 | DEV BE _(Backend Developer)_          | `hieu`          | Catalog API (sản phẩm, danh mục, thương hiệu); Cart API (khách & tài khoản); Inventory API; Profile API; Marketing API (coupon, flash sale, banner, tin tức); AI API; Review & Return API.                     |
| 3   | **Trần Ngọc Xuân Đình**     | PS47346 | DEV FE _(Frontend Developer)_         | `dinh`          | Storefront (Homepage, Header, Footer, Banner); Catalog & bộ lọc; Product Detail; Cart, Checkout & Order Tracking UI; PC Builder & AI Assistant UI; Admin Dashboard; Responsive & tối ưu hiệu năng.             |
| 4   | **Bàn Tiến Kim**            | PS47376 | TESTER _(Quality Assurance Engineer)_ | `kim`           | Phân tích yêu cầu & thiết kế Test Case; kiểm thử API & Database; kiểm thử hành trình mua hàng, bảo mật & phân quyền; Automation Testing (Playwright, Vitest); kiểm thử đa thiết bị, quản lý Bug & Test Report. |
| 5   | **Lê Bùi Hồng Phúc**        | PS47318 | FIGMA / UI/UX _(UI/UX Designer)_      | `phuc`          | Nghiên cứu thị trường & đối thủ; Sitemap & User Flow; Wireframe & Prototype; UI trang bán hàng & quản trị; Design System & Component Library; Responsive Design & bàn giao Figma.                              |

### Lộ trình Phát triển & Nâng cấp Ưu tiên (Master Upgrade Roadmap)

| Ưu tiên | Hạng mục nâng cấp                              | Chi tiết kỹ thuật & Giá trị mang lại                                                                                                                  | Nhánh phụ trách         |
| :-----: | :--------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------- | :---------------------- |
| **P0**  | Hoàn thiện bảo mật RBAC, IDOR & `audit_logs`   | Nối API thực `store_settings`, ghi `audit_logs` tự động, ẩn menu theo quyền `STAFF / ADMIN`.                                                          | `trung`, `hieu`, `dinh` |
| **P0**  | Hoàn thiện luồng Checkout & Thanh toán         | Tự điền **Sổ địa chỉ mặc định**, redirect **VNPay Sandbox / VietQR**, webhook callback & áp giá **Flash Sale** vào `OrderService`.                    | `trung`, `dinh`         |
| **P0**  | Nối API thực cho các trang đang tĩnh           | Hoàn thiện `Profile / Address CRUD`, `Review System`, `ForgotPasswordPage`, `OrderTrackingPage`, `ComparePage` (`/ai/compare`) & `/admin/returns`.    | `hieu`, `dinh`          |
| **P1**  | Quản lý Nhập hàng & Hóa đơn nhập               | Xây dựng `suppliers`, `purchase_invoices` (PO/GRN), tính giá vốn bình quân gia quyền (**MWAC**) & cộng tồn kho tự động.                               | `hieu`, `dinh`          |
| **P1**  | Chi phí vận hành & Báo cáo Lợi nhuận ròng      | Quản lý `operating_expenses` + phân hệ **SellerMargin** (doanh thu, COGS, chi phí, lợi nhuận ròng theo ngày/tháng).                                   | `hieu`, `dinh`, `trung` |
| **P1**  | Phân quyền chi tiết cho `STAFF` theo nghiệp vụ | Tách quyền Nhân viên Kho / Bán hàng / Marketing gắn với `audit_logs` mọi thao tác nhạy cảm.                                                           | `trung`, `hieu`, `dinh` |
| **P1**  | PC Builder nâng cao & AI tự build cấu hình     | Xuất **báo giá PDF**, tạo link chia sẻ cấu hình, cảnh báo **Bottleneck** và AI chọn linh kiện có sẵn trong MySQL đẩy thẳng vào PC Builder.            | `dinh`, `hieu`, `trung` |
| **P1**  | Mở rộng E2E Testing (Playwright) & Regression  | Tự động hóa kiểm thử Checkout (VNPay/COD), Guest Cart Merge, đổi trả RMA 7 ngày, `Verified Purchase` và phân quyền 403 giữa các role.                 | `kim`                   |
| **P2**  | Tối ưu hiệu năng & Chuẩn hóa UI/UX             | Code-splitting trang Admin (lazy load), chuyển ảnh sang **WebP**, đồng bộ **Tailwind CSS 4** và Design System với **Figma**.                          | `dinh`, `phuc`          |
| **P2**  | Vận hành cửa hàng (In ấn & Cảnh báo kho)       | In 1-click **Hóa đơn VAT / Phiếu giao hàng** có mã QR; cảnh báo tồn kho thấp (`Low Stock`) và hàng tồn lâu (`Dead Stock`).                            | `dinh`, `hieu`          |
| **P2**  | Tăng chuyển đổi & AI Tóm tắt Review            | **Hỏi đáp (Q&A)** công khai dưới sản phẩm, **Back-in-Stock Alert** & theo dõi giá, **Combo mua kèm** (Bundle) và **AI tóm tắt ưu/nhược điểm Review**. | `hieu`, `dinh`          |
| **P3**  | Tra cứu bảo hành & Quản lý Serial / IMEI       | Gắn mã **Serial / IMEI** khi xuất đơn; khách tra cứu bảo hành điện tử theo Serial / SĐT / Mã đơn và tạo phiếu bảo hành online.                        | `trung`, `hieu`, `dinh` |

### Quy tắc Phối hợp & Điều kiện Nghiệm thu

- **Phối hợp liên vai trò:** `FIGMA` thiết kế & bàn giao theo từng luồng trước khi `DEV FE` triển khai; `DEV BE` phụ trách API, database và business logic; `DEV FE + BE` phụ trách kiến trúc, tích hợp và review PR; `TESTER` tham gia ngay từ đầu sprint.
- **4 điều kiện nghiệm thu bắt buộc cho mỗi tính năng:**
  1. Có thiết kế Figma hoặc đặc tả UI rõ ràng.
  2. API hoạt động đúng hợp đồng dữ liệu (`@nexora/shared`).
  3. Dữ liệu lưu trữ chính xác trong Database MySQL.
  4. Test Case kiểm thử đạt trạng thái `PASS`.

### Đánh giá Hiện trạng Hệ thống (System Assessment — 21/12/2026)

| Hạng mục                                  | Mức độ hoàn thiện | Nhận xét thực tế từ mã nguồn                                                                                                                                                                                                                                       |
| :---------------------------------------- | :---------------: | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Kiến trúc & Nền tảng Monorepo**         |      **95%**      | Modular Monolith (`apps/web`, `apps/api`, `packages/shared`, `packages/config`), MySQL 8.4 + Prisma, Docker Compose, Swagger/OpenAPI và GitHub Actions CI đã vận hành ổn định (`typecheck` PASS 0 lỗi).                                                            |
| **Catalog, Tìm kiếm & Dữ liệu sản phẩm**  |      **90%**      | Đã nạp đầy đủ **602 sản phẩm thật**, danh mục, thương hiệu, bộ lọc, trang chi tiết sản phẩm, wishlist và hệ thống đánh giá `Verified Purchase`.                                                                                                                    |
| **Giỏ hàng, Đặt hàng & Đổi trả (RMA)**    |      **80%**      | Đã hoàn thiện gộp giỏ hàng khách (`cart/merge`), trừ tồn kho nguyên tử chống âm kho, COD checkout và luồng đổi trả 7 ngày (`/admin/returns`). **Cần bổ sung:** nối hoàn chỉnh VNPay phía FE và áp giá Flash Sale vào `OrderService`.                               |
| **Công cụ Chuyên biệt (PC Builder & AI)** |      **85%**      | PC Builder hỗ trợ 12 khe linh kiện + 9 luật kiểm tra tương thích & ước tính công suất nguồn; AI Chatbot, AI Survey 5 bước và Product Q&A đã hoạt động. **Cần bổ sung:** nối `ComparePage` gọi `/ai/compare`.                                                       |
| **Backoffice (Admin/Staff) & Tài chính**  |      **70%**      | Đã có quản trị sản phẩm, danh mục, thương hiệu, đơn hàng, đổi trả, đánh giá, mã giảm giá, flash sale, bài viết, người dùng. **Cần bổ sung:** phân hệ nhập hàng (PO/GRN), giá vốn bình quân (MWAC), báo cáo lợi nhuận **SellerMargin** và ghi `audit_logs` tự động. |
| **UI/UX, Responsive & Kiểm thử tự động**  |      **75%**      | Đã chuẩn hóa căn lề Header/Container `1440px` và có bộ test Vitest + Playwright cơ bản. **Cần bổ sung:** nối API thật cho `ForgotPasswordPage` & `OrderTrackingPage`, tối ưu tải ảnh/code-splitting và mở rộng E2E test cho mọi vai trò.                           |

---

## 5. Hướng dẫn Cài đặt & Khởi chạy (Quickstart)

### Điều kiện tiên quyết

- **Node.js** phiên bản `>= 20` (khuyến nghị `v22.23.4`) và **npm** `>= 10` (`10.9.9`).
- **Docker Desktop** (đang chạy engine Linux để phục vụ container MySQL 8.4).

### Các bước khởi chạy môi trường phát triển (Local Development)

```bash
# 1. Tạo file cấu hình môi trường từ mẫu
cp .env.example .env

# 2. Cài đặt toàn bộ thư viện trong monorepo
npm install

# 3. Khởi động container MySQL 8.4
docker compose up -d mysql

# 4. Sinh Prisma Client, áp dụng migrations và nạp dữ liệu mẫu an toàn
npm run db:generate
npm run db:deploy
npm run db:seed

# 5. Khởi chạy đồng thời Backend (port 3000) và Frontend (port 5173)
npm run dev
```

### Các lệnh kiểm tra chất lượng bắt buộc (Quality Gates)

```bash
npm run typecheck     # Kiểm tra kiểu dữ liệu TypeScript toàn bộ packages và apps
npm run lint          # Kiểm tra chuẩn cú pháp mã nguồn bằng ESLint
npm run format:check  # Kiểm tra định dạng mã nguồn bằng Prettier
npm run test          # Chạy kiểm thử đơn vị (Unit Tests) với Vitest
npm run test:integration # Chạy kiểm thử tích hợp thực tế với MySQL 8.4
npm run test:e2e      # Chạy kiểm thử giao diện đầu cuối với Playwright
npm run build         # Biên dịch mã nguồn production cho toàn bộ hệ thống
```

---

## 6. Quy định Bắt buộc về Quy trình Git & Commit Messages

1. **Ngôn ngữ commit:** Toàn bộ thông điệp commit Git bắt buộc phải viết bằng **tiếng Việt không dấu** theo định dạng chuẩn để dễ kiểm tra đóng góp từng thành viên khi chấm ĐATN:
   - **Bắt buộc ghi rõ tiền tố phân hệ (`fe:` / `be:` / `docs:` / `test:` / `fix:` / `style:`):**
     - `fe(auth): them dang nhap bang google oauth tren trang login`
     - `be(auth): them endpoint xac thuc google id token va cap jwt`
     - `fix(order): sua loi tinh tien giam gia don hang`
     - `docs(readme): cap nhat quy tac commit fe be cho nhom`
2. **Quy tắc làm việc trên nhánh:**
   - Mỗi thành viên bắt buộc commit đúng trên nhánh cá nhân của mình (`trung`, `hieu`, `kim`, `dinh`, `phuc`) trước khi merge vào `main`.
   - Mọi thay đổi đưa vào nhánh `main` phải thông qua Pull Request, vượt qua quy trình kiểm thử tự động của GitHub Actions (`Nexora CI`).
   - Tuyệt đối không force push (`git push -f`) lên nhánh `main`.
