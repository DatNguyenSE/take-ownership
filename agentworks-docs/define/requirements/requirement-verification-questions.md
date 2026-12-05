# Câu hỏi làm rõ yêu cầu: website trao đổi ảnh bằng ShareCoin

Ghi chữ cái bạn chọn sau mỗi `[Response]:`. Nếu không có lựa chọn nào hợp, chọn lựa chọn cuối (Other) và viết ý của bạn ngay sau `[Response]:`. Xong thì nhắn "xong" trong chat.

## Những gì tôi đã hiểu

- Website bán ảnh đẹp, chia theo vài thể loại chính, ví dụ ảnh vô tri, thiên nhiên, văn phòng, đồ ăn.
- Không mua bằng tiền thật. Ảnh được báo giá bằng một đồng riêng của site, tạm gọi là ShareCoin.
- Mỗi tài khoản mới được tặng 100 ShareCoin.
- Ảnh mẫu có giá từ 1 đến 4 ShareCoin.
- Người dùng trao đổi ảnh với nhau, và người bán tự báo giá.
- Vẫn theo khung chấm điểm: cửa hàng, giỏ hàng và thanh toán, quản trị, dữ liệu, test, giao diện, tài liệu, commit, bốn lệnh npm.

---

## Phần 1: Tên gọi và thể loại

## Question 1
Đồng tiền của site tên là gì?

A) ShareCoin

B) Xu Ảnh

C) SnapCoin

X) Other (please describe after [Response]: tag below)

[Response]: A (đề xuất của agent, người dùng chấp nhận ở vòng 2, câu 3: "A")

## Question 2
Website tên là gì?

A) ShareShot

B) Góc Ảnh

C) PhotoSwap

X) Other (please describe after [Response]: tag below)

[Response]: A (đề xuất của agent, người dùng chấp nhận ở vòng 2, câu 3: "A")

## Question 3
Site có những thể loại ảnh nào?

A) 4 thể loại: Vô tri, Thiên nhiên, Văn phòng, Đồ ăn

B) 3 thể loại: Thiên nhiên, Văn phòng, Đồ ăn

C) 5 thể loại: Vô tri, Thiên nhiên, Văn phòng, Đồ ăn, Đường phố

X) Other (please describe after [Response]: tag below)

[Response]: A (đề xuất của agent, người dùng chấp nhận ở vòng 2, câu 3: "A")

---

## Phần 2: Ai bán, ai mua

## Question 4
Ai được đăng bán ảnh?

A) Chỉ admin của site đăng ảnh. Người dùng chỉ mua.

B) Mọi tài khoản đều đăng bán được. ShareCoin của người mua chuyển sang người bán.

C) Mọi tài khoản đều đăng được, nhưng ảnh phải được admin duyệt rồi mới hiện trên site.

X) Other (please describe after [Response]: tag below)

[Response]: B (trả lời trong chat lúc 13:11Z: "mỗi được đều có phần spacetrade hoặc khu gì đó để đăng bán". Tên khu đăng bán: xem câu làm rõ 5)

## Question 5
Một tấm ảnh bán được bao nhiêu lần? (Câu này thay cho quy tắc tồn kho của đề gốc.)

A) Bán không giới hạn, vì là ảnh số. Mỗi tài khoản chỉ mua một tấm một lần.

B) Người bán đặt số bản, ví dụ 5 bản. Bán hết thì ảnh ghi "Hết bản".

C) Mỗi ảnh chỉ có 1 bản. Mua xong thì ảnh thuộc về người mua, và người mua có thể bán lại.

X) Other (please describe after [Response]: tag below)

[Response]: X - bán được vô số lần (trả lời trong chat lúc 13:11Z: "mỗi ảnh bán được vô số lần"). Một tài khoản mua cùng một ảnh mấy lần: xem câu làm rõ 3

## Question 6
Người bán được đặt giá trong khoảng nào?

A) Số nguyên từ 1 đến 4 ShareCoin, giống ảnh mẫu

B) Số nguyên từ 1 đến 10 ShareCoin

C) Số nguyên bất kỳ từ 1 trở lên

X) Other (please describe after [Response]: tag below)

[Response]: X - mọi ảnh giá 1 ShareCoin (trả lời trong chat lúc 13:11Z: "chỉ bán 1 sharecoin với 1 ảnh"). Khác với "ảnh mẫu 1-4 sharecoin" lúc trước: xem câu làm rõ 1

## Question 7
Có thu phí giao dịch không? (Câu này thay cho phí giao hàng của đề gốc.)

A) Không thu phí. Người mua trả đúng giá ảnh, người bán nhận đủ.

B) Đơn dưới 5 ShareCoin thì người mua trả thêm 1 ShareCoin phí, từ 5 ShareCoin trở lên thì miễn phí.

C) Mỗi đơn trả thêm 1 ShareCoin phí, bất kể giá trị đơn.

X) Other (please describe after [Response]: tag below)

[Response]: A (trả lời trong chat lúc 13:11Z: "không thu phí giao dịch")

## Question 8
Ngoài 100 ShareCoin lúc tạo tài khoản, người dùng có thêm ShareCoin bằng cách nào?

A) Chỉ bằng cách bán ảnh

B) Bán ảnh, và admin có thể cộng thêm ShareCoin cho một tài khoản

C) Không có cách nào khác. Tiêu hết 100 ShareCoin là thôi.

X) Other (please describe after [Response]: tag below)

[Response]: A (đề xuất của agent, người dùng chấp nhận ở vòng 2, câu 3: "A")

---

## Phần 3: Tài khoản

## Question 9
Người dùng tạo tài khoản và đăng nhập thế nào? (Đề gốc không có đăng nhập, nhưng tặng 100 ShareCoin cho mỗi tài khoản thì cần có tài khoản.)

A) Đăng ký bằng tên, email và mật khẩu. Đăng nhập bằng email và mật khẩu, mật khẩu được lưu dạng mã hóa.

B) Chỉ nhập tên và email, không có mật khẩu. Đủ cho bản demo chạy trên một máy.

C) Không đăng ký. Site có sẵn vài tài khoản mẫu, người dùng chọn một tài khoản ở header để dùng.

X) Other (please describe after [Response]: tag below)

[Response]: A, bản đơn giản (trả lời trong chat lúc 13:11Z: "đăng nhập đơn giảm thôi chứ cần format email + password là được"). Quy tắc mật khẩu: xem câu làm rõ 6

## Question 10
Trang admin được bảo vệ thế nào?

A) Không cần đăng nhập, giống đề gốc

B) Có một tài khoản admin riêng, đăng nhập bằng mật khẩu

C) Một số tài khoản thường được đánh dấu là admin

X) Other (please describe after [Response]: tag below)

[Response]: B (đề xuất của agent, người dùng chấp nhận ở vòng 2, câu 3: "A")

---

## Phần 4: Ảnh

## Question 11
Người mua nhận được gì, và người chưa mua thấy gì?

A) Chưa mua thì chỉ xem ảnh nhỏ có watermark. Mua rồi thì có nút "Tải ảnh gốc" và trang "Ảnh của tôi".

B) Ai cũng xem được ảnh như nhau. Mua rồi mới có nút tải về và trang "Ảnh của tôi".

X) Other (please describe after [Response]: tag below)

[Response]: B (đề xuất của agent, người dùng chấp nhận ở vòng 2, câu 3: "A")

## Question 12
Ảnh mới được đưa lên site bằng cách nào?

A) Upload file JPG hoặc PNG từ máy, tối đa 5 MB, server lưu file trên đĩa

B) Dán đường link tới ảnh có sẵn trên mạng

C) Không upload. Admin chỉ chọn ảnh đã có trong thư mục ảnh mẫu.

X) Other (please describe after [Response]: tag below)

[Response]: A (đề xuất của agent, người dùng chấp nhận ở vòng 2, câu 3: "A")

## Question 13
Ảnh mẫu lấy từ đâu? Lưu ý: tôi không lưu được ảnh đính kèm trong chat thành file, nên nếu dùng ảnh của bạn thì bạn cần copy file vào một thư mục trong repo.

A) Dùng ảnh do bạn chụp, như 3 ảnh vừa gửi (sự kiện AWS, hồ sen, hộp cơm). Bạn copy file vào `backend/sample_images/`.

B) Tôi tìm ảnh miễn phí có giấy phép (Unsplash, Pexels, Wikimedia Commons) và ghi công từng ảnh.

C) Kết hợp: ảnh của bạn cộng ảnh có giấy phép cho đủ số lượng.

X) Other (please describe after [Response]: tag below)

[Response]: B (đề xuất của agent, người dùng chấp nhận ở vòng 2, câu 3: "A")

## Question 14
Có bao nhiêu ảnh mẫu lúc mới chạy?

A) 8 ảnh, mỗi thể loại 2 ảnh

B) 12 ảnh, mỗi thể loại 3 ảnh

C) 16 ảnh, mỗi thể loại 4 ảnh

X) Other (please describe after [Response]: tag below)

[Response]: A (đề xuất của agent, người dùng chấp nhận ở vòng 2, câu 3: "A")

## Question 15
Ảnh mẫu thuộc về ai, tức là ai nhận ShareCoin khi ảnh mẫu được bán?

A) Thuộc về site (tài khoản admin)

B) Chia cho vài tài khoản người bán mẫu, để thấy được ShareCoin chuyển giữa người dùng

X) Other (please describe after [Response]: tag below)

[Response]: B (đề xuất của agent, người dùng chấp nhận ở vòng 2, câu 3: "A")

---

## Phần 5: Quản trị

## Question 16
Admin quản lý những gì?

A) Ảnh (sửa tên, thể loại, giá; ẩn ảnh) và đơn hàng

B) Như A, cộng danh sách tài khoản và số dư ShareCoin của từng tài khoản

C) Như B, cộng hoàn đơn: trả ShareCoin lại cho người mua và trừ của người bán

X) Other (please describe after [Response]: tag below)

[Response]: B (đề xuất của agent, người dùng chấp nhận ở vòng 2, câu 3: "A")

---

## Phần 6: Phạm vi và cách làm

## Question 17
Bạn có bao nhiêu thời gian cho lần làm này?

A) 90 phút như đề thi. Chỉ làm phần bắt buộc.

B) Khoảng một buổi (3 đến 4 giờ). Làm phần bắt buộc, rồi phần làm thêm nếu còn giờ.

C) Không giới hạn thời gian

X) Other (please describe after [Response]: tag below)

[Response]: A (đề xuất của agent, người dùng chấp nhận ở vòng 2, câu 3: "A")

## Question 18
Làm gì với app đăng ký Watch & Build Party đang có?

A) Thay hẳn bằng app ảnh. Giữ phần dùng lại được: bốn lệnh npm, cấu trúc thư mục, cách test chạy trên database riêng, màu và font.

B) Giữ app đăng ký chạy song song với app ảnh

X) Other (please describe after [Response]: tag below)

[Response]: A (đề xuất của agent, người dùng chấp nhận ở vòng 2, câu 3: "A")

## Question 19
Tài liệu AgentWorks chi tiết đến mức nào?

A) Lean: ngắn, đủ ý, bỏ các bước tùy chọn không cần thiết

B) Balanced: có cả yêu cầu chức năng và phi chức năng, có thiết kế trước khi code

X) Other (please describe after [Response]: tag below)

[Response]: A (đề xuất của agent, người dùng chấp nhận ở vòng 2, câu 3: "A")

---

## Phần 7: Addon của AgentWorks

## Question 20: Addon bảo mật
Có áp dụng các quy tắc bảo mật (SEC) của addon Security Essentials cho dự án này không?

A) Có. Áp dụng mọi quy tắc SEC như ràng buộc bắt buộc (nên dùng cho app chạy thật)

B) Không. Bỏ qua mọi quy tắc SEC (hợp với bản demo, prototype, dự án thử nghiệm)

X) Other (please describe after [Response]: tag below)

[Response]: B (trả lời trong chat lúc 13:11Z: "không cần bật hai addon Security Essentials và Property Testing")

## Question 21: Addon Property Testing
Có áp dụng các quy tắc property testing (PROPTEST) cho dự án này không?

A) Có. Áp dụng mọi quy tắc PROPTEST như ràng buộc bắt buộc (nên dùng cho dự án có logic nghiệp vụ, biến đổi dữ liệu hoặc trạng thái)

B) Một phần. Chỉ áp dụng cho hàm thuần và việc chuyển đổi dữ liệu qua lại (hợp với dự án logic không phức tạp)

C) Không. Bỏ qua mọi quy tắc PROPTEST (hợp với app CRUD đơn giản hoặc chủ yếu là giao diện)

X) Other (please describe after [Response]: tag below)

[Response]: C (trả lời trong chat lúc 13:11Z: "không cần bật hai addon Security Essentials và Property Testing")
