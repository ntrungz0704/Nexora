# 09 — NỘI DUNG THAY THẾ ĐỀ XUẤT CHO MỤC 1.2, 2.1 VÀ 2.2 (SẴN SÀNG CHUYỂN SANG WORD)

> **Lưu ý biên tập (`28/12/2026`):** Nội dung dưới đây đã được cập nhật theo **hiện trạng thực tế trên nhánh `main` (`b96598b`)** và **góp ý mới nhất của GVHD Cô Nguyễn Thị Thanh Xuân ngày `28/12/2026`** (gộp `GUEST` vào `Khách hàng`, tập trung 1 role `Nhân viên`, chuyển `Admin` sang chỉ xem tổng quan + dòng tiền/lợi nhuận `SellerMargin` và bỏ duyệt), loại bỏ toàn bộ nội dung dư thừa từ bài mẫu `TTO.SH`.

---

## 1.2 BAN DỰ ÁN

Dự án tốt nghiệp **"Website thương mại điện tử công nghệ Nexora (`Website the Nexora Technology E-Commerce Platform`)"** được thực hiện bởi nhóm sinh viên lớp **WD21201**, chuyên ngành **Lập Trình Web**, Trường **Cao đẳng FPT Polytechnic Hồ Chí Minh**, dưới sự hướng dẫn của giảng viên **Cô Nguyễn Thị Thanh Xuân**.

Về mặt tổ chức kỹ thuật, nhóm áp dụng quy trình quản lý mã nguồn phân nhánh trên GitHub (`https://github.com/ntrungz0704/Nexora`) với 6 nhánh chính thức gồm nhánh tích hợp `main` và 5 nhánh phát triển cá nhân (`trung`, `hieu`, `dinh`, `kim`, `phuc`), kết hợp kiểm thử tự động qua GitHub Actions CI trước khi hợp nhất mã nguồn.

| STT | MSSV      | Họ và Tên               | Vai trò trong nhóm             | Nhánh Git       | Phạm vi đóng góp & Trách nhiệm                                                                                                                                                                     |
| :-: | :-------- | :---------------------- | :----------------------------- | :-------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
|  1  | `PS47261` | Nguyễn Phạm Thành Trung | DEV FE + BE _(Technical Lead)_ | `main`, `trung` | Kiến trúc Modular Monolith & npm Workspaces; Database/Prisma & migrations; Auth/JWT/RBAC & bảo mật; Checkout, SePay VietQR/VNPay & webhook; tích hợp FE–BE, review PR, Docker & CI/CD.             |
|  2  | `PS47378` | Nguyễn Minh Hiếu        | DEV BE _(Backend Developer)_   | `hieu`          | Catalog API, Cart API, Inventory API, Profile/Address/Notification API, Marketing API (coupon, flash sale, banner, tin tức), AI API, Review & Return API, `store_settings` & `audit_logs`.         |
|  3  | `PS47346` | Trần Ngọc Xuân Đình     | DEV FE _(Frontend Developer)_  | `dinh`          | Storefront (Homepage, Header, Footer, Banner); Catalog & bộ lọc; Product Detail; Cart, Checkout & Order Tracking UI; PC Builder & AI Assistant UI; Admin Dashboard; Responsive & tối ưu hiệu năng. |
|  4  | `PS47376` | Bàn Tiến Kim            | TESTER _(QA Engineer)_         | `kim`           | Phân tích yêu cầu & thiết kế Test Case; kiểm thử API & Database; kiểm thử hành trình mua hàng, bảo mật & phân quyền; Automation Testing (Playwright, Vitest); Bug/Regression & Test Report.        |
|  5  | `PS47318` | Lê Bùi Hồng Phúc        | FIGMA / UI-UX _(Designer)_     | `phuc`          | Nghiên cứu thị trường & đối thủ; Sitemap & User Flow; Wireframe & Prototype; UI trang bán hàng & quản trị; Design System & Component Library; Responsive Design & bàn giao Figma.                  |

---

## PHẦN 2: KHẢO SÁT NHU CẦU & TÍNH NĂNG HỆ THỐNG

## 2.1 YÊU CẦU KHÁCH HÀNG

### 2.1.1 Bối cảnh nghiệp vụ và chân dung người dùng mục tiêu

Nexora là nền tảng thương mại điện tử và quản lý vận hành cửa hàng công nghệ theo **mô hình cửa hàng bán lẻ đơn lẻ (Single-Vendor Store)** — phục vụ duy nhất một doanh nghiệp kinh doanh máy tính để bàn (PC), laptop, linh kiện phần cứng (CPU, GPU, Mainboard, RAM, SSD, PSU, Case, Tản nhiệt), màn hình, thiết bị ngoại vi và phụ kiện công nghệ. Hệ thống **không** hoạt động theo mô hình sàn thương mại điện tử đa gian hàng (Marketplace).

Qua quá trình phân tích bài toán bán lẻ phần cứng công nghệ và tổng hợp từ **4 nhóm chân dung khách hàng mục tiêu (User Personas)** trong giai đoạn thiết kế UX/UI _(chân dung thiết kế phục vụ phân tích sản phẩm)_:

- **Nhóm sinh viên kỹ thuật / người mua tối ưu ngân sách** _(đại diện: Nguyễn Minh Anh – 21 tuổi)_: cần chọn đúng thiết bị theo nhu cầu học tập/chơi game trong tầm giá, tránh lãng phí mà không phải xem quá nhiều video đánh giá.
- **Nhóm nhân viên văn phòng bận rộn** _(đại diện: Trần Trung Hiếu – 26 tuổi)_: cần tìm và so sánh nhanh sản phẩm giữa các nguồn thông tin phân tán, ưu tiên bộ lọc thông minh và gợi ý nhanh.
- **Nhóm người dùng phổ thông thiếu kiến thức phần cứng** _(đại diện: Lê Khánh Vy – 20 tuổi)_: gặp khó khăn với các thuật ngữ kỹ thuật chuyên sâu (`DPI`, `Polling Rate`, `Hot Swap`, `Socket`, công suất nguồn...), cần giải thích dễ hiểu và hỏi đáp trực quan.
- **Nhóm người dùng kỹ tính / sợ rủi ro mua nhầm** _(đại diện: Phạm Hoàng Nam – 30 tuổi)_: cần đánh giá khách quan từ người đã mua thật, lý do khuyến nghị minh bạch và chính sách đổi trả rõ ràng.

### 2.1.2 Yêu cầu theo từng nhóm đối tượng sử dụng (3 vai trò chuẩn — cập nhật `28/12/2026`)

#### a) Yêu cầu của Khách hàng (`CUSTOMER` — Không tách riêng Actor `Khách vãng lai`)

Hệ thống thống nhất **1 nhóm tác nhân `Khách hàng`** duy nhất, bao gồm 2 mức trải nghiệm mua sắm:

- **Mua hàng không cần đăng nhập (không tích điểm):**
  1. Khám phá, tìm kiếm, lọc/sắp xếp sản phẩm, xem chi tiết, tin tức, chính sách, dùng `PC Builder`, so sánh sản phẩm và hỏi đáp AI.
  2. Quản lý giỏ hàng phiên khách và **đặt hàng trực tiếp bằng cách điền thông tin liên hệ/giao hàng** (`fill in info`, **không tích điểm**).
  3. **Lưu thông tin người mua trên đơn hàng** để sử dụng cho việc **theo dõi đơn hàng** và **tra cứu bảo hành** (gồm bảo hành của sản phẩm và chính sách bảo hành của công ty — phạm vi bảo hành từng sản phẩm do công ty quyết định).
- **Khách hàng có tài khoản (thành viên):**
  1. Hưởng **ưu đãi riêng dành cho thành viên**: áp dụng **mã giảm giá theo phần trăm (`%`)** và **giảm trực tiếp theo tiền mặt**.
  2. Sử dụng đầy đủ **chức năng chỉ khách hàng có tài khoản mới làm được**: quản lý hồ sơ cá nhân & đổi mật khẩu, sổ địa chỉ giao hàng (chuẩn hành chính Việt Nam), tự động gộp giỏ hàng khi đăng nhập, xem lịch sử & hủy đơn (`PENDING`/`CONFIRMED`), danh sách yêu thích (`Wishlist`), đánh giá xác thực (`Verified Purchase`), gửi/theo dõi yêu cầu đổi trả (`RMA` 7 ngày) và nhận thông báo hệ thống.

#### b) Yêu cầu của Nhân viên vận hành (`STAFF` — Tập trung 1 vai trò duy nhất)

Toàn bộ nghiệp vụ vận hành hằng ngày của cửa hàng được tập trung về **1 vai trò `Nhân viên`**:

1. **Quản lý danh mục và sản phẩm:** Thêm, sửa, ẩn (`soft delete`) sản phẩm, danh mục đa cấp, thương hiệu và thông số kỹ thuật JSON.
2. **Quản lý đơn hàng và tồn kho:** Xác nhận/cập nhật trạng thái xử lý & giao vận, hoàn kho khi hủy, kiểm soát xuất nhập tồn tự động và điều chỉnh tồn kho thủ công có ghi `InventoryLog` (chống âm kho).
3. **Quản lý khuyến mãi và truyền thông:** Tạo, chỉnh sửa, bật/tắt mã giảm giá (`%` và tiền mặt), chương trình Flash Sale, banner quảng cáo và bài viết tin tức công nghệ.
4. **Kiểm duyệt và xử lý hậu mãi (`RMA`):** Duyệt/ẩn/xóa đánh giá sản phẩm, tiếp nhận và xử lý quy trình đổi trả/bảo hành (`PENDING -> APPROVED/REJECTED -> PROCESSING -> COMPLETED`), cập nhật trạng thái hàng có thể tái nhập kho (`isResellable`).
5. **Hỗ trợ khách hàng & lộ trình nhập hàng:** Xem danh sách khách hàng phục vụ chăm sóc đơn (không có quyền thay đổi vai trò/khóa tài khoản). _(Lộ trình mở rộng: quản lý nhà cung cấp, đơn đặt mua `PO`, phiếu nhập kho `GRN`, giá vốn `MWAC` và nhập liệu chi phí vận hành/Marketing.)_

#### c) Yêu cầu của Quản trị viên / Chủ cửa hàng (`ADMIN` — Chỉ xem tổng quan, dòng tiền & lợi nhuận, bỏ duyệt)

Vai trò `Admin` đại diện cho **chủ cửa hàng**, được tách bạch khỏi nghiệp vụ vận hành hằng ngày:

1. **Tập trung xem tổng quan (không trực tiếp thao tác làm nghiệp vụ):** Xem Dashboard tổng quan và toàn bộ dữ liệu sản phẩm, danh mục, thương hiệu, đơn hàng, đổi trả, tồn kho, khách hàng, đánh giá, khuyến mãi, nội dung ở chế độ **chỉ xem (`Read-Only`)**.
2. **Loại bỏ bước phê duyệt:** Không gắn các use case duyệt đơn, duyệt đổi trả, duyệt PO hay chỉnh sửa trực tiếp dữ liệu nghiệp vụ lên `Admin`.
3. **Tập trung quản lý dòng tiền, chi phí Marketing và dòng lợi nhuận (`SellerMargin`):** Theo dõi doanh thu thuần, giá vốn (`COGS`), chi phí Marketing/khuyến mãi so với hiệu quả bán hàng và lợi nhuận ròng theo thời gian; xem nhật ký hoạt động (`audit_logs`) và xuất báo cáo tổng quan/tài chính.

### 2.1.3 Yêu cầu hệ thống (Phi chức năng & Ràng buộc nghiệp vụ)

- **Tính toàn vẹn dữ liệu và tài chính:** Lưu trữ giá tiền bằng kiểu `DECIMAL(18,2)` (không dùng số thực dấu phẩy động), sử dụng transaction nguyên tử (`ACID`) khi trừ tồn kho đặt hàng, hoàn kho khi hủy/đổi trả và gộp giỏ hàng.
- **Bảo mật và phân quyền:** Mã hóa mật khẩu bằng `bcrypt`, xác thực `JWT` / `Email OTP HMAC`, kiểm tra phân quyền `RBAC` chặt chẽ ở tầng Backend (`ADMIN` read-only chặn `POST`/`PUT`/`PATCH`/`DELETE` với HTTP `403 ADMIN_READ_ONLY`), chống truy cập trái phép (`Anti-IDOR`), che mờ dữ liệu cá nhân (`PII masking`) khi tra cứu đơn hàng, giới hạn tần suất (`Rate Limiting`) theo nhóm API.
- **Hiệu năng và khả năng triển khai:** Kiến trúc Modular Monolith tách biệt Frontend SPA (`React + Vite`), Backend REST API (`Express + Prisma`) và CSDL `MySQL 8.4 LTS`, đóng gói đồng bộ bằng `Docker Compose` và kiểm thử tự động qua GitHub Actions `CI`.

---

## 2.2 CÁC TÍNH NĂNG CỦA NEXORA

Dưới đây là danh mục các tính năng của hệ thống Nexora được tổng hợp theo đúng phân hệ thực tế trong mã nguồn, kèm trạng thái triển khai cụ thể:

### A. Xác thực và Quản lý Tài khoản (`Auth & Profile`)

- **Mục tiêu nghiệp vụ:** Đảm bảo người dùng đăng ký, đăng nhập an toàn và tự quản lý thông tin giao nhận.
- **Tác nhân:** `Khách hàng` (có tài khoản), `Nhân viên`, `Admin`.
- **Chức năng chính:**
  - Đăng ký, đăng nhập bằng Email/Mật khẩu hoặc **Email OTP không mật khẩu (`WP-AUTH-03`)** (tự động gộp giỏ hàng phiên khách vào tài khoản khi đăng nhập/đăng ký).
  - Quản lý hồ sơ cá nhân, đổi mật khẩu, sổ địa chỉ giao hàng (chuẩn hóa địa chỉ hành chính Việt Nam — thêm/sửa/xóa/đặt mặc định) và hộp thư thông báo.
  - Đặt lại mật khẩu qua token email giới hạn 15 phút (`POST /auth/reset-password`).
- **Quy tắc nghiệp vụ:** Tài khoản bị khóa (`INACTIVE`) không thể đăng nhập; token đặt lại mật khẩu chỉ dùng một lần; xóa địa chỉ mặc định tự động chuyển mặc định sang địa chỉ mới nhất còn lại.
- **Trạng thái:** **Đã triển khai** (riêng trang giao diện _Quên mật khẩu_ `ForgotPasswordPage` cần rà lại kết nối API gửi email).

### B. Danh mục, Tìm kiếm và Chi tiết Sản phẩm (`Catalog & Search`)

- **Mục tiêu nghiệp vụ:** Giúp khách hàng nhanh chóng tìm đúng thiết bị phần cứng theo nhu cầu và nắm rõ thông số kỹ thuật.
- **Tác nhân:** `Khách hàng` (không cần đăng nhập).
- **Chức năng chính:** Trang chủ Storefront (banner, danh mục nổi bật, Flash Sale, sản phẩm nổi bật, tin tức), trang tìm kiếm/lọc đa tiêu chí (danh mục ảo, thương hiệu, giá, tồn kho, khuyến mãi, sắp xếp, phân trang 24 sản phẩm/trang) và trang chi tiết sản phẩm (gallery ảnh, thông số `specs`, trạng thái khả dụng `isPurchasable`).
- **Quy tắc nghiệp vụ:** Chỉ hiển thị/cho phép mua sản phẩm khi sản phẩm đang `ACTIVE`, danh mục đang `isActive` và thương hiệu đang `isActive` (hoặc không gắn thương hiệu).
- **Trạng thái:** **Đã triển khai**.

### C. Xây dựng Cấu hình PC (`PC Builder`)

- **Mục tiêu nghiệp vụ:** Giải quyết nỗi lo mua nhầm linh kiện không tương thích hoặc thiếu công suất nguồn khi tự lắp ráp PC.
- **Tác nhân:** `Khách hàng` (không cần đăng nhập).
- **Chức năng chính:** Hỗ trợ 3 chế độ (`Build mới`, `Nâng cấp`, `PC lắp sẵn`), 12 khe linh kiện phần cứng, ước tính công suất tiêu thụ (Wattage) để gợi ý PSU, lưu cấu hình vào trình duyệt (`localStorage`) và thêm hàng loạt linh kiện vào giỏ hàng.
- **Quy tắc nghiệp vụ:** Kiểm tra tự động **9 quy tắc tương thích phần cứng** (Socket CPU–Mainboard, chuẩn RAM–Mainboard, hỗ trợ RAM của CPU, Socket Tản nhiệt–CPU, chiều dài VGA–Case, chuẩn Mainboard–Case, chiều cao Tản nhiệt–Case, chiều dài PSU–Case và công suất PSU).
- **Trạng thái:** **Đã triển khai** (lưu ý: linh kiện người dùng đánh dấu "Đã có sẵn" hiện bị bỏ qua khỏi bước kiểm tra tương thích).

### D. So sánh Sản phẩm (`Product Comparison`)

- **Mục tiêu nghiệp vụ:** Hỗ trợ người dùng đối chiếu trực quan các sản phẩm cùng phân khúc trước khi quyết định.
- **Tác nhân:** `Khách hàng` (không cần đăng nhập).
- **Chức năng chính:** Chọn 2–4 sản phẩm cùng danh mục (`Category Lock` trên 15 nhóm danh mục), chọn chân dung nhu cầu sử dụng, chấm điểm và hiển thị bảng so sánh thông số kỹ thuật.
- **Trạng thái:** **Triển khai một phần** — Giao diện `ComparePage` thực hiện chấm điểm trực tiếp ở Frontend qua `@nexora/shared` (`personaScoring.ts`); endpoint Backend `POST /api/v1/ai/compare` đã có nhưng chưa được giao diện gọi tới.

### E. Hệ thống Trợ lý AI Tư vấn Mua sắm (`AI Shopping Assistance`)

- **Mục tiêu nghiệp vụ:** Đơn giản hóa thông số kỹ thuật phức tạp và đề xuất cấu hình sát với ngân sách/nhu cầu người dùng.
- **Tác nhân:** `Khách hàng` (không cần đăng nhập).
- **Chức năng chính:**
  1. **Chatbot nổi (`FloatingChatbot`):** Nhận diện ý định chính sách cửa hàng, tìm kiếm sản phẩm theo từ khóa và gọi Google Gemini 1.5 Flash (nếu cấu hình API key, timeout 4s) hoặc phản hồi dự phòng.
  2. **Trợ lý khảo sát 5 bước (`AiAssistantPage`):** Chấm điểm theo thuật toán định sẵn thang 100 điểm (`nexora_scoring_v2`) để gợi ý 3 lựa chọn (`BEST_MATCH`, `BEST_VALUE`, `TOP_PERFORMANCE`) và lưu log vào `ai_assistant_logs`.
  3. **Hỏi đáp AI tại trang chi tiết sản phẩm (`POST /ai/product-chat`):** Giải đáp thắc mắc dựa trên thông số sản phẩm (Gemini hoặc mẫu câu theo từ khóa) và lưu vào `product_ai_chat_histories`.
- **Trạng thái:** **Đã triển khai**.

### F. Giỏ hàng, Đặt hàng và Thanh toán (`Cart, Checkout & Payment`)

- **Mục tiêu nghiệp vụ:** Đảm bảo trải nghiệm mua hàng liền mạch cho cả khách không đăng nhập (điền thông tin, không tích điểm) và khách thành viên (ưu đãi riêng `%` / tiền mặt), không bán vượt tồn kho.
- **Tác nhân:** `Khách hàng`.
- **Chức năng chính:** Quản lý giỏ hàng, gộp giỏ hàng tự động (`FOR UPDATE`), **Guest Checkout không ép đăng nhập** (lưu thông tin đơn để theo dõi & bảo hành), áp dụng **mã giảm giá riêng (`%` / tiền mặt) cho thành viên**, tính phí vận chuyển tự động (miễn phí từ 500.000đ, dưới mức này 30.000đ) và trừ kho nguyên tử kèm `InventoryLog` (`SALE`).
- **Trạng thái:** **Đã triển khai (COD, Guest Checkout & SePay VietQR tự động xác nhận webhook)**; **Triển khai một phần** (VNPay FE chưa gọi URL redirect; `OrderService` chờ áp giá `FlashSaleItem` ở Sprint 1).

### G. Theo dõi Đơn hàng, Hủy đơn và Đổi trả/Bảo hành (`Order Tracking & RMA`)

- **Mục tiêu nghiệp vụ:** Minh bạch hóa trạng thái giao vận, bảo hành sản phẩm/công ty theo thông tin đã lưu trên đơn và xử lý yêu cầu đổi trả sau bán hàng.
- **Tác nhân:** `Khách hàng`, `Nhân viên` (`STAFF` xử lý), `Admin` (chỉ xem).
- **Chức năng chính:** Tra cứu đơn hàng (`GET /orders/track`, `/orders/detail/:code` có che PII), khách hàng có tài khoản hủy đơn `PENDING`/`CONFIRMED` (tự động hoàn tồn kho) và gửi yêu cầu đổi trả (`REFUND`/`REPLACE`/`REPAIR`) trong vòng 7 ngày kể từ lúc `DELIVERED` kèm `ReturnAuditLog`.
- **Trạng thái:** **Đã triển khai** (BE, Customer UI & route `/admin/returns` trên `main`); **Chưa triển khai** (tra cứu bảo hành tự động theo thông tin đơn / số Serial — hiện có trang chính sách tĩnh `PolicyPage`).

### H. Đánh giá Sản phẩm và Danh sách Yêu thích (`Reviews & Wishlist`)

- **Mục tiêu nghiệp vụ:** Xây dựng niềm tin mua sắm bằng đánh giá thực tế và lưu trữ sản phẩm quan tâm.
- **Tác nhân:** `Khách hàng` (có tài khoản), `Nhân viên` (kiểm duyệt), `Admin` (chỉ xem).
- **Chức năng chính:** Thêm/xóa `Wishlist`; gửi/sửa/xóa đánh giá sao (1–5 sao) cho sản phẩm đã giao (`DELIVERED`, tối đa 1 đánh giá/người dùng/sản phẩm); kiểm duyệt đánh giá (`APPROVED`/`HIDDEN`) ở trang quản trị.
- **Trạng thái:** **Đã triển khai**.

### I. Quản trị Vận hành & Giám sát Dòng tiền (`Store Backoffice & Owner Overview`)

- **Mục tiêu nghiệp vụ:** Tách bạch rõ **1 vai trò thực thi vận hành (`Nhân viên`)** và **1 vai trò giám sát tổng quan & dòng tiền lợi nhuận (`Admin` — bỏ duyệt)**.
- **Tác nhân:** `Nhân viên` (`STAFF` — vận hành), `Admin` (`ADMIN` — chỉ xem `Read-Only`).
- **Chức năng chính:**
  - **Dành cho `Nhân viên` (`STAFF`):** CRUD & ẩn/hiện Sản phẩm, Danh mục, Thương hiệu, Coupon, Flash Sale, Banner, Bài viết; xử lý Đơn hàng, Đổi trả (`RMA`), Tồn kho (`InventoryLog`); kiểm duyệt đánh giá; xem khách hàng hỗ trợ đơn.
  - **Dành cho `Admin` (`ADMIN` — Chủ cửa hàng):** Xem Dashboard doanh thu 7 ngày & KPI tồn kho, xem dữ liệu toàn cửa hàng chế độ **chỉ xem** (`WP-RBAC-01`), xem nhật ký hoạt động hệ thống (`GET /api/v1/admin/audit-logs`), xem cấu hình cửa hàng (`GET /api/v1/admin/settings`).
- **Trạng thái:** **Đã triển khai** (CRUD vận hành, `store_settings` API, `audit_logs` runtime & chính sách `ADMIN` Read-Only); **Chưa triển khai / Lộ trình tiếp theo** (NCC, `PO`, `GRN`, giá vốn `MWAC`, nhập chi phí vận hành & Marketing, bảng báo cáo dòng tiền/lợi nhuận `SellerMargin`, giao diện `audit_logs`, in hóa đơn VAT & xuất báo cáo `CSV`/`XLSX`).

### J. Các trang Thông tin, Tin tức, Cửa hàng và Thu cũ đổi mới (`Content, Stores & Trade-In`)

- **Tin tức công nghệ (`NewsPage`, `PostDetailPage`):** **Đã triển khai** (lấy bài viết từ `/marketing/posts`, tăng lượt xem).
- **Thu cũ đổi mới (`TradeInPage`), Hệ thống cửa hàng (`StoresPage`), Giới thiệu/Liên hệ/Tuyển dụng/Hỗ trợ (`About`, `Contact`, `Careers`, `TechnicalSupport`):** Hiện ở mức **giao diện tĩnh / mô phỏng tại trình duyệt** (`localStorage`), chưa kết nối API lưu trữ về máy chủ.
