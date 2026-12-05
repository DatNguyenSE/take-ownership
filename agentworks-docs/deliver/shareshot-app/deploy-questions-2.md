# Câu hỏi triển khai, vòng 2: cách nào dễ nhất cho 2 ngày

Yêu cầu (chat): "ok hướng dẫn tôi đi hay deploy bằng terraform hay cloudformat cho dễ tôi chỉ cần duy trì 2 ngày thôi à."

Máy bạn đã có AWS CLI 2.36, đăng nhập bằng `arn:aws:iam::631245465018:user/fasd-AdminUser`, region `ap-southeast-1`, và có Terraform 1.17. Chưa có Vercel CLI, Supabase CLI.

Lựa chọn A ở mỗi câu là đề xuất của tôi. Đồng ý hết thì nhắn "A hết". Câu 3 là xác nhận tạo tài nguyên có tính tiền, nên tôi chỉ chạy lệnh tạo khi bạn chọn A ở câu đó.

## So sánh

| | Vercel + Supabase | CloudFormation, 1 máy EC2 trên AWS |
|---|---|---|
| Sửa code | Nhiều: thêm Postgres, lưu ảnh lên Supabase Storage, đổi backend thành function | Ít: backend phục vụ luôn frontend đã build; seed đọc mật khẩu admin từ biến môi trường |
| Đúng `docs/TECH_STACK.md` | Bản online không dùng SQLite | Vẫn SQLite và ổ đĩa như local |
| Tài khoản cần có | Vercel và Supabase (chưa có CLI) | AWS (đã sẵn sàng trên máy) |
| Dọn dẹp sau 2 ngày | Xóa project ở hai nơi | Một lệnh `aws cloudformation delete-stack` |
| Chi phí | Gói miễn phí | Ước tính khoảng 1 đến 2 USD cho 2 ngày (máy t3.small, ổ 20 GB, CloudFront). Kiểm tra lại trên bảng giá AWS |
| HTTPS | Có sẵn | Có, qua CloudFront (domain dạng `xxxx.cloudfront.net`) |

Terraform làm được cả hai cách, nhưng với một stack dùng 2 ngày thì CloudFormation đủ và không phải lưu file state.

## Question 1
Chọn cách nào?

A) CloudFormation: một máy EC2 Amazon Linux 2023 tự clone repo GitHub, cài Node 22 và uv, build frontend, seed, chạy app bằng systemd; CloudFront phía trước để có HTTPS; không mở cổng SSH, vào máy bằng SSM Session Manager nếu cần

B) Vercel + Supabase như vòng 1

C) Terraform với cách A

X) Other (please describe after [Response]: tag below)

[Response]: A (chat: "CloudFormation  đi")

Câu 2 và 3 chuyển sang `deliver/plans/shareshot-app-infrastructure-design-plan.md` (câu 8 và 9).

## Question 2
Máy EC2 lấy code từ đâu?

A) Repo public `https://github.com/DatNguyenSE/take-ownership.git`, nhánh `main`. Bạn push hết commit trước khi tạo stack.

B) Repo khác (ghi link sau [Response]:)

X) Other (please describe after [Response]: tag below)

[Response]: 

## Question 3
Xác nhận tạo tài nguyên AWS có tính tiền trong tài khoản `631245465018`, region `ap-southeast-1`?

A) Có. Agent chạy `aws cloudformation deploy` sau khi tôi push code. Mật khẩu admin online do tôi tự nhập lúc chạy lệnh, không ghi vào repo hay chat. Sau 2 ngày tôi xóa stack (hoặc nhờ agent xóa).

B) Không, chỉ viết template và hướng dẫn, tôi tự chạy

X) Other (please describe after [Response]: tag below)

[Response]: 
