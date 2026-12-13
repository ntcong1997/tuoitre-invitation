# 🚀 Hướng dẫn Deploy lên Vercel

## ✅ Đã hoàn thành:
- ✅ Code đã push lên GitHub: https://github.com/ntcong1997/tuoitre-invitation.git
- ✅ Chỉ push folder `site/` và các file cần thiết
- ✅ Đã loại trừ tất cả file SQL và setup Supabase

## 📋 Các bước deploy:

### 1. **Truy cập Vercel**
- Vào https://vercel.com
- Đăng nhập bằng GitHub account

### 2. **Import Project**
- Click **"Add New..."** → **"Project"**
- Chọn repository: **ntcong1997/tuoitre-invitation**
- Click **"Import"**

### 3. **Configure Project**
Vercel sẽ tự động detect settings từ `vercel.json`:
- **Framework Preset**: Other (hoặc để trống)
- **Build Command**: Để trống (static site)
- **Output Directory**: Để trống (đã config trong vercel.json)
- **Install Command**: Để trống

### 4. **Deploy**
- Click **"Deploy"**
- Đợi vài phút để Vercel build và deploy
- Bạn sẽ nhận được URL dạng: `https://tuoitre-invitation.vercel.app`

### 5. **Custom Domain (Optional)**
- Vào **Settings** → **Domains**
- Thêm domain của bạn (ví dụ: `invitation.tuoitre.vn`)
- Follow hướng dẫn config DNS

---

## 🔧 Sau khi deploy:

### **Kiểm tra site:**
- Trang chính: `https://your-site.vercel.app/`
- Trang admin: `https://your-site.vercel.app/admin/`

### **Test chức năng:**
1. ✅ Form gửi phản hồi hoạt động
2. ✅ Admin login
3. ✅ Xem danh sách phản hồi
4. ✅ Xóa phản hồi
5. ✅ Xuất CSV
6. ✅ Responsive trên mobile

---

## 🔄 Update sau này:

Mỗi khi có thay đổi:

```bash
cd /Users/chris/Downloads/tuoitre-invitation
git add site/
git commit -m "Update: mô tả thay đổi"
git push
```

Vercel sẽ tự động deploy lại!

---

## 📝 Lưu ý quan trọng:

### **Config đã được push:**
- ✅ `site/assets/js/config.js` **ĐÃ CÓ** Supabase credentials
- ⚠️ **ADMIN_PASSWORD** đang là "admin" - **NÊN ĐỔI** ngay!

### **Thay đổi Admin Password:**
1. Sửa file `site/assets/js/config.js`
2. Đổi `window.ADMIN_PASSWORD = "admin"` thành mật khẩu mới
3. Git commit và push
4. Vercel sẽ deploy lại với password mới

---

## 🎉 Hoàn tất!

Site của bạn đã sẵn sàng! 

- **Main site**: Share với mọi người
- **Admin panel**: Chỉ bạn biết password

---

## 🆘 Troubleshooting:

### Lỗi 404 khi truy cập:
- Kiểm tra `vercel.json` có đúng cấu trúc không
- Redeploy lại

### Lỗi Supabase connection:
- Kiểm tra `config.js` có đúng URL và anonKey không
- Kiểm tra RLS policies trong Supabase

### Admin không login được:
- Kiểm tra ADMIN_PASSWORD trong `config.js`
- Xóa sessionStorage và thử lại

---

Chúc bạn thành công! 🚀
