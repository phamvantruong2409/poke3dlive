// Cấu hình cổng người chơi. Chỉ dùng khoá CÔNG KHAI (anon / publishable) ở đây — KHÔNG BAO GIỜ đặt khoá secret.
window.PKM_PORTAL_CONFIG = {
  supabaseUrl: 'https://wotbfmomovqugahovbql.supabase.co',
  supabaseAnonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndvdGJmbW9tb3ZxdWdhaG92YnFsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY4Mjk4MjQsImV4cCI6MjExMjQwNTgyNH0.zTdx_zxVZQ0uA3ROP3b7z2agt4jsJFY0_0B18M7SpPc',
  // Email nội bộ ngẫu nhiên cho Supabase Auth (người chơi không thấy, không cần email thật).
  emailDomain: 'players.poke3dlive.app',
  // Chế độ tạm ngưng truy cập (bảo trì): chỉ cho phép localhost hoặc URL có ?admin=tdaynha
  maintenanceMode: false,
  maintenanceTitle: 'Hệ thống đang bảo trì & nâng cấp',
  maintenanceMessage: 'Poke3D Live đang bảo trì server để cập nhật phiên bản mới và sự kiện giải đấu Pokémon Champions. Vui lòng quay lại sau!',
  maintenanceAdminKey: 'tdaynha',
};
