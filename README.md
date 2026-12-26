# TaskFlow — Ứng dụng Quản lý Công việc (Todo App)

Ứng dụng Web quản lý công việc đầy đủ chức năng CRUD, lọc và thống kê, xây dựng bằng **React + Vite + Tailwind CSS** (Frontend), **Node.js + Express** (Backend) và **MongoDB Atlas** (Database).

## Cấu trúc dự án

```text
ToDoApp/
├── backend/                # API Server (Node.js + Express + Mongoose)
│   ├── src/
│   │   ├── config/db.js
│   │   ├── controllers/taskController.js
│   │   ├── models/Task.js
│   │   ├── routes/taskRoutes.js
│   │   └── index.js
│   ├── tests/taskController.test.js
│   ├── .env.example
│   └── package.json
└── frontend/               # Giao diện người dùng (React + Vite + Tailwind CSS)
    ├── src/
    │   ├── components/
    │   ├── services/api.js
    │   ├── utils/taskUtils.js
    │   ├── App.jsx
    │   └── main.jsx
    ├── .env.example
    ├── vercel.json
    └── package.json
```

## Chức năng đã hoàn thiện

1. **Thêm công việc**: Tên công việc, mô tả, hạn hoàn thành, mức độ ưu tiên (`Low`, `Medium`, `High`).
2. **Hiển thị danh sách công việc**: Hỗ trợ 2 chế độ xem (**Bảng Kanban** và **Danh sách chi tiết**) hiển thị đầy đủ tên, mô tả, ngày tạo, hạn hoàn thành, mức độ ưu tiên, trạng thái.
3. **Cập nhật công việc**: Chỉnh sửa tên, mô tả, hạn hoàn thành, mức độ ưu tiên.
4. **Xóa công việc**: Có hộp thoại xác nhận trước khi xóa vĩnh viễn khỏi MongoDB.
5. **Đánh dấu hoàn thành**: Chuyển đổi qua lại giữa *Hoàn thành* và *Chưa hoàn thành* chỉ với 1 lần nhấn.
6. **Lọc & tìm kiếm công việc**: Lọc theo *Tất cả*, *Đã hoàn thành*, *Chưa hoàn thành*, *Ưu tiên cao*, *Quá hạn*, lọc theo mức ưu tiên và tìm kiếm từ khóa.
7. **Thống kê công việc**: Hiển thị tổng số công việc, số công việc hoàn thành, chưa hoàn thành và quá hạn.

---

## Hướng dẫn chạy trên máy cá nhân (Local)

### 1. Backend
```bash
cd backend
cp .env.example .env
# Mở file .env và điền MONGODB_URI của bạn vào
npm install
npm run dev
```

### 2. Frontend
Mở một terminal mới:
```bash
cd frontend
cp .env.example .env
# Mặc định VITE_API_URL=http://localhost:5000
npm install
npm run dev
```

Truy cập `http://localhost:5173` để sử dụng ứng dụng.

---

## Hướng dẫn Deploy từ con số 0 (MongoDB Atlas + GitHub + Render + Vercel)

### Bước 1: Tạo Database miễn phí trên MongoDB Atlas
1. Truy cập https://www.mongodb.com/atlas và đăng ký/đăng nhập (có thể chọn đăng nhập bằng Google).
2. Chọn **Create a Deployment** → chọn gói **M0 FREE** → nhấn **Create Deployment**.
3. Tạo tài khoản Database User: nhập **Username** (ví dụ `admin`) và **Password** (chỉ dùng chữ và số để tránh lỗi ký tự đặc biệt) → nhấn **Create Database User**.
4. Vào mục **Network Access** (menu bên trái) → nhấn **Add IP Address** → chọn **Allow Access From Anywhere** (`0.0.0.0/0`) → **Confirm** (bắt buộc để Render kết nối được).
5. Quay lại **Database** → nhấn **Connect** → chọn **Drivers** → copy chuỗi kết nối có dạng:
   ```text
   mongodb+srv://admin:<db_password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
   Thay `<db_password>` bằng mật khẩu bạn vừa tạo, và thêm tên database `/todoapp` trước dấu `?`:
   ```text
   mongodb+srv://admin:MatKhauCuaBan@cluster0.xxxxx.mongodb.net/todoapp?retryWrites=true&w=majority
   ```
   Lưu chuỗi này lại để dán vào Render ở Bước 3.

### Bước 2: Đưa mã nguồn lên GitHub
1. Tạo tài khoản tại https://github.com nếu chưa có.
2. Nhấn nút **+** góc trên bên phải → **New repository**:
   - **Repository name**: `todo-app`
   - Chọn **Public** (hoặc Private đều được).
   - **KHÔNG** tích chọn *Add a README file* hay *.gitignore* (vì trong máy bạn đã có sẵn rồi).
   - Nhấn **Create repository**.
3. Mở Terminal (PowerShell) tại thư mục `c:\Users\keduy\Desktop\CNPMM\ToDoApp` và chạy lần lượt các lệnh sau:
   ```powershell
   git config --global user.name "Ten Cua Ban"
   git config --global user.email "email_github_cua_ban@gmail.com"

   git init
   git add .
   git commit -m "Hoan thanh ung dung Todo App"
   git branch -M main
   git remote add origin https://github.com/<USERNAME_CUA_BAN>/todo-app.git
   git push -u origin main
   ```
   *(Nếu trình duyệt bật cửa sổ yêu cầu đăng nhập GitHub thì nhấn Sign in / Authorize để xác nhận).*

### Bước 3: Triển khai Backend lên Render
1. Truy cập https://render.com → chọn **Get Started for Free** → đăng nhập bằng tài khoản **GitHub** của bạn.
2. Nhấn **New +** → chọn **Web Service**.
3. Chọn repository `todo-app` vừa đẩy lên (nếu chưa thấy thì nhấn *Configure GitHub App* để cấp quyền).
4. Điền các thông số sau:
   - **Name**: `todoapp-backend`
   - **Region**: Singapore (gần Việt Nam nhất)
   - **Root Directory**: `backend` *(rất quan trọng!)*
   - **Runtime**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Instance Type**: `Free`
5. Kéo xuống phần **Environment Variables** → nhấn **Add Environment Variable**:
   - Key: `MONGODB_URI` | Value: *(dán chuỗi MongoDB Atlas ở Bước 1)*
   - Key: `FRONTEND_URL` | Value: `http://localhost:5173` *(tạm thời, lát có link Vercel sẽ quay lại cập nhật)*
6. Nhấn **Deploy Web Service**. Chờ khoảng 2–3 phút. Khi thành công, bạn sẽ thấy URL dạng `https://todoapp-backend-xxxx.onrender.com`.
7. Bấm vào link `https://todoapp-backend-xxxx.onrender.com/api/health` — nếu thấy `{"status":"ok","database":"connected",...}` là Backend đã chạy ngon lành!

### Bước 4: Triển khai Frontend lên Vercel
1. Truy cập https://vercel.com → chọn **Sign Up** → đăng nhập bằng **GitHub**.
2. Nhấn **Add New...** → **Project** → chọn repository `todo-app` → nhấn **Import**.
3. Ở phần cấu hình:
   - **Root Directory**: nhấn **Edit** và chọn thư mục `frontend` *(rất quan trọng!)*.
   - **Framework Preset**: Vercel sẽ tự nhận diện là `Vite`.
   - Mở mục **Environment Variables** → thêm biến:
     - Name: `VITE_API_URL`
     - Value: `https://todoapp-backend-xxxx.onrender.com` *(link Render ở Bước 3, KHÔNG có dấu `/` ở cuối)*
4. Nhấn **Deploy**. Chờ khoảng 1 phút là có link web dạng `https://todo-app-xxxx.vercel.app`.

### Bước 5: Cập nhật CORS và kiểm thử toàn hệ thống
1. Quay lại **Render** → vào dịch vụ `todoapp-backend` → mục **Environment** → sửa biến `FRONTEND_URL` thành link Vercel của bạn (ví dụ: `https://todo-app-xxxx.vercel.app`) → nhấn **Save, rebuild, and deploy**.
2. Mở link Vercel trên trình duyệt và kiểm thử:
   - Tạo mới công việc → F5 tải lại trang xem dữ liệu còn không (xác nhận đã lưu vào MongoDB Atlas).
   - Sửa tên, mô tả, hạn hoàn thành, mức ưu tiên.
   - Đánh dấu hoàn thành và chuyển ngược lại chưa hoàn thành.
   - Tạo 1 công việc có hạn hoàn thành trong quá khứ → kiểm tra thẻ thống kê **Quá hạn** tăng lên và bộ lọc **Quá hạn** hiển thị đúng.
   - Thử các bộ lọc: *Tất cả*, *Đã hoàn thành*, *Chưa hoàn thành*, *Ưu tiên cao*, *Quá hạn*.
   - Xóa 1 công việc → kiểm tra hộp thoại xác nhận hiện ra và sau khi xóa không còn trong danh sách.
