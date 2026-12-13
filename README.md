# Welcome to Tuổi Trẻ - Invitation Site

Thư mời tham dự sự kiện Welcome to Tuổi Trẻ - 19.12.2026

## 🚀 Tech Stack

- **Frontend**: HTML, CSS, JavaScript (Vanilla)
- **Database**: Supabase (PostgreSQL)
- **Hosting**: Vercel

## 📁 Structure

```
site/
├── index.html          # Trang thư mời chính
├── admin/              # Trang admin quản lý phản hồi
│   ├── index.html
│   ├── admin.js
│   └── admin.css
└── assets/
    ├── css/
    │   └── style.css
    ├── js/
    │   ├── config.js   # Cấu hình Supabase
    │   └── main.js
    └── img/            # Hình ảnh
```

## ⚙️ Configuration

Cấu hình Supabase trong `site/assets/js/config.js`:

```javascript
window.SUPABASE_CONFIG = {
  url: "YOUR_SUPABASE_URL",
  anonKey: "YOUR_SUPABASE_ANON_KEY"
};

window.ADMIN_PASSWORD = "YOUR_ADMIN_PASSWORD";
```

## 🌐 URLs

- **Main site**: `/`
- **Admin panel**: `/admin/`

## 📦 Deploy

Deploy tự động lên Vercel khi push code lên GitHub.

## 🔒 Admin Access

Truy cập `/admin/` và đăng nhập bằng mật khẩu đã cấu hình trong `config.js`

---

© 2026 Tuổi Trẻ
