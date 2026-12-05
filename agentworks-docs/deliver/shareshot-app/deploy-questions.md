# Câu hỏi triển khai: ShareShot lên Vercel

Yêu cầu (chat): "DEPLOY BẰNG SUPADATA VÀ VERCEL ĐI".

Lựa chọn A ở mỗi câu là đề xuất của tôi. Đồng ý hết thì nhắn "A hết", muốn đổi câu nào thì ghi kèm.

## Những điều cần biết trước

- App hiện lưu dữ liệu trong một file SQLite và lưu ảnh upload trên ổ đĩa. Vercel chạy backend dạng serverless, ổ đĩa ở đó chỉ tạm thời: dữ liệu và ảnh upload sẽ mất sau mỗi lần function khởi động lại. Vì vậy bản chạy trên mạng cần một database thật và một chỗ lưu file thật.
- `docs/TECH_STACK.md` yêu cầu SQLite, và `docs/requirements.md` ghi triển khai là không cần. Nếu đổi hẳn sang database khác thì lệch quy định. Cách giữ đúng quy định: máy local vẫn dùng SQLite và bốn lệnh npm như cũ; chỉ bản trên Vercel dùng Postgres qua biến môi trường `DATABASE_URL`. SQLAlchemy Core chạy được cả hai.
- Tôi không tạo được tài khoản và không tự đăng nhập được. Vercel CLI và Supabase CLI chưa cài trên máy. Bạn sẽ cần đăng nhập một lần và đưa cho tôi thông tin kết nối qua biến môi trường, không dán mật khẩu vào chat hay vào code.

## Question 1
"Supadata" là gì?

A) Supabase (database Postgres và kho lưu file)

B) Supadata.ai (dịch vụ lấy transcript video, không phải database)

X) Other (please describe after [Response]: tag below)

[Response]: 

## Question 2
Cách chạy trên Vercel?

A) Một project Vercel: frontend React build tĩnh, backend FastAPI chạy thành Vercel Python Function dưới `/api`. Cùng một domain nên cookie đăng nhập vẫn hoạt động.

B) Frontend trên Vercel, backend chạy chỗ khác (Render, Railway, Fly.io)

X) Other (please describe after [Response]: tag below)

[Response]: 

## Question 3
Dữ liệu và ảnh trên bản online lưu ở đâu?

A) Supabase: Postgres cho bảng dữ liệu, Supabase Storage (bucket public) cho ảnh mẫu và ảnh upload. Local giữ nguyên SQLite và ổ đĩa.

B) Chỉ Supabase Postgres; ảnh lưu ngay trong database

X) Other (please describe after [Response]: tag below)

[Response]: 

## Question 4
Bạn tự làm được những bước sau không? (Tôi sẽ viết hướng dẫn từng bước.)
1. Tạo project trên supabase.com, lấy connection string (Session pooler) và service role key.
2. Cài và đăng nhập Vercel CLI: `npm i -g vercel` rồi `vercel login`.
3. Nhập các biến môi trường vào Vercel bằng `vercel env add`, không đưa vào chat.

A) Có, tôi làm được

B) Tôi đã có project Supabase và tài khoản Vercel, chỉ cần làm bước 3

X) Other (please describe after [Response]: tag below)

[Response]: 

## Question 5
Dữ liệu ban đầu trên bản online?

A) Nạp 3 tài khoản và 8 ảnh mẫu như local, chạy một lần bằng script seed trỏ tới Supabase

B) Bắt đầu trống, chỉ có tài khoản admin

X) Other (please describe after [Response]: tag below)

[Response]: 

## Question 6
Mật khẩu admin mẫu `admin123` đang ghi công khai trong `SUBMISSION.md`. Trên bản online thì sao?

A) Đổi mật khẩu admin online qua biến môi trường `ADMIN_PASSWORD`, không ghi vào repo. Tài khoản minh và lan giữ mật khẩu mẫu để người chấm thử.

B) Giữ nguyên mật khẩu mẫu

X) Other (please describe after [Response]: tag below)

[Response]: 
