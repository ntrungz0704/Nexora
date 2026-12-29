# 04 — USE CASE ANALYSIS & RECONCILIATION

> **Cập nhật theo góp ý GVHD ngày `28/12/2026` & chính sách `WP-RBAC-01` / `WP-DOC-ARCH-02`:**
>
> - **Bỏ tách Actor `GUEST` (Khách vãng lai):** Hợp nhất vào **1 Actor duy nhất là `Khách hàng`** (gồm luồng mua không cần đăng nhập — điền thông tin, không tích điểm, lưu thông tin trên đơn để theo dõi & bảo hành sản phẩm/công ty — và luồng khách có tài khoản hưởng ưu đãi riêng giảm `%` / tiền mặt cùng quyền lợi thành viên).
> - **Tập trung 1 Actor vận hành: `Nhân viên` (`STAFF`).**
> - **`Admin` (`ADMIN` — Chủ cửa hàng): Chỉ xem tổng quan, không thao tác vận hành, bỏ duyệt**, tập trung theo dõi **dòng tiền, chi phí Marketing và dòng lợi nhuận (`SellerMargin`)**.
> - **Chi tiết hóa toàn bộ Use Case theo từng hình oval** để đồng bộ 1-1 với sơ đồ `use-case.drawio`.

---

## 1. Consolidated Actors (3 Official Actors)

| Actor                                                              | Type                                                    | Description & Responsibilities                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | Permissions                                                                                                                                                                                                                                                                                         | Restricted Operations                                                                                                                                                                                                                                                                         | Related Modules                                                                         |
| :----------------------------------------------------------------- | :------------------------------------------------------ | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------- |
| **Khách hàng** (`CUSTOMER` — gộp cả luồng mua không cần đăng nhập) | Buyer (không tách Actor `Vãng lai`)                     | **Khi không đăng nhập:** Xem/tìm/lọc sản phẩm, Build PC, hỏi đáp AI, giỏ hàng phiên khách, **đặt hàng bằng cách điền thông tin liên hệ/giao hàng (không tích điểm)**; hệ thống lưu thông tin trên đơn để phục vụ **theo dõi đơn hàng và bảo hành sản phẩm / chính sách bảo hành của công ty** _(phạm vi bảo hành sản phẩm do công ty quyết định)_.<br>**Khi có tài khoản:** Hưởng **ưu đãi riêng (mã giảm giá `%` và giảm tiền mặt)** cùng các chức năng chỉ thành viên mới có (hồ sơ, sổ địa chỉ, lịch sử & hủy đơn, `Wishlist`, đánh giá `Verified Purchase`, đổi trả `RMA 7 ngày`, thông báo). | Public read (`/catalog/*`, `/marketing/*`), `/ai/*`, `/cart/*` (guest session hoặc JWT), `POST /orders`, `GET /orders/track`, `GET /orders/detail/:code` (masked PII); có tài khoản thêm `/profile/*`, `/wishlist/*`, `/orders/my-orders`, `/orders/:code/cancel`, `/catalog/products/:id/reviews`. | Không truy cập `/admin/*` (`403 FORBIDDEN`). Luồng không đăng nhập không tích điểm, không hủy đơn/đánh giá/gửi RMA trực tuyến khi chưa xác thực tài khoản.                                                                                                                                    | `auth`, `catalog`, `cart`, `order`, `payment`, `profile`, `wishlist`, `ai`, `marketing` |
| **Nhân viên** (`STAFF`)                                            | 1 vai trò vận hành tập trung (`UserRole.STAFF`)         | Thực hiện toàn bộ nghiệp vụ vận hành hằng ngày của cửa hàng: quản lý sản phẩm, danh mục, thương hiệu, tồn kho/nhập xuất, xử lý đơn hàng & vận đơn, xử lý đổi trả/bảo hành (`RMA`), kiểm duyệt đánh giá, quản lý khuyến mãi (coupon `%`/tiền mặt, Flash Sale), banner, bài viết và hỗ trợ khách hàng.                                                                                                                                                                                                                                                                                              | Toàn quyền vận hành trên `/api/v1/admin/*` đối với Catalog, Inventory, Orders, Returns, Reviews, Coupons, Flash Sales, Banners, Posts và xem danh sách khách hàng. Ưu tiên ẩn/hiện (`soft delete`) để bảo toàn lịch sử đối soát.                                                                    | Không tự nâng quyền (`PATCH /users/:id/role`, `PATCH /users/:id/toggle`) và không sửa cấu hình hệ thống (`PUT /settings`). Các nghiệp vụ NCC/PO/GRN/MWAC nằm trong lộ trình `PLANNED`.                                                                                                        | `admin`, `catalog`, `order`, `marketing`, `inventory`                                   |
| **Admin** (`ADMIN` — Chủ cửa hàng)                                 | Read-Only Overview & Financial Owner (`UserRole.ADMIN`) | **Tập trung xem tổng quan, KHÔNG trực tiếp làm nghiệp vụ và ĐÃ BỎ bước duyệt.** Tập trung theo dõi **dòng tiền, hiệu quả chi phí Marketing, doanh thu, giá vốn và dòng lợi nhuận ròng (`SellerMargin`)**, cùng nhật ký hoạt động (`audit_logs`) và báo cáo tổng hợp.                                                                                                                                                                                                                                                                                                                              | Theo `WP-RBAC-01`: chỉ đọc (`GET`, `HEAD`, `OPTIONS`) trên `/api/v1/admin/*` — xem Dashboard tổng quan, xem dữ liệu sản phẩm/đơn hàng/kho/khách hàng/khuyến mãi, xem `audit_logs`, xem cài đặt cửa hàng, xuất báo cáo.                                                                              | **Bị chặn thao tác ghi (`POST`/`PUT`/`PATCH`/`DELETE`) với HTTP `403 ADMIN_READ_ONLY`.** Không duyệt đơn/đổi trả/PO, không thêm/sửa/xóa/ẩn dữ liệu nghiệp vụ. _(Quyết định mở `PUT /settings` hoặc `PATCH /users/:id/*` hay dùng CLI offline đang chờ Project Owner chốt theo `WP-RBAC-01`.)_ | `admin`, `system`                                                                       |

---

## 2. Chi tiết hóa danh mục Oval (Sync 1-1 với `use-case.drawio`)

### 2.1 Actor `Khách hàng` _(Không còn Actor `Khách vãng lai`)_

| STT | Nhóm         | Tên Oval (Use Case)                                                                                          | Điều kiện                  | Trạng thái Code                                                    |
| :-: | :----------- | :----------------------------------------------------------------------------------------------------------- | :------------------------- | :----------------------------------------------------------------- |
|  1  | Khám phá     | Xem danh sách sản phẩm                                                                                       | Không cần đăng nhập        | `Implemented`                                                      |
|  2  | Khám phá     | Tìm kiếm sản phẩm                                                                                            | Không cần đăng nhập        | `Implemented`                                                      |
|  3  | Khám phá     | Lọc & sắp xếp sản phẩm                                                                                       | Không cần đăng nhập        | `Implemented`                                                      |
|  4  | Khám phá     | Xem chi tiết sản phẩm & thông số                                                                             | Không cần đăng nhập        | `Implemented`                                                      |
|  5  | Khám phá     | Xem tin tức công nghệ                                                                                        | Không cần đăng nhập        | `Implemented`                                                      |
|  6  | Khám phá     | Xem chính sách & thông tin cửa hàng                                                                          | Không cần đăng nhập        | `Implemented`                                                      |
|  7  | Hỗ trợ mua   | So sánh sản phẩm (cùng danh mục)                                                                             | Không cần đăng nhập        | `Partial` (FE tính cục bộ; `/ai/compare` chưa nối FE)              |
|  8  | Hỗ trợ mua   | Xây dựng cấu hình PC (`PC Builder`)                                                                          | Không cần đăng nhập        | `Implemented` (9 luật tương thích)                                 |
|  9  | Hỗ trợ mua   | Hỏi đáp AI Chatbot & Khảo sát tư vấn 5 bước                                                                  | Không cần đăng nhập        | `Implemented`                                                      |
| 10  | Hỗ trợ mua   | Hỏi đáp AI theo từng sản phẩm                                                                                | Không cần đăng nhập        | `Implemented`                                                      |
| 11  | Mua hàng     | Quản lý giỏ hàng (thêm/sửa/xóa)                                                                              | Không cần đăng nhập        | `Implemented` (tự gộp giỏ khi đăng nhập)                           |
| 12  | Mua hàng     | Đặt hàng không cần đăng nhập (điền thông tin, **không tích điểm**, lưu thông tin để theo dõi đơn & bảo hành) | Không cần đăng nhập        | `Implemented` (`Guest Checkout` trên `main`)                       |
| 13  | Mua hàng     | Thanh toán COD / VietQR (SePay) / VNPay                                                                      | Không cần đăng nhập        | `Implemented` (COD + SePay VietQR); `Partial` (VNPay FE)           |
| 14  | Hậu mãi      | Tra cứu đơn hàng (theo thông tin đã lưu)                                                                     | Không cần đăng nhập        | `Partial` (BE hoạt động, che PII)                                  |
| 15  | Hậu mãi      | Tra cứu bảo hành sản phẩm & bảo hành công ty _(theo thông tin đơn đã lưu; sản phẩm do công ty quyết định)_   | Không cần đăng nhập        | `Planned` (hiện có trang chính sách tĩnh)                          |
| 16  | Tài khoản    | Đăng ký / Đăng nhập (Password / Email OTP) / Đăng xuất                                                       | Thành viên                 | `Implemented`                                                      |
| 17  | Tài khoản    | Khôi phục mật khẩu qua email                                                                                 | Thành viên                 | `Partial` (`ForgotPasswordPage` cần nối API)                       |
| 18  | Ưu đãi riêng | **Áp dụng mã ưu đãi riêng (`%` / tiền mặt)**                                                                 | **Chỉ khách có tài khoản** | `Implemented` (kiểm tra rule coupon; `FlashSaleItem` chờ Sprint 1) |
| 19  | Đặc quyền    | Quản lý hồ sơ cá nhân & đổi mật khẩu                                                                         | **Chỉ khách có tài khoản** | `Implemented`                                                      |
| 20  | Đặc quyền    | Quản lý sổ địa chỉ giao hàng (chuẩn hành chính VN)                                                           | **Chỉ khách có tài khoản** | `Implemented`                                                      |
| 21  | Đặc quyền    | Xem lịch sử đơn hàng cá nhân                                                                                 | **Chỉ khách có tài khoản** | `Implemented`                                                      |
| 22  | Đặc quyền    | Hủy đơn hàng (`PENDING` / `CONFIRMED`, hoàn kho tự động)                                                     | **Chỉ khách có tài khoản** | `Implemented`                                                      |
| 23  | Đặc quyền    | Quản lý sản phẩm yêu thích (`Wishlist`)                                                                      | **Chỉ khách có tài khoản** | `Implemented`                                                      |
| 24  | Đặc quyền    | Đánh giá sản phẩm đã mua (`Verified Purchase`)                                                               | **Chỉ khách có tài khoản** | `Implemented`                                                      |
| 25  | Đặc quyền    | Gửi & theo dõi yêu cầu đổi trả (`RMA` 7 ngày)                                                                | **Chỉ khách có tài khoản** | `Implemented`                                                      |
| 26  | Đặc quyền    | Xem thông báo đơn hàng & đổi trả                                                                             | **Chỉ khách có tài khoản** | `Implemented`                                                      |

> **Ghi chú:** Precondition chung cho nhóm **Chỉ khách có tài khoản** là `Người dùng đã đăng nhập`; không lặp lại mũi tên `<<include>> Đăng nhập` trên sơ đồ để tránh rối. Đã dọn bỏ nhãn nháp `chat?????` (chưa có live chat người thật — chỉ có AI Chatbot; kiến trúc Live Chat đang ở tài liệu `WP-LC-02`).

### 2.2 Actor `Nhân viên` _(1 vai trò vận hành tập trung — `STAFF`)_

| STT | Tên Oval (Use Case)                                               | Mô tả phạm vi                                                                                                          | Trạng thái Code                                                |
| :-: | :---------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------- |
|  1  | Quản lý sản phẩm                                                  | Thêm, sửa, ẩn (`soft delete`), ảnh, thông số kỹ thuật, AI mô tả                                                        | `Implemented`                                                  |
|  2  | Quản lý danh mục                                                  | Thêm, sửa, ẩn danh mục đa cấp                                                                                          | `Implemented`                                                  |
|  3  | Quản lý thương hiệu                                               | Thêm, sửa, ẩn thương hiệu                                                                                              | `Implemented`                                                  |
|  4  | Quản lý kho & nhập xuất                                           | Điều chỉnh tồn kho đơn SKU, xem lịch sử `InventoryLog`                                                                 | `Implemented`                                                  |
|  5  | Quản lý đơn hàng & vận đơn                                        | Xác nhận, cập nhật trạng thái giao hàng/thanh toán, hoàn kho khi hủy                                                   | `Implemented`                                                  |
|  6  | Xử lý đổi trả & bảo hành (`RMA`)                                  | Tiếp nhận, chuyển trạng thái `PENDING -> APPROVED/REJECTED -> PROCESSING -> COMPLETED`, tái nhập kho hàng còn bán được | `Implemented` (`AdminReturnsTab` đã có route `/admin/returns`) |
|  7  | Kiểm duyệt đánh giá                                               | Duyệt, ẩn hoặc xóa đánh giá vi phạm                                                                                    | `Implemented`                                                  |
|  8  | Quản lý mã giảm giá (`%` / tiền mặt)                              | CRUD và bật/tắt coupon ưu đãi riêng cho thành viên                                                                     | `Implemented`                                                  |
|  9  | Quản lý Flash Sale                                                | CRUD và bật/tắt chương trình giảm giá theo khung giờ                                                                   | `Implemented`                                                  |
| 10  | Quản lý Banner & bài viết tin tức                                 | CRUD và bật/tắt nội dung truyền thông cửa hàng                                                                         | `Implemented`                                                  |
| 11  | Xem danh sách & hỗ trợ khách hàng                                 | Tra cứu thông tin đơn/khách phục vụ chăm sóc (không đổi role/khóa TK)                                                  | `Implemented` (che PII bổ sung ở Sprint 1)                     |
| 12  | Quản lý nhà cung cấp, đơn đặt mua (`PO`) & phiếu nhập kho (`GRN`) | Cập nhật tồn & giá vốn bình quân gia quyền (`MWAC`)                                                                    | `Planned`                                                      |
| 13  | Quản lý chi phí vận hành & Marketing                              | Nhập liệu chi phí quảng cáo, mặt bằng, vận chuyển phục vụ báo cáo dòng tiền cho `Admin`                                | `Planned`                                                      |

### 2.3 Actor `Admin` _(Chủ cửa hàng — Chỉ xem tổng quan, dòng tiền & lợi nhuận, bỏ duyệt)_

| STT | Tên Oval (Use Case)                                                                                                                | Mô tả phạm vi                                                               | Trạng thái Code                                           |
| :-: | :--------------------------------------------------------------------------------------------------------------------------------- | :-------------------------------------------------------------------------- | :-------------------------------------------------------- |
|  1  | Xem Dashboard tổng quan                                                                                                            | KPI doanh thu, đơn hàng, tồn kho, biểu đồ 7 ngày                            | `Implemented`                                             |
|  2  | Theo dõi dòng tiền & lợi nhuận (`SellerMargin`)                                                                                    | Doanh thu thuần, giá vốn (`COGS`), chi phí, lợi nhuận ròng, biên lãi        | `Planned`                                                 |
|  3  | Theo dõi dòng tiền & hiệu quả chi phí Marketing                                                                                    | Chi phí khuyến mãi/coupon/Flash Sale/quảng cáo so với doanh thu & lợi nhuận | `Planned`                                                 |
|  4  | Xem nhật ký hoạt động (`audit_logs`)                                                                                               | Giám sát toàn bộ lịch sử thao tác nhạy cảm của nhân viên (chỉ đọc)          | `Implemented` (BE `GET /admin/audit-logs`, FE chờ nối UI) |
|  5  | Xem dữ liệu vận hành (sản phẩm, danh mục, thương hiệu, kho, đơn hàng, đổi trả, đánh giá, khách hàng, khuyến mãi, bài viết, banner) | Chế độ **chỉ xem** (`Read-Only`), không thêm/sửa/xóa/ẩn                     | `Implemented` (`WP-RBAC-01` trên `main`)                  |
|  6  | Xem cài đặt cửa hàng (`store_settings`)                                                                                            | Xem cấu hình Single-Vendor, hotline, email                                  | `Implemented` (BE `GET /admin/settings`)                  |
|  7  | Xem trước & xuất báo cáo tài chính/tổng quan (`CSV`/`XLSX`)                                                                        | Xuất số liệu dòng tiền, lợi nhuận, tồn kho                                  | `Planned`                                                 |

> **Đã loại bỏ khỏi Actor `Admin`:** Toàn bộ các oval **Phê duyệt** (duyệt đơn/PO/kiểm kê/refund/bán dưới vốn) và mọi oval **Quản lý / Xử lý** trực tiếp (`CRUD` sản phẩm, đơn hàng, kho, khuyến mãi).

---

## 3. Core Use Case Specifications

### UC-01: Đặt hàng (Không đăng nhập / Có tài khoản) & Đồng bộ giỏ hàng

1. **ID:** `UC-01` | **Name:** Đồng bộ giỏ hàng & Đặt hàng (Cart Merge & Checkout)
2. **Primary Actor:** `Khách hàng` | **Supporting:** `SePay VietQR` / `VNPay`
3. **Description:** Cho phép `Khách hàng` mua hàng bằng 2 luồng (điền thông tin không cần đăng nhập hoặc dùng tài khoản thành viên đã gộp giỏ), áp dụng ưu đãi đúng đối tượng, lưu thông tin phục vụ tra cứu/bảo hành và tạo đơn hàng nguyên tử kèm `InventoryLog`.
4. **Preconditions:** Sản phẩm `ACTIVE`, danh mục `isActive`, thương hiệu active/null, `stockQuantity >= quantity`.
5. **Trigger:** Khách bấm "Đặt hàng" trên `CheckoutPage` hoặc đăng nhập kèm `guestSessionId`.
6. **Main Success Scenario:**
   1. _(Nếu đăng nhập)_ `POST /api/v1/cart/merge` khóa giỏ khách/giỏ user và sản phẩm, cộng dồn số lượng giới hạn theo tồn kho, xóa giỏ khách.
   2. `Khách hàng` điền thông tin người nhận (chuẩn hóa địa chỉ hành chính Việt Nam), chọn `COD` hoặc `VietQR` / `VNPay`.
   3. _(Nếu có tài khoản)_ Áp dụng **mã ưu đãi riêng (`%` hoặc tiền mặt)**. _(Nếu không đăng nhập)_ Vẫn đặt hàng bình thường, **không tích điểm**; thông tin liên hệ/đơn hàng được lưu để tra cứu và xác thực bảo hành.
   4. `POST /api/v1/orders` tính phí ship (`0` nếu `subtotal >= 500,000` else `30,000`), trừ `stockQuantity` nguyên tử, tạo `Order` + `OrderItem`s + `InventoryLog` (`SALE`), xóa sản phẩm đã đặt khỏi giỏ.
7. **Alternative Flows:** Thanh toán VietQR hiển thị mã QR VietinBank và xác nhận tự động qua webhook SePay (`d29e72a`); luồng VNPay Backend qua `POST /payment/vnpay/create-url` & `GET /payment/vnpay/callback`.
8. **Exception Flows:** Tài khoản `ADMIN`/`STAFF` tự đặt mua -> chặn ở checkout; hết hàng -> rollback `409`/`400`; coupon hết hạn/sai điều kiện -> bỏ qua/báo lỗi.
9. **Postconditions:** `Order` lưu vào DB (`PENDING`), lưu thông tin khách để tra cứu đơn & bảo hành, `stockQuantity` giảm, `InventoryLog` được ghi.
10. **Business Rules:** Single-vendor order; không âm kho; `FlashSaleItem` price chờ tích hợp vào `OrderService` (Sprint 1).
11. **Related Entities:** `Cart`, `CartItem`, `Product`, `Coupon`, `Order`, `OrderItem`, `InventoryLog`.
12. **Related Endpoints:** `POST /cart/merge`, `POST /orders`, `POST /marketing/coupons/validate`, `POST /payment/sepay/webhook`, `POST /payment/vnpay/create-url`.
13. **Status:** **Implemented** (Cart Merge, Guest Checkout, COD, SePay VietQR); **Partial** (VNPay FE & Flash Sale pricing).

### UC-02: PC Builder & Hardware Compatibility Check

1. **ID:** `UC-02` | **Name:** Xây dựng cấu hình PC & Kiểm tra tương thích
2. **Primary Actor:** `Khách hàng`
3. **Description:** Chọn linh kiện qua 12 khe phần cứng, kiểm tra 9 luật tương thích, ước tính công suất PSU và thêm các món còn bán vào giỏ.
4. **Preconditions:** Catalog có linh kiện phần cứng đang `ACTIVE` kèm JSON `specs`.
5. **Trigger:** Người dùng mở `/pc-builder` hoặc `/build-pc`.
6. **Main Success Scenario:** Chọn chế độ (`build_full`/`upgrade`/`prebuilt`), chọn linh kiện, chạy 9 luật tương thích (Socket CPU–Mainboard, RAM–Mainboard DDR, CPU–RAM, Cooler–CPU socket, VGA–Case length, Mainboard–Case form factor, Cooler–Case clearance, PSU–Case length, PSU wattage), bấm "Thêm tất cả vào giỏ".
7. **Alternative Flows:** Đánh dấu "Đã có linh kiện" (`isOwned`) — _Lưu ý:_ hiện bỏ qua khỏi phép kiểm tra tương thích.
8. **Exception Flows:** Cặp không tương thích hiện cảnh báo; sản phẩm hết hàng không được thêm vào giỏ.
9. **Postconditions:** Cấu hình lưu `localStorage` (`nexora_pc_config`); sản phẩm khả dụng được thêm vào giỏ.
10. **Related Entities:** `Product`, `Category`, `Cart`, `CartItem`.
11. **Related Endpoints:** `GET /catalog/products`, `POST /cart/items`.
12. **Status:** **Implemented**.

### UC-03: AI Hardware Advisory & Comparison

1. **ID:** `UC-03` | **Name:** Tư vấn cấu hình AI & So sánh sản phẩm
2. **Primary Actor:** `Khách hàng` | **Supporting:** Google Gemini 1.5 Flash (optional)
3. **Description:** Hỗ trợ quyết định mua qua Chatbot nổi, Khảo sát AI 5 bước, Hỏi đáp AI sản phẩm và So sánh cùng danh mục.
4. **Main Success Scenario:**
   - Chatbot (`POST /ai/chatbot/query`): Nhận diện chính sách -> tìm kiếm DB -> Gemini (timeout 4s) -> phản hồi dự phòng.
   - Survey (`POST /ai/assistant/survey`): Chấm điểm thang 100 (`nexora_scoring_v2`) trả 3 gợi ý (`BEST_MATCH`, `BEST_VALUE`, `TOP_PERFORMANCE`) và ghi `ai_assistant_logs`.
   - Product Chat (`POST /ai/product-chat`): Gemini hoặc mẫu câu theo từ khóa, ghi `product_ai_chat_histories`.
   - Compare (`ComparePage.tsx`): Chọn 2–4 sản phẩm cùng danh mục, chạy `rankComparedProducts` (`@nexora/shared`).
5. **Exception Flows:** Khác danh mục trong Compare -> báo lỗi Category Lock; Gemini timeout/thiếu key -> fallback nội bộ.
6. **Related Entities:** `Product`, `AiAssistantLog`, `ProductAiChatHistory`.
7. **Related Endpoints:** `POST /ai/chatbot/query`, `POST /ai/assistant/survey`, `POST /ai/compare` (FE chưa nối), `POST /ai/product-chat`.
8. **Status:** **Implemented** (Chatbot, Survey, Product Chat); **Partial** (Compare FE/BE chưa nối).

### UC-04: Verified Purchase Product Review

1. **ID:** `UC-04` | **Name:** Đánh giá sản phẩm đã mua
2. **Primary Actor:** `Khách hàng` (chỉ tài khoản đã mua & nhận hàng); kiểm duyệt bởi `Nhân viên` (`STAFF`)
3. **Description:** Cho phép khách đã nhận hàng (`DELIVERED`) gửi 1 đánh giá sao/nhận xét cho mỗi sản phẩm.
4. **Main Success Scenario:** `GET /catalog/products/:id/reviews/eligibility` xác nhận đơn `DELIVERED`; `POST /catalog/products/:id/reviews` upsert đánh giá (`isVerifiedPurchase: true`) với xử lý đồng thời `P2002`.
5. **Exception Flows:** Chưa mua / chưa giao -> `403 VERIFIED_PURCHASE_REQUIRED`.
6. **Related Entities:** `Review`, `Order`, `OrderItem`, `Product`.
7. **Related Endpoints:** `GET/POST /catalog/products/:id/reviews`, `PUT/DELETE /catalog/reviews/:id`, `PATCH /admin/reviews/:id/status`.
8. **Status:** **Implemented**.

### UC-05: Yêu cầu đổi trả / bảo hành (`RMA`) & Xử lý bởi Nhân viên

1. **ID:** `UC-05` | **Name:** Yêu cầu đổi trả hàng & Xử lý RMA
2. **Primary Actor:** `Khách hàng` (tạo/theo dõi), `Nhân viên` (`STAFF` — xử lý vận hành); `Admin` chỉ xem
3. **Description:** `Khách hàng` gửi yêu cầu đổi trả trong vòng 7 ngày kể từ `deliveredAt`; `Nhân viên` xử lý chuyển trạng thái và hoàn kho nếu hàng còn bán được. _(Riêng đơn mua không đăng nhập vẫn lưu thông tin khách để phục vụ đối chiếu bảo hành sản phẩm/công ty theo chính sách công ty.)_
4. **Main Success Scenario:**
   1. `POST /profile/returns` kiểm tra đơn `DELIVERED`, `<= 7` ngày, số lượng hợp lệ, tạo `ReturnRequest` (`PENDING`), `ReturnItem`s, `ReturnAuditLog`, `Notification`.
   2. `PATCH /admin/returns/:id/status` (bởi `STAFF`) khóa bản ghi `FOR UPDATE`, chuyển trạng thái `PENDING -> APPROVED/REJECTED -> PROCESSING -> COMPLETED`, cập nhật `isResellable`, cộng lại `stockQuantity` + ghi `InventoryLog` (`RETURN`) khi `COMPLETED` nếu `isResellable`.
5. **Exception Flows:** Quá 7 ngày / vượt số lượng -> `400`; chuyển sai trạng thái -> `400`; `REJECTED` thiếu lý do -> `400`; `ADMIN` gọi mutation -> `403 ADMIN_READ_ONLY`.
6. **Related Entities:** `ReturnRequest`, `ReturnItem`, `ReturnAuditLog`, `Order`, `Product`, `InventoryLog`, `Notification`.
7. **Related Endpoints:** `GET/POST /profile/returns*`, `GET/PATCH /admin/returns*`.
8. **Status:** **Implemented** (BE, Customer UI & route `/admin/returns` trên `main`); **Planned** (tra cứu bảo hành tự động theo thông tin đơn/Serial cho khách mua không đăng nhập).

---

## 4. Reconstructed Use Case Diagram (3 Actors — Updated 28/12/2026)

### 4.1 Overall Use Case Diagram

```mermaid
flowchart LR
    Customer["Khách hàng (Gộp không đăng nhập + có tài khoản)"]
    Staff["Nhân viên (1 role vận hành — STAFF)"]
    Admin["Admin (Chủ cửa hàng — Chỉ xem, bỏ duyệt)"]

    subgraph Storefront["Phân hệ Khách hàng (Storefront)"]
        UC_Browse["Xem, Tìm kiếm, Lọc & Sắp xếp SP"]
        UC_PC["Xây dựng cấu hình PC (9 luật tương thích)"]
        UC_AI["AI Chatbot, Khảo sát 5 bước & So sánh SP"]
        UC_Cart["Quản lý giỏ hàng & Gộp giỏ"]
        UC_GuestBuy["Đặt hàng không cần đăng nhập (điền thông tin, không tích điểm)"]
        UC_Track["Tra cứu đơn hàng & Bảo hành SP/công ty"]
        UC_Auth["Đăng ký / Đăng nhập / Email OTP / Khôi phục MK"]
        UC_MemberPromo["Áp dụng ưu đãi riêng (giảm % / tiền mặt)"]
        UC_Member["Hồ sơ, Sổ địa chỉ, Wishlist, Hủy đơn, Thông báo"]
        UC_Review["Đánh giá SP (Verified Purchase)"]
        UC_RMA["Gửi & theo dõi đổi trả (RMA 7 ngày)"]
    end

    subgraph Ops["Phân hệ Vận hành (Nhân viên — STAFF)"]
        UC_S_Catalog["Quản lý SP, Danh mục, Thương hiệu (ẩn/hiện)"]
        UC_S_Inv["Quản lý tồn kho & Nhật ký nhập/xuất"]
        UC_S_Ord["Xử lý đơn hàng, Vận đơn & Đổi trả RMA"]
        UC_S_Mkt["Quản lý Coupon, Flash Sale, Banner, Tin tức"]
        UC_S_Support["Kiểm duyệt đánh giá & Hỗ trợ khách hàng"]
        UC_S_Plan["[PLANNED] NCC, PO, GRN, MWAC & Nhập chi phí"]
    end

    subgraph Owner["Phân hệ Giám sát & Dòng tiền (Admin — Read-Only)"]
        UC_A_Dash["Xem Dashboard tổng quan"]
        UC_A_Cash["Theo dõi dòng tiền & lợi nhuận (SellerMargin)"]
        UC_A_MktCash["Theo dõi dòng tiền & hiệu quả chi phí Marketing"]
        UC_A_Audit["Xem nhật ký hoạt động (audit_logs)"]
        UC_A_View["Xem dữ liệu vận hành & cài đặt (Chỉ xem)"]
        UC_A_Export["[PLANNED] Xuất báo cáo tài chính/tổng quan"]
    end

    Customer --> UC_Browse & UC_PC & UC_AI & UC_Cart & UC_GuestBuy & UC_Track
    Customer --> UC_Auth & UC_MemberPromo & UC_Member & UC_Review & UC_RMA

    Staff --> UC_S_Catalog & UC_S_Inv & UC_S_Ord & UC_S_Mkt & UC_S_Support
    Staff -.-> UC_S_Plan

    Admin --> UC_A_Dash & UC_A_Cash & UC_A_MktCash & UC_A_Audit & UC_A_View
    Admin -.-> UC_A_Export
```
