# Requirements: ShareShot, trao đổi ảnh bằng ShareCoin

Detail level: Lean. Bản này thay cho requirements của app Watch & Build Party (buổi sáng). Bản cũ còn trong git ở commit `d49d4bc`.

Nguồn: tin nhắn của người dùng trong `agentworks-docs/audit.md`, và câu trả lời trong `requirement-verification-questions.md`, `requirement-clarification-questions.md`, `requirement-clarification-questions-2.md`.

## Intent check

- **User request**: website bán ảnh đẹp theo vài thể loại. Thanh toán bằng đồng riêng của site là ShareCoin, không dùng tiền thật. Mỗi tài khoản mới được 100 ShareCoin. Ai cũng đăng bán được. Vẫn theo khung chấm điểm của challenge: cửa hàng, giỏ hàng và thanh toán, quản trị, dữ liệu, test, giao diện, bốn lệnh npm, tài liệu và commit.
- **Request type**: Enhancement của repo brownfield. Đổi đề trên stack và cấu trúc đang có.
- **Scope estimate**: System-wide. Thay backend, frontend, dữ liệu mẫu và test.
- **Complexity estimate**: Moderate. Phần mới là tài khoản, số dư ShareCoin, chuyển ShareCoin giữa người dùng và upload ảnh.

## Quyết định đã chốt

| Chủ đề | Quyết định | Nguồn |
|---|---|---|
| Tên | Website **ShareShot**, đồng tiền **ShareCoin** | Q1 A, Q2 A |
| Thể loại | Vô tri, Thiên nhiên, Văn phòng, Đồ ăn | Q3 A |
| Ai đăng bán | Mọi tài khoản, trong khu **"Gian hàng của tôi"** | Q4 B, C5 |
| Số lần bán | Không giới hạn | Q5 |
| Giá | Mọi ảnh 1 ShareCoin, người bán không đặt giá | Q6, C1 A |
| Phí | Không có | Q7 A |
| ShareCoin sau khi bán | Vào số dư người bán. Trang ảnh ghi tổng ShareCoin và người mua | C2 A |
| Mua lại | Mỗi tài khoản mua một ảnh một lần | C3 A |
| Ảnh của mình | Không mua được | C4 A |
| Thêm ShareCoin | Chỉ bằng cách bán ảnh | Q8 A |
| Đăng nhập | Email và mật khẩu, kiểm tra sơ sơ | Q9 A, C6 B |
| Admin | Một tài khoản admin tạo sẵn khi seed | Q10 B |
| Xem ảnh | Ai cũng xem như nhau, mua rồi có nút tải về và trang "Ảnh của tôi" | Q11 B |
| Đưa ảnh lên | Upload JPG hoặc PNG tối đa 5 MB, lưu trên đĩa | Q12 A |
| Ảnh mẫu | 8 ảnh có giấy phép từ Wikimedia Commons, mỗi thể loại 2 ảnh, có ghi công | Q13 B, Q14 A |
| Chủ ảnh mẫu | 2 tài khoản người bán mẫu | Q15 B |
| Admin quản lý | Ảnh, đơn hàng, tài khoản và số dư | Q16 B |
| Người mua hiện công khai | Email che bớt, ví dụ `an***@gmail.com`. Người bán và admin thấy đủ | Vòng 2 C1 A |
| Thanh toán | Không có ô nhập, chỉ xác nhận | Vòng 2 C2 A |
| Phạm vi | 90 phút, chỉ phần bắt buộc | Q17 A |
| App cũ | Thay hẳn, giữ bốn lệnh npm, cấu trúc, cách test, màu và font | Q18 A |
| Addon | Security Essentials và Property Testing đều tắt | Q20 B, Q21 C |

Hệ quả: với mỗi ảnh, số lượt mua = số người mua = tổng ShareCoin người bán nhận từ ảnh đó. Trong giỏ, mỗi ảnh có số lượng 1.

## Yêu cầu chức năng

### Tài khoản

- **FR-1 Đăng ký**: email và mật khẩu đều bắt buộc. Email phải đúng dạng `ten@domain.com` và chưa ai dùng (không phân biệt hoa thường). Ô trống hoặc sai thì báo lỗi ngay dưới ô và không lưu gì. Tài khoản mới có 100 ShareCoin và được đăng nhập luôn.
- **FR-2 Đăng nhập và đăng xuất**: bằng email và mật khẩu. Sai thì báo "Email hoặc mật khẩu không đúng". Tải lại trang vẫn còn đăng nhập.
- **FR-3 Header**: luôn hiện tên site, số ảnh trong giỏ, số dư ShareCoin và email của người đang đăng nhập, hoặc nút Đăng nhập và Đăng ký khi chưa đăng nhập.

### Cửa hàng

- **FR-4 Trang chủ**: lưới ảnh, mỗi ảnh có hình, tên, nhãn thể loại, giá "1 ShareCoin", người bán (email che bớt) và số lượt mua. Tìm theo tên ảnh, không phân biệt hoa thường. Lọc theo thể loại. Ảnh của người đang xem ghi "Ảnh của bạn", ảnh đã mua ghi "Đã mua".
- **FR-5 Trang ảnh**: hình lớn, tên, mô tả, thể loại, giá, người bán, tổng ShareCoin đã nhận và danh sách người mua (email che bớt). Nút "Thêm vào giỏ", hoặc "Tải về" nếu đã mua, hoặc nhãn "Ảnh của bạn", hoặc "Đăng nhập để mua" nếu chưa đăng nhập.
- Ai cũng xem được cửa hàng mà không cần đăng nhập. Muốn thêm vào giỏ thì phải đăng nhập.

### Giỏ hàng và thanh toán

- **FR-6 Giỏ hàng**: danh sách ảnh trong giỏ, xóa từng ảnh, tổng ShareCoin, số dư hiện tại. Một ảnh chỉ nằm trong giỏ một lần. Giỏ còn nguyên sau khi tải lại trang.
- **FR-7 Thanh toán**: hiện ảnh trong giỏ, tổng ShareCoin, số dư hiện tại và số dư sau khi mua, nút "Thanh toán". Không có ô nhập. Khi thiếu ShareCoin, giỏ trống, hoặc trong giỏ có ảnh của mình, ảnh đã mua hay ảnh đã bị ẩn, server báo lỗi rõ ràng và không tạo đơn.
- **FR-8 Xác nhận**: mã đơn (dạng `SS-000001`), tổng ShareCoin, số dư mới, các ảnh vừa mua kèm nút tải về. Giỏ được làm trống.
- **FR-9 Ảnh của tôi**: các ảnh đã mua, mới nhất trước, có nút tải về.

### Gian hàng của tôi

- **FR-10 Đăng bán**: upload file JPG hoặc PNG tối đa 5 MB, nhập tên (bắt buộc), chọn thể loại (bắt buộc), mô tả (không bắt buộc). Giá luôn là 1 ShareCoin. Ảnh hiện trong cửa hàng ngay.
- **FR-11 Ảnh đã đăng**: danh sách ảnh của mình với số lượt mua, tổng ShareCoin và email đầy đủ của người mua. Tổng ShareCoin đã nhận từ mọi ảnh.

### Quản trị

Chỉ tài khoản admin vào được. Tài khoản khác vào trang admin thì thấy "Bạn không có quyền xem trang này", và API admin trả 403.

- **FR-12 Ảnh**: bảng ảnh với hình nhỏ, tên, thể loại, người bán, số lượt mua, tổng ShareCoin, trạng thái hiện hay ẩn. Thêm ảnh (upload như FR-10, admin là người bán) và sửa tên, thể loại, mô tả, hiện hay ẩn. Ảnh ẩn không hiện trong cửa hàng và không mua được, nhưng người đã mua vẫn tải về được.
- **FR-13 Đơn hàng**: bảng đơn, mới nhất trước, với mã đơn, người mua, số ảnh, tổng ShareCoin, ngày tạo.
- **FR-14 Tài khoản**: bảng tài khoản với email, số dư, số ảnh đã đăng, số ảnh đã mua, có phải admin không.

## Quy tắc (có pytest test)

- **R-1**: tài khoản mới có đúng 100 ShareCoin.
- **R-2**: mỗi ảnh giá 1 ShareCoin. Tổng đơn bằng số ảnh trong đơn. Server tự tính, không tin số từ trình duyệt.
- **R-3**: không mua được ảnh của mình, ảnh đã mua, ảnh bị ẩn, ảnh trùng trong cùng một đơn, hoặc đơn trống.
- **R-4**: số dư phải đủ trả tổng đơn. Số dư không bao giờ âm.
- **R-5**: ShareCoin không tự sinh ra hay mất đi khi mua: người mua bị trừ N, các người bán được cộng tổng N. Số lượt mua của ảnh luôn bằng số người mua và bằng tổng ShareCoin ảnh đó đã nhận.
- **R-6**: kiểm tra quy tắc, trừ và cộng số dư, lưu đơn và các dòng đơn chạy trong một transaction. Lỗi thì không có gì thay đổi.
- **R-7**: email là duy nhất, không phân biệt hoa thường.
- **R-8**: chỉ nhận file JPG hoặc PNG tối đa 5 MB. Server kiểm tra nội dung file, không chỉ đuôi file.

## Dữ liệu mẫu

- `backend/sample_data.json`: 1 tài khoản admin, 2 tài khoản người bán mẫu (mỗi tài khoản 100 ShareCoin), 8 ảnh (mỗi thể loại 2 ảnh, mỗi người bán 4 ảnh) với tên và mô tả tiếng Việt. Không có đơn hàng.
- File ảnh mẫu trong `backend/sample_images/`, kèm `CREDITS.md` ghi tác giả, giấy phép và link gốc của từng ảnh.
- Email và mật khẩu của các tài khoản mẫu ghi trong `SUBMISSION.md`.
- `npm run seed` đưa về dữ liệu mẫu: xóa mọi đơn, mọi tài khoản và ảnh mới, kể cả file đã upload.

## Yêu cầu phi chức năng

- **Stack và lệnh**: theo `docs/TECH_STACK.md` và bốn lệnh `npm install`, `npm run dev`, `npm run seed`, `npm test`. Python qua `uv run`. Dữ liệu trong một file SQLite qua SQLAlchemy Core, không viết SQL thô.
- **Lưu trữ**: mọi thay đổi còn sau khi khởi động lại. File upload lưu trong thư mục được gitignore.
- **Offline**: app chạy không cần mạng, trừ font từ Google Fonts. Ảnh được phục vụ từ backend.
- **Test**: Vitest, pytest (có test cho R-1 đến R-8), một Playwright test đi từ đăng ký, thêm vào giỏ, thanh toán đến mã đơn. Test dùng database và thư mục upload riêng.
- **Console**: không có lỗi trong console của trình duyệt.
- **Giao diện**: theo màu, font, bề mặt và giọng văn của `docs/BRAND.md`, đổi tên thành ShareShot. Nhãn tiếng Việt, ngắn. ShareCoin luôn ghi kèm đơn vị, ví dụ "1 ShareCoin".
- **Riêng tư**: trang công khai chỉ hiện email đã che bớt.
- **Mật khẩu**: lưu dạng băm bằng thư viện chuẩn của Python, dù addon bảo mật đã tắt.
- **Steering**: viết lại `.kiro/steering/product.md`, `tech.md`, `structure.md` cho đề mới. Không sửa `docs/` và `seed/`.

## Không làm

Tiền thật, nạp ShareCoin, xác minh email, quên mật khẩu, watermark, hoàn đơn, xóa ảnh, đổi giá, dark mode, giao diện điện thoại, triển khai lên server.

## Tiêu chí thành công

1. `npm install` rồi `npm run dev` chạy app. Trang chủ hiện 8 ảnh mẫu với đúng hình, tên, thể loại, giá và người bán.
2. Tìm theo tên và lọc theo thể loại cho đúng kết quả.
3. Người dùng đăng ký, có 100 ShareCoin, thêm ảnh vào giỏ, thanh toán và thấy mã đơn. Số dư người mua giảm, số dư người bán tăng, số lượt mua của ảnh tăng, đơn hiện trong admin.
4. Không mua được khi thiếu ShareCoin, ảnh của mình hoặc ảnh đã mua.
5. Người dùng đăng bán ảnh trong "Gian hàng của tôi" và admin thêm, sửa ảnh. Cửa hàng hiện thay đổi ngay.
6. Mọi thay đổi còn sau khi khởi động lại. `npm run seed` đưa về dữ liệu mẫu.
7. `npm test` chạy qua, có test cho số dư, mua trùng và mua ảnh của mình. Console không có lỗi.
8. Giao diện theo `docs/BRAND.md` với tên ShareShot.

## Tóm tắt

ShareShot là cửa hàng ảnh trả bằng ShareCoin, có tài khoản email và mật khẩu, mỗi tài khoản mới 100 ShareCoin. Mỗi ảnh giá 1 ShareCoin, mỗi người mua một lần, ShareCoin chuyển sang người bán trong một transaction. Mọi người đăng bán trong "Gian hàng của tôi". Admin quản lý ảnh, đơn và tài khoản. Phạm vi là phần bắt buộc trong 90 phút, trên stack và bốn lệnh npm đang có.
