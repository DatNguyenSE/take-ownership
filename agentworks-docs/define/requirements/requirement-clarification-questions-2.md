# Câu hỏi làm rõ, vòng 2: website trao đổi ảnh bằng ShareCoin

Các câu trả lời trong chat lúc 2026-12-05T14:06Z đã được ghi vào `requirement-clarification-questions.md`. Còn 3 việc cần chốt trước khi viết `requirements.md`.

Ghi chữ cái bạn chọn sau mỗi `[Response]:`. Xong thì nhắn "xong" trong chat.

## Điều rút ra từ các câu trả lời

Mọi ảnh giá 1 ShareCoin, và mỗi tài khoản chỉ mua một ảnh một lần. Vì vậy với mỗi ảnh: số lượt mua = số người mua = tổng ShareCoin người bán đã nhận. Trong giỏ, mỗi ảnh luôn có số lượng 1, nên giỏ chỉ có thêm và xóa ảnh, không có ô đổi số lượng.

## Chỗ chưa rõ 1: Hiện người mua trên trang ảnh
Bạn muốn trang ảnh ghi rõ người mua. Tài khoản chỉ có email (không có tên hiển thị), nên người mua sẽ hiện bằng email. Nếu hiện đủ email cho mọi người xem, ai vào trang cũng lấy được email của người khác.

### Clarification Question 1
Trang ảnh hiện người mua thế nào?

A) Mọi người thấy tổng ShareCoin và danh sách người mua với email che bớt, ví dụ `an***@gmail.com`. Người bán (trong "Gian hàng của tôi") và admin thấy email đầy đủ.

B) Mọi người thấy tổng ShareCoin và danh sách người mua với email đầy đủ

C) Mọi người chỉ thấy tổng ShareCoin. Danh sách người mua chỉ người bán và admin thấy.

X) Other (please describe after [Response]: tag below)

[Response]: A (chat: "ok", hiểu là đồng ý với đề xuất A)

## Chỗ chưa rõ 2: Trang thanh toán
Đề gốc bắt khách nhập họ tên, số điện thoại, email, địa chỉ. Ở đây người mua đã đăng nhập và ảnh là ảnh số, nên không cần địa chỉ.

### Clarification Question 2
Trang thanh toán có gì?

A) Danh sách ảnh trong giỏ, tổng ShareCoin, số dư hiện tại và số dư sau khi mua, nút "Thanh toán". Không có ô nhập. Thiếu ShareCoin thì báo lỗi và không tạo đơn. Xong thì trang xác nhận hiện mã đơn và tổng ShareCoin.

B) Như A, cộng một ô ghi chú không bắt buộc

X) Other (please describe after [Response]: tag below)

[Response]: A (chat: "ok", hiểu là đồng ý với lựa chọn A)

## Câu 3: 14 câu còn trống trong file đầu
Trong `requirement-verification-questions.md` còn trống các câu 1, 2, 3, 8, 10 đến 19. Để bạn đỡ phải trả lời từng câu, đây là lựa chọn tôi đề xuất:

| Câu | Đề xuất | Lý do |
|---|---|---|
| 1. Tên đồng tiền | A) ShareCoin | Tên bạn đã dùng |
| 2. Tên website | A) ShareShot | Ngắn, hợp với ShareCoin |
| 3. Thể loại | A) Vô tri, Thiên nhiên, Văn phòng, Đồ ăn | Đúng 4 thể loại bạn kể |
| 8. Thêm ShareCoin | A) Chỉ bằng cách bán ảnh | Đơn giản nhất |
| 10. Bảo vệ admin | B) Một tài khoản admin riêng, tạo sẵn khi seed, đăng nhập bằng mật khẩu. Email và mật khẩu ghi trong `SUBMISSION.md` | Đã có đăng nhập, dùng lại luôn |
| 11. Xem trước | B) Ai cũng xem ảnh như nhau. Mua rồi mới có nút tải về và trang "Ảnh của tôi" | Làm watermark tốn thêm thời gian |
| 12. Đưa ảnh lên | A) Upload JPG hoặc PNG tối đa 5 MB, lưu trên đĩa | Người dùng cần đăng bán ảnh của họ. Dán link thì app cần mạng mới chạy |
| 13. Ảnh mẫu | B) Tôi tải ảnh có giấy phép từ Wikimedia Commons, ghi tác giả và giấy phép từng ảnh | Tôi không lưu được ảnh trong chat. Ảnh của bạn có thể upload sau khi app chạy |
| 14. Số ảnh mẫu | A) 8 ảnh, mỗi thể loại 2 ảnh | Đủ để thử tìm và lọc, ít ảnh phải ghi nguồn |
| 15. Chủ ảnh mẫu | B) Chia cho 2 tài khoản người bán mẫu | Thấy được ShareCoin chuyển giữa người dùng |
| 16. Admin quản lý | B) Ảnh, đơn hàng, danh sách tài khoản và số dư | Đủ phần Quản trị, thấy được ShareCoin |
| 17. Thời gian | A) 90 phút, chỉ làm phần bắt buộc | Bạn nói thời gian ngắn |
| 18. App đang có | A) Thay hẳn bằng app ảnh, giữ bốn lệnh npm, cấu trúc, cách test, màu và font | Không cần hai app |
| 19. Độ chi tiết | A) Lean | Như README gợi ý |

### Clarification Question 3
Dùng các đề xuất trên cho 14 câu còn trống không?

A) Dùng hết các đề xuất

B) Dùng các đề xuất, trừ vài câu tôi ghi sau [Response]: (ví dụ "B, câu 14 chọn C")

C) Không, tôi tự trả lời trong `requirement-verification-questions.md`

X) Other (please describe after [Response]: tag below)

[Response]: A (chat: "A")
