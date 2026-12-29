# WP-DOC-ARCH-02 — Use Case B (STAFF & ADMIN) Update

- **Branch:** `feat/wp-rbac-01-admin-readonly`
- **Official Roles:** `CUSTOMER`, `STAFF` (Nhân viên vận hành), `ADMIN` (Chủ cửa hàng — Read-Only). `GUEST` is an unauthenticated visitor.

## Ghi chú về phân quyền:

- ADMIN (Chủ cửa hàng): Chỉ được xem dữ liệu, thống kê, báo cáo và lịch sử. Không được thêm, sửa, xóa, ẩn/hiện hoặc xử lý nghiệp vụ.
- STAFF (Nhân viên): Thực hiện các nghiệp vụ vận hành cửa hàng, bao gồm xem, thêm, sửa, xử lý và ẩn/hiện dữ liệu theo quyền được cấp.
- Quản lý dữ liệu: Ưu tiên ẩn/hiện (Soft Delete) thay vì xóa cứng (Hard Delete) đối với dữ liệu nghiệp vụ cần lưu lịch sử và phục vụ đối soát.
- Bảo mật: Backend/API phải kiểm tra quyền truy cập. Không chỉ ẩn nút hoặc chức năng trên giao diện.

## Summary of Actors & Status

- **STAFF (Nhân viên vận hành):** Thực hiện quản lý sản phẩm, danh mục, thương hiệu, Flash Sale, mã giảm giá, bài viết, Banner, đơn hàng, tồn kho, đánh giá, đổi trả/hoàn tiền, và xem danh sách khách hàng (`VERIFIED IMPLEMENTED`); NCC/đơn đặt mua/nhập kho/chi phí vận hành (`PLANNED / APPROVED TARGET`).
- **ADMIN (Chủ cửa hàng):** Toàn bộ các Use Case dạng **`Xem ...`** (Tổng quan, Doanh thu/lợi nhuận, Sản phẩm, Danh mục, Thương hiệu, Flash Sale, Đơn hàng, Đổi trả, Đánh giá, Mã giảm giá, Bài viết, Banner, Khách hàng, Tồn kho, Báo cáo & Nhật ký `audit_logs`). Không nối `ADMIN` vào bất kỳ Use Case `Quản lý ...` hay `Xử lý ...` nào.
- **Precondition chung:** `Người dùng đã đăng nhập và được xác thực` (không lặp `<<include>> Đăng nhập` trên mọi use case).
