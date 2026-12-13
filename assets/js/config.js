/*
 * CẤU HÌNH SUPABASE
 * 
 * Lấy thông tin từ Supabase Dashboard:
 * 1. Vào project Supabase của bạn
 * 2. Click vào Settings (⚙️) > API
 * 3. Copy "Project URL" và dán vào SUPABASE_URL
 * 4. Copy "anon public" key và dán vào SUPABASE_ANON_KEY
 * 
 * Lưu ý: anon key là PUBLIC key, có thể để trong code frontend
 */

window.SUPABASE_CONFIG = {
  // Ví dụ: "https://xyzcompany.supabase.co"
  url: "https://hrxudjvxffnwxgupdorn.supabase.co",
  
  // Ví dụ: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6I..."
  anonKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhyeHVkanZ4ZmZud3hndXBkb3JuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcxMjYzMTcsImV4cCI6MjExMjcwMjMxN30.fZFpEKtjRd_j-mAbNgVhNz4a_DXOAlQTOL5x8UcZVWg"
};

// ADMIN KEY để xác thực trang admin
// ĐỔI THÀNH MẬT KHẨU RIÊNG CỦA BẠN
window.ADMIN_PASSWORD = "admin";
