# Câu hỏi làm rõ: website trao đổi ảnh bằng ShareCoin

Các câu trả lời trong chat lúc 2026-12-05T13:11Z đã được ghi vào `requirement-verification-questions.md`, ở các câu 4, 5, 6, 7, 9, 20 và 21. Những câu dưới đây làm rõ chỗ mâu thuẫn và chỗ chưa rõ trong các câu trả lời đó.

Ghi chữ cái bạn chọn sau mỗi `[Response]:`. Xong thì nhắn "xong" trong chat.

## Mâu thuẫn 1: Giá ảnh
Lúc 13:05Z bạn viết "mỗi tấm hình bạn seed sẽ bán với giá 1-4 sharecoin". Lúc 13:11Z bạn viết "chỉ bán 1 sharecoin với 1 ảnh" (câu 6). Hai câu này cho giá ảnh khác nhau.

### Clarification Question 1
Ảnh có giá bao nhiêu?

A) Mọi ảnh đều giá 1 ShareCoin, kể cả ảnh mẫu. Người bán không đặt giá.

B) Ảnh mẫu giá từ 1 đến 4 ShareCoin, ảnh người dùng đăng thì luôn giá 1 ShareCoin.

C) Người bán tự đặt giá từ 1 đến 4 ShareCoin, ảnh mẫu cũng từ 1 đến 4.

X) Other (please describe after [Response]: tag below)

[Response]: A (chat 14:06Z: "giá 1 thôi")

## Chỗ chưa rõ 2: ShareCoin đi đâu sau khi bán
Bạn viết "khi ảnh bán được cho 1 người thì lưu số sharecoin lại, mục đích để hiển thị số lượt mua". Câu này chưa nói người bán có nhận ShareCoin vào số dư để tiêu tiếp hay không.

### Clarification Question 2
Khi một ảnh được mua, ShareCoin đi đâu?

A) Vào số dư của người bán, để người bán dùng mua ảnh khác. Ảnh cũng lưu tổng ShareCoin đã nhận và hiện số lượt mua.

B) Không vào số dư của ai. ShareCoin chỉ được cộng dồn trên ảnh để hiện số lượt mua.

X) Other (please describe after [Response]: tag below)

[Response]: A, và trang ảnh ghi rõ tổng ShareCoin đã nhận và người mua (chat 14:06Z: "cộng vào nhớ là ghi rõ vào product số lượng sharecoin và người mua"). Cách hiện người mua: xem vòng 2, câu 1

## Chỗ chưa rõ 3: Mua lại cùng một ảnh
Câu 5: ảnh bán được vô số lần. Chưa rõ một tài khoản có được mua cùng một ảnh nhiều lần không. Câu này ảnh hưởng tới số lượt mua.

### Clarification Question 3
Một tài khoản mua cùng một ảnh được mấy lần?

A) Một lần. Mua rồi thì nút "Mua" đổi thành "Tải về", và ảnh không cho vào giỏ được nữa.

B) Bao nhiêu lần cũng được. Lần nào cũng trừ ShareCoin và tăng số lượt mua.

X) Other (please describe after [Response]: tag below)

[Response]: A (chat 14:06Z: "không")

## Chỗ chưa rõ 4: Mua ảnh của chính mình
Ai cũng đăng bán được (câu 4), nên người bán có thể gặp ảnh của chính họ trong cửa hàng.

### Clarification Question 4
Người bán có mua được ảnh của chính mình không?

A) Không. Ảnh của mình hiện nhãn "Ảnh của bạn" và không có nút "Mua".

B) Có, giống mọi ảnh khác

X) Other (please describe after [Response]: tag below)

[Response]: A (chat 14:06Z: "không")

## Chỗ chưa rõ 5: Tên khu đăng bán
Bạn viết "phần spacetrade hoặc khu gì đó để đăng bán".

### Clarification Question 5
Khu để người dùng đăng bán và xem ảnh mình đã đăng tên là gì?

A) SpaceTrade

B) Gian hàng của tôi

C) Khu đăng bán

X) Other (please describe after [Response]: tag below)

[Response]: X - tên nào cũng được, giao cho agent chọn (chat 14:06Z: "tên nào cũng đc tên đó hợp k"). Agent chọn nhãn "Gian hàng của tôi"

## Chỗ chưa rõ 6: Quy tắc đăng ký và đăng nhập
Bạn muốn đăng nhập đơn giản, chỉ cần email đúng dạng và mật khẩu. Dù không bật addon bảo mật, tôi vẫn lưu mật khẩu dạng mã hóa, vì việc này dùng thư viện có sẵn của Python và không làm chậm việc làm app.

### Clarification Question 6
Đăng ký cần kiểm tra những gì?

A) Email đúng dạng `ten@domain.com` và chưa ai dùng, mật khẩu ít nhất 6 ký tự. Không xác minh email.

B) Email đúng dạng và chưa ai dùng, mật khẩu không được để trống. Không xác minh email.

C) Như A, cộng thêm ô tên hiển thị để hiện tên người bán trên ảnh

X) Other (please describe after [Response]: tag below)

[Response]: B, không có ô tên hiển thị (chat 14:06Z: "không cần đâu sơ sơ là được")
