# 09 — NỘI DUNG THAY THẾ ĐỀ XUẤT CHO MỤC 1.2, 2.1 VÀ 2.2 (SẴN SÀNG CHUYỂN SANG WORD)

> **Lưu ý biên tập:** Nội dung dưới đây được tái cấu trúc hoàn toàn dựa trên hiện trạng thực tế của hệ thống **Nexora** tại nhánh `main` (`07b8ec9`), loại bỏ toàn bộ nội dung dư thừa từ nền tảng học trực tuyến `TTO.SH`, và phân tách rõ trạng thái **Đã triển khai**, **Triển khai một phần**, và **Định hướng / Chưa triển khai**. Các thông tin phân công cá nhân chưa có bằng chứng xác thực được đánh dấu `[Chờ Project Owner xác nhận]`.

---

## 1.2 BAN DỰ ÁN

Dự án tốt nghiệp **"Website thương mại điện tử công nghệ Nexora (`Website the Nexora Technology E-Commerce Platform`)"** được thực hiện bởi nhóm sinh viên lớp **WD21201 – Nhóm Bí Mật**, chuyên ngành **Lập Trình Web**, Trường **Cao đẳng FPT Polytechnic Hồ Chí Minh**, dưới sự hướng dẫn của giảng viên **Cô Nguyễn Thị Thanh Xuân**.

Về mặt tổ chức kỹ thuật, nhóm áp dụng quy trình quản lý mã nguồn phân nhánh trên GitHub (`https://github.com/ntrungz0704/Nexora`) với 6 nhánh chính thức gồm nhánh tích hợp `main` và 5 nhánh phát triển cá nhân (`trung`, `hieu`, `dinh`, `kim`, `phuc`), kết hợp kiểm thử tự động qua GitHub Actions CI trước khi hợp nhất mã nguồn.

| STT | MSSV                                                  | Họ và Tên               | Vai trò trong nhóm          | Nhánh Git       | Phạm vi đóng góp & Trách nhiệm                                                                                                                                                                                |
| :-: | :---------------------------------------------------- | :---------------------- | :-------------------------- | :-------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
|  1  | `PS47261`                                             | Nguyễn Phạm Thành Trung | Nhóm trưởng (`Team Leader`) | `main`, `trung` | Lập kế hoạch dự án, điều phối phân công nhóm, thiết kế kiến trúc hệ thống, đóng gói và triển khai _(đã ghi nhận trong bản nháp DOCX)_; `[Chờ Project Owner xác nhận chi tiết phạm vi kỹ thuật từng phân hệ]`. |
|  2  | `PS47378` _(cần đối chiếu với `PS47348` ở trang bìa)_ | Nguyễn Minh Hiếu        | Thành viên                  | `hieu`          | Tham gia viết tài liệu dự án _(bản nháp DOCX ghi nhận chưa đầy đủ)_; `[Chờ Project Owner xác nhận vai trò & phân hệ phụ trách cụ thể]`.                                                                       |
|  3  | `PS47346`                                             | Trần Ngọc Xuân Đình     | Thành viên                  | `dinh`          | `[Chờ Project Owner xác nhận vai trò & phân hệ phụ trách cụ thể]`.                                                                                                                                            |
|  4  | `PS47376`                                             | Bàn Tiến Kim            | Thành viên                  | `kim`           | `[Chờ Project Owner xác nhận vai trò & phân hệ phụ trách cụ thể]`.                                                                                                                                            |
|  5  | `PS47318`                                             | Lê Bùi Hồng Phúc        | Thành viên                  | `phuc`          | `[Chờ Project Owner xác nhận vai trò & phân hệ phụ trách cụ thể]`.                                                                                                                                            |

> **[Ghi chú kiểm toán cần xác nhận trước khi chốt bản Word]:**
>
> 1. Xác minh lại mã số sinh viên chính xác của thành viên **Nguyễn Minh Hiếu** (`PS47348` ở trang bìa DOCX hay `PS47378` ở mục 1.2, `Dự Án 1.docx` và `BAO_CAO_DATN_NEXORA.md`).
> 2. Bổ sung phân công công việc thực tế của 5 thành viên (UI/UX Figma, Frontend, Backend, Database, Kiểm thử, Tài liệu) sau khi Project Owner xác nhận.

---

## PHẦN 2: KHẢO SÁT NHU CẦU & TÍNH NĂNG HỆ THỐNG

## 2.1 YÊU CẦU KHÁCH HÀNG

### 2.1.1 Bối cảnh nghiệp vụ và chân dung người dùng mục tiêu

Nexora là nền tảng thương mại điện tử và quản lý vận hành cửa hàng công nghệ theo **mô hình cửa hàng bán lẻ đơn lẻ (Single-Vendor Store)** — phục vụ duy nhất một doanh nghiệp kinh doanh máy tính để bàn (PC), laptop, linh kiện phần cứng (CPU, GPU, Mainboard, RAM, SSD, PSU, Case, Tản nhiệt), màn hình, thiết bị ngoại vi và phụ kiện công nghệ. Hệ thống **không** hoạt động theo mô hình sàn thương mại điện tử đa gian hàng (Marketplace).

Qua quá trình phân tích bài toán bán lẻ phần cứng công nghệ và tổng hợp từ **4 nhóm chân dung khách hàng mục tiêu (User Personas)** trong giai đoạn thiết kế UX/UI _(lưu ý: đây là chân dung thiết kế giả định phục vụ phân tích sản phẩm, chưa có số liệu khảo sát định lượng thực tế)_:

- **Nhóm sinh viên kỹ thuật / người mua tối ưu ngân sách** _(đại diện: Nguyễn Minh Anh – 21 tuổi)_: cần chọn đúng thiết bị theo nhu cầu học tập/chơi game trong tầm giá, tránh lãng phí mà không phải xem quá nhiều video đánh giá.
- **Nhóm nhân viên văn phòng bận rộn** _(đại diện: Trần Trung Hiếu – 26 tuổi)_: cần tìm và so sánh nhanh sản phẩm giữa các nguồn thông tin phân tán, ưu tiên bộ lọc thông minh và gợi ý nhanh.
- **Nhóm người dùng phổ thông thiếu kiến thức phần cứng** _(đại diện: Lê Khánh Vy – 20 tuổi)_: gặp khó khăn với các thuật ngữ kỹ thuật chuyên sâu (`DPI`, `Polling Rate`, `Hot Swap`, `Socket`, công suất nguồn...), cần giải thích dễ hiểu và hỏi đáp trực quan.
- **Nhóm người dùng kỹ tính / sợ rủi ro mua nhầm** _(đại diện: Phạm Hoàng Nam – 30 tuổi)_: cần đánh giá khách quan từ người đã mua thật, lý do khuyến nghị minh bạch và chính sách đổi trả rõ ràng.

### 2.1.2 Yêu cầu theo từng nhóm đối tượng sử dụng

#### a) Yêu cầu của Khách vãng lai (`GUEST` — Chưa đăng nhập)

1. **Khám phá và tìm kiếm sản phẩm phần cứng:** Xem danh mục sản phẩm đa cấp, thương hiệu, banner khuyến mãi, sản phẩm nổi bật, Flash Sale; tìm kiếm theo từ khóa và lọc theo danh mục, thương hiệu, khoảng giá, tình trạng còn hàng và thông số kỹ thuật.
2. **Xem chi tiết và đánh giá sản phẩm:** Xem hình ảnh, giá niêm yết/giá khuyến mãi, trạng thái kinh doanh/tồn kho, bảng thông số kỹ thuật và các đánh giá đã được duyệt từ khách hàng đã mua.
3. **Hỗ trợ ra quyết định mua hàng:** Sử dụng công cụ so sánh nhiều sản phẩm cùng danh mục, công cụ tự xây dựng cấu hình PC (`PC Builder`) kiểm tra tương thích linh kiện, và các công cụ trợ lý AI (Chatbot nổi, Khảo sát tư vấn 5 bước, Hỏi đáp AI trên trang sản phẩm).
4. **Giỏ hàng và mua hàng không cần tài khoản:** Thêm/cập nhật/xóa sản phẩm trong giỏ hàng phiên khách (`Guest Session`), đặt hàng trực tiếp (`Guest Checkout`) và tra cứu trạng thái đơn hàng bằng mã đơn + số điện thoại mà không bị lộ thông tin cá nhân nhạy cảm.

#### b) Yêu cầu của Khách hàng (`CUSTOMER` — Đã đăng nhập)

1. **Quản lý tài khoản và sổ địa chỉ:** Đăng ký, đăng nhập (tự động đồng bộ/gộp giỏ hàng từ phiên khách vào tài khoản), cập nhật hồ sơ cá nhân, đổi mật khẩu, đặt lại mật khẩu qua email và quản lý nhiều địa chỉ giao hàng (chọn địa chỉ mặc định).
2. **Danh sách yêu thích (`Wishlist`) và Thông báo:** Lưu sản phẩm quan tâm để theo dõi sau và nhận thông báo hệ thống về đơn hàng/đổi trả.
3. **Đặt hàng, thanh toán và quản lý đơn hàng:** Áp dụng mã giảm giá hợp lệ, lựa chọn phương thức thanh toán (`COD`, `VNPay`...), theo dõi lịch sử đơn hàng và chủ động hủy đơn hàng khi đơn còn ở trạng thái `PENDING` hoặc `CONFIRMED`.
4. **Đánh giá xác thực (`Verified Purchase`):** Chỉ khách hàng đã nhận hàng thành công (`DELIVERED`) mới được gửi đánh giá sao và nhận xét cho sản phẩm đã mua, đảm bảo tính khách quan.
5. **Yêu cầu đổi trả / bảo hành (`RMA`):** Gửi yêu cầu đổi trả (hoàn tiền, đổi mới hoặc sửa chữa) trong vòng 7 ngày kể từ khi đơn hàng được giao thành công, kèm lý do và theo dõi tiến độ xử lý minh bạch.

#### c) Yêu cầu của Nhân viên vận hành (`STAFF`) và Quản trị viên (`ADMIN`)

1. **Quản lý danh mục và sản phẩm:** Tạo/cập nhật/ngừng kinh doanh (`soft delete`) sản phẩm, danh mục đa cấp, thương hiệu và thông số kỹ thuật JSON.
2. **Quản lý đơn hàng và tồn kho:** Theo dõi đơn hàng, cập nhật trạng thái xử lý/giao vận, kiểm soát xuất nhập tồn tự động khi bán/hủy/đổi trả và điều chỉnh tồn kho thủ công có ghi nhật ký (`InventoryLog`), không cho phép tồn kho âm.
3. **Quản lý khuyến mãi và nội dung:** Tạo và bật/tắt mã giảm giá (giới hạn mức giảm phần trăm tối đa theo chính sách), chương trình Flash Sale, banner quảng cáo và bài viết tin tức công nghệ.
4. **Kiểm duyệt và xử lý hậu mãi:** Kiểm duyệt (duyệt/ẩn/xóa) đánh giá sản phẩm và xử lý quy trình đổi trả hàng (`PENDING -> APPROVED/REJECTED -> PROCESSING -> COMPLETED`), cập nhật tình trạng hàng có thể tái nhập kho (`isResellable`).
5. **Phân quyền, tài chính và mở rộng tương lai:** Phân tách rõ quyền quản trị tài khoản/vai trò chỉ dành cho `ADMIN`; đồng thời đặt nền tảng cho các nhu cầu vận hành nâng cao đang ở giai đoạn định hướng/chưa triển khai (`STAFF` workspace riêng biệt, quản lý nhà cung cấp, đơn nhập hàng `PO`, phiếu nhập kho `GRN`, tính giá vốn `MWAC`/`FIFO` và phân tích biên lợi nhuận `SellerMargin`).

### 2.1.3 Yêu cầu hệ thống (Phi chức năng & Ràng buộc nghiệp vụ)

- **Tính toàn vẹn dữ liệu và tài chính:** Lưu trữ giá tiền bằng kiểu `DECIMAL(18,2)` (không dùng số thực dấu phẩy động), sử dụng transaction nguyên tử (`ACID`) khi trừ tồn kho đặt hàng, hoàn kho khi hủy/đổi trả và gộp giỏ hàng.
- **Bảo mật và phân quyền:** Mã hóa mật khẩu bằng `bcrypt`, xác thực `JWT`, kiểm tra phân quyền `RBAC` và chống truy cập trái phép (`Anti-IDOR`) tại tầng Backend, che mờ dữ liệu cá nhân (`PII masking`) khi tra cứu đơn hàng khách vãng lai, áp dụng giới hạn tần suất (`Rate Limiting`) theo nhóm API.
- **Hiệu năng và khả năng triển khai:** Kiến trúc Modular Monolith tách biệt Frontend SPA (`React + Vite`), Backend REST API (`Express + Prisma`) và CSDL `MySQL 8.4 LTS`, đóng gói đồng bộ bằng `Docker Compose` và kiểm thử tự động qua `CI`.

---

## 2.2 CÁC TÍNH NĂNG CỦA NEXORA

Dưới đây là danh mục các tính năng của hệ thống Nexora được tổng hợp theo đúng phân hệ thực tế trong mã nguồn, kèm trạng thái triển khai cụ thể:

### A. Xác thực và Quản lý Tài khoản (`Auth & Profile`)

- **Mục tiêu nghiệp vụ:** Đảm bảo người dùng đăng ký, đăng nhập an toàn và tự quản lý thông tin giao nhận.
- **Tác nhân:** `GUEST`, `CUSTOMER`, `STAFF`, `ADMIN`.
- **Chức năng chính:**
  - Đăng ký, đăng nhập bằng Email/Mật khẩu (tự động gộp giỏ hàng khách vào tài khoản khi đăng nhập/đăng ký).
  - Quản lý hồ sơ cá nhân, đổi mật khẩu, sổ địa chỉ giao hàng (thêm/sửa/xóa/đặt mặc định) và hộp thư thông báo.
  - Đặt lại mật khẩu qua token email giới hạn 15 phút (`POST /auth/reset-password`).
- **Quy tắc nghiệp vụ:** Tài khoản bị khóa (`INACTIVE`) không thể đăng nhập; token đặt lại mật khẩu chỉ dùng một lần; xóa địa chỉ mặc định tự động chuyển mặc định sang địa chỉ mới nhất còn lại.
- **Trạng thái:** **Đã triển khai** (riêng trang giao diện _Quên mật khẩu_ `ForgotPasswordPage` hiện chưa gọi API `POST /auth/forgot-password` ở Frontend; đăng nhập Google chỉ hiển thị nút thông báo chưa khả dụng).

### B. Danh mục, Tìm kiếm và Chi tiết Sản phẩm (`Catalog & Search`)

- **Mục tiêu nghiệp vụ:** Giúp khách hàng nhanh chóng tìm đúng thiết bị phần cứng theo nhu cầu và nắm rõ thông số kỹ thuật.
- **Tác nhân:** `GUEST`, `CUSTOMER`.
- **Chức năng chính:** Trang chủ Storefront (banner, danh mục nổi bật, Flash Sale, sản phẩm nổi bật, tin tức), trang tìm kiếm/lọc đa tiêu chí (danh mục ảo, thương hiệu, giá, tồn kho, khuyến mãi, sắp xếp, phân trang 24 sản phẩm/trang) và trang chi tiết sản phẩm (gallery ảnh, thông số `specs`, trạng thái khả dụng `isPurchasable`).
- **Quy tắc nghiệp vụ:** Chỉ hiển thị/cho phép mua sản phẩm khi sản phẩm đang `ACTIVE`, danh mục đang `isActive` và thương hiệu đang `isActive` (hoặc không gắn thương hiệu).
- **Trạng thái:** **Đã triển khai** (lưu ý: `ProductCard` trên giao diện hiện còn hiển thị số sao `(24)` và thanh tiến độ Flash Sale `17/25` cố định; form đăng ký bản tin ở Footer chưa nối API).

### C. Xây dựng Cấu hình PC (`PC Builder`)

- **Mục tiêu nghiệp vụ:** Giải quyết nỗi lo mua nhầm linh kiện không tương thích hoặc thiếu công suất nguồn khi tự lắp ráp PC.
- **Tác nhân:** `GUEST`, `CUSTOMER`.
- **Chức năng chính:** Hỗ trợ 3 chế độ (`Build mới`, `Nâng cấp`, `PC lắp sẵn`), 12 khe linh kiện phần cứng, ước tính công suất tiêu thụ (Wattage) để gợi ý PSU, lưu cấu hình vào trình duyệt (`localStorage`) và thêm hàng loạt linh kiện vào giỏ hàng.
- **Quy tắc nghiệp vụ:** Kiểm tra tự động **9 quy tắc tương thích phần cứng** (Socket CPU–Mainboard, chuẩn RAM–Mainboard, hỗ trợ RAM của CPU, Socket Tản nhiệt–CPU, chiều dài VGA–Case, chuẩn Mainboard–Case, chiều cao Tản nhiệt–Case, chiều dài PSU–Case và công suất PSU).
- **Trạng thái:** **Đã triển khai** (lưu ý: linh kiện người dùng đánh dấu "Đã có sẵn" hiện bị bỏ qua khỏi bước kiểm tra tương thích).

### D. So sánh Sản phẩm (`Product Comparison`)

- **Mục tiêu nghiệp vụ:** Hỗ trợ người dùng đối chiếu trực quan các sản phẩm cùng phân khúc trước khi quyết định.
- **Tác nhân:** `GUEST`, `CUSTOMER`.
- **Chức năng chính:** Chọn 2–4 sản phẩm cùng danh mục (`Category Lock` trên 15 nhóm danh mục), chọn chân dung nhu cầu sử dụng, chấm điểm và hiển thị bảng so sánh thông số kỹ thuật.
- **Trạng thái:** **Triển khai một phần** — Giao diện `ComparePage` thực hiện chấm điểm trực tiếp ở Frontend qua `@nexora/shared` (`personaScoring.ts`) với độ trễ mô phỏng 800ms; endpoint Backend `POST /api/v1/ai/compare` đã có nhưng chưa được giao diện gọi tới.

### E. Hệ thống Trợ lý AI Tư vấn Mua sắm (`AI Shopping Assistance`)

- **Mục tiêu nghiệp vụ:** Đơn giản hóa thông số kỹ thuật phức tạp và đề xuất cấu hình sát với ngân sách/nhu cầu người dùng.
- **Tác nhân:** `GUEST`, `CUSTOMER`.
- **Chức năng chính:**
  1. **Chatbot nổi (`FloatingChatbot`):** Nhận diện ý định chính sách cửa hàng, tìm kiếm sản phẩm theo từ khóa và gọi Google Gemini 1.5 Flash (nếu cấu hình API key, timeout 4s) hoặc phản hồi dự phòng.
  2. **Trợ lý khảo sát 5 bước (`AiAssistantPage`):** Chấm điểm theo thuật toán định sẵn thang 100 điểm (`nexora_scoring_v2`) để gợi ý 3 lựa chọn (`BEST_MATCH`, `BEST_VALUE`, `TOP_PERFORMANCE`) và lưu log vào `ai_assistant_logs`.
  3. **Hỏi đáp AI tại trang chi tiết sản phẩm (`POST /ai/product-chat`):** Giải đáp thắc mắc dựa trên thông số sản phẩm (Gemini hoặc mẫu câu theo từ khóa) và lưu vào `product_ai_chat_histories`.
- **Trạng thái:** **Đã triển khai** (riêng bước chọn phần mềm và yếu tố loại trừ trên giao diện Survey chưa được gửi lên payload API).

### F. Giỏ hàng, Đặt hàng và Thanh toán (`Cart, Checkout & Payment`)

- **Mục tiêu nghiệp vụ:** Đảm bảo trải nghiệm mua hàng liền mạch từ khách vãng lai đến khi tạo đơn, không xảy ra bán vượt tồn kho.
- **Tác nhân:** `GUEST`, `CUSTOMER`.
- **Chức năng chính:** Quản lý giỏ hàng, gộp giỏ hàng tự động (`FOR UPDATE`), đặt hàng với tính phí vận chuyển tự động (miễn phí từ 500.000đ, dưới mức này 30.000đ), áp dụng mã giảm giá và tạo đơn hàng nguyên tử kèm trừ kho (`InventoryLog` loại `SALE`).
- **Trạng thái:** **Triển khai một phần** —
  - Thanh toán **COD** hoạt động hoàn chỉnh.
  - Backend **VNPay** (`POST /payment/vnpay/create-url`, `GET /payment/vnpay/callback` ký `HMAC-SHA512`) đã hoàn thiện, **nhưng Frontend `CheckoutPage` hiện chưa gọi API tạo URL VNPay** mà chuyển thẳng sang trang thành công.
  - `OrderService` hiện chưa áp dụng đơn giá `FlashSaleItem` và chưa kiểm tra `Coupon.startsAt` khi tạo đơn.

### G. Theo dõi Đơn hàng, Hủy đơn và Đổi trả/Bảo hành (`Order Tracking & RMA`)

- **Mục tiêu nghiệp vụ:** Minh bạch hóa trạng thái giao vận và xử lý yêu cầu đổi trả sau bán hàng.
- **Tác nhân:** `GUEST`, `CUSTOMER`, `ADMIN`, `STAFF`.
- **Chức năng chính:** Tra cứu đơn hàng (`GET /orders/track`, `/orders/detail/:code` có che PII cho khách), khách hàng hủy đơn `PENDING`/`CONFIRMED` (tự động hoàn tồn kho), khách hàng gửi yêu cầu đổi trả (`REFUND`/`REPLACE`/`REPAIR`) trong vòng 7 ngày kể từ lúc `DELIVERED` và theo dõi `ReturnAuditLog`.
- **Trạng thái:** **Triển khai một phần** — Backend hoàn chỉnh; tại Frontend, trang `OrderTrackingPage` đang hiển thị cứng badge/timeline trạng thái, và đường dẫn `/admin/returns` chưa được khai báo trong `AppRoutes.tsx` (dù component `AdminReturnsTab` đã xây dựng). Chính sách bảo hành mới dừng ở trang tĩnh (`PolicyPage`), chưa có tra cứu bảo hành theo số Serial.

### H. Đánh giá Sản phẩm và Danh sách Yêu thích (`Reviews & Wishlist`)

- **Mục tiêu nghiệp vụ:** Xây dựng niềm tin mua sắm bằng đánh giá thực tế và lưu trữ sản phẩm quan tâm.
- **Tác nhân:** `CUSTOMER`, `ADMIN`, `STAFF`.
- **Chức năng chính:** Thêm/xóa `Wishlist`; gửi/sửa/xóa đánh giá sao (1–5 sao) cho sản phẩm đã giao (`DELIVERED`, tối đa 1 đánh giá/người dùng/sản phẩm); kiểm duyệt đánh giá (`APPROVED`/`HIDDEN`) ở trang quản trị.
- **Trạng thái:** **Đã triển khai**.

### I. Quản trị Vận hành Cửa hàng (`Store Backoffice`)

- **Mục tiêu nghiệp vụ:** Cung cấp công cụ tập trung để quản lý danh mục, đơn hàng, tồn kho, khuyến mãi và nội dung cửa hàng đơn lẻ.
- **Tác nhân:** `ADMIN`, `STAFF` _(hiện dùng chung giao diện `/admin/*` với `ADMIN`; giao diện riêng cho `STAFF` thuộc phạm vi tương lai theo `FUTURE_STAFF_SCOPE_AND_GOVERNANCE.md`)_.
- **Chức năng chính:** Dashboard doanh thu 7 ngày & KPI tồn kho, CRUD Sản phẩm/Danh mục/Thương hiệu/Coupon (giảm tối đa 20%)/Flash Sale/Banner/Bài viết, xử lý đơn hàng, điều chỉnh tồn kho thủ công (`InventoryLog`), quản lý người dùng & vai trò (chỉ `ADMIN`), kiểm duyệt đánh giá.
- **Trạng thái:** **Triển khai một phần** — Các phân hệ **Quản lý Nhà cung cấp (Supplier), Đơn nhập hàng (PO), Phiếu nhập kho (GRN), Tính giá vốn MWAC/FIFO, Phân tích lợi nhuận `SellerMargin`, Cài đặt cửa hàng động (`store_settings`), Nhật ký kiểm toán hệ thống (`audit_logs`), In hóa đơn VAT và Xuất báo cáo CSV/XLSX** hiện **chưa được triển khai** trong mã nguồn.

### J. Các trang Thông tin, Tin tức, Cửa hàng và Thu cũ đổi mới (`Content, Stores & Trade-In`)

- **Tin tức công nghệ (`NewsPage`, `PostDetailPage`):** **Đã triển khai** (lấy bài viết từ `/marketing/posts`, tăng lượt xem).
- **Thu cũ đổi mới (`TradeInPage`), Hệ thống cửa hàng (`StoresPage`), Giới thiệu/Liên hệ/Tuyển dụng/Hỗ trợ (`About`, `Contact`, `Careers`, `TechnicalSupport`):** Hiện ở mức **giao diện tĩnh / mô phỏng tại trình duyệt** (`localStorage`), chưa kết nối API lưu trữ về máy chủ.
