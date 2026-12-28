// =============================================================================
// PVP ABILITIES ENGINE — TOÀN BỘ ĐẶC TÍNH RIÊNG BIỆT CHO 1,025 POKÉMON + 88 FORM
// - 100% chuẩn nguyên tác (Canonical Abilities cho từng loài & dạng Mega/Primal/Galar/Therian/Origin)
// - 308 Đặc Tính khác nhau, mỗi Đặc Tính đều có hiệu ứng chiến đấu thực trong PvP 3D
// - Auto-generated data + runtime hooks for js/npc-duel-3d.js & js/npc-duel-manager.js
// =============================================================================
(function (global) {
  'use strict';

  const ABILITY_DEFS = {"adaptability": {"id": "adaptability", "nameEn": "Adaptability", "nameVi": "THÍCH NGHI CAO ĐỘ", "label": "THÍCH NGHI CAO ĐỘ", "icon": "🧬", "cat": "offense", "desc": "Đòn cùng hệ (STAB) tăng mạnh từ ×1.20 lên ×1.42", "m": {"stabOverride": 1.42}}, "aerilate": {"id": "aerilate", "nameEn": "Aerilate", "nameVi": "KHÍ HÓA", "label": "KHÍ HÓA", "icon": "🦅", "cat": "offense", "desc": "Biến chiêu hệ Thường thành hệ Bay & tăng +20% sát thương", "m": {"ateType": "flying", "ateMul": 1.2}}, "aftermath": {"id": "aftermath", "nameEn": "Aftermath", "nameVi": "DƯ CHẤN HỦY DIỆT", "label": "DƯ CHẤN HỦY DIỆT", "icon": "💣", "cat": "contact", "desc": "Khi bị hạ gục phát nổ gây 14% HP tối đa lên kẻ kết liễu (hiệu quả nhất ở đấu đội/nhiều lượt)", "m": {"koRevenge": 0.14}}, "air_lock": {"id": "air_lock", "nameEn": "Air Lock", "nameVi": "KHÓA KHÔNG KHÍ", "label": "KHÓA KHÔNG KHÍ", "icon": "🌀", "cat": "weather", "desc": "Khi còn trên sân, mọi thời tiết (cả có lợi lẫn bất lợi, cho cả hai phe) đều mất tác dụng & +10% Tốc độ", "m": {"ignoreWeather": true, "speedMul": 1.1}}, "analytic": {"id": "analytic", "nameEn": "Analytic", "nameVi": "PHÂN TÍCH", "label": "PHÂN TÍCH", "icon": "📊", "cat": "offense", "desc": "Tăng +20% sát thương nếu tốc độ thấp hơn đối thủ", "m": {"analyticMul": 1.2}}, "anger_point": {"id": "anger_point", "nameEn": "Anger Point", "nameVi": "ĐIỂM NỔ GIẬN", "label": "ĐIỂM NỔ GIẬN", "icon": "💢", "cat": "contact", "desc": "Khi bị đánh Chí Mạng lập tức bùng nổ +35% Công vật lý!", "m": {"angerPoint": 1.35}}, "anger_shell": {"id": "anger_shell", "nameEn": "Anger Shell", "nameVi": "VỎ PHẪN NỘ", "label": "VỎ PHẪN NỘ", "icon": "🦀", "cat": "contact", "desc": "Khi HP dưới 50%, tăng +22% Công/Công Phép & +25% Tốc độ!", "m": {"angerShell": true}}, "anticipation": {"id": "anticipation", "nameEn": "Anticipation", "nameVi": "CẢNH GIÁC", "label": "CẢNH GIÁC", "icon": "⚠️", "cat": "entry", "desc": "Cảm nhận đòn khắc hệ: giảm 14% sát thương mọi đòn khắc hệ (×2) & +6% né tránh", "m": {"superEffMul": 0.86, "evasionBonus": 0.06}}, "arena_trap": {"id": "arena_trap", "nameEn": "Arena Trap", "nameVi": "BẪY ĐẤU TRƯỜNG", "label": "BẪY ĐẤU TRƯỜNG", "icon": "🕳️", "cat": "entry", "desc": "Giam chân đối thủ chạm đất (-16% Tốc độ & +10% Công vật lý)", "m": {"entryOppSlow": 0.84, "physDmgMul": 1.1}}, "armor_tail": {"id": "armor_tail", "nameEn": "Armor Tail", "nameVi": "ĐUÔI GIÁP", "label": "ĐUÔI GIÁP", "icon": "🛡️", "cat": "immunity", "desc": "Kháng ngắt chiêu ưu tiên & giảm 12% sát thương cận chiến", "m": {"immuneFlinch": true, "contactTakenMul": 0.88}}, "aroma_veil": {"id": "aroma_veil", "nameEn": "Aroma Veil", "nameVi": "MÀN HƯƠNG THƠM", "label": "MÀN HƯƠNG THƠM", "icon": "🌸", "cat": "status", "desc": "Miễn nhiễm Khiêu Khích, kháng 30% & giảm 30% thời gian hiệu ứng xấu", "m": {"immuneTaunt": true, "statusResistChance": 0.3, "statusDurMul": 0.7}}, "aura_guard": {"id": "aura_guard", "nameEn": "Aura Guard", "nameVi": "HỘ THỂ HÀO QUANG", "label": "HỘ THỂ HÀO QUANG", "icon": "🔵", "cat": "defense", "desc": "Hào quang bao quanh thân: giảm 30% sát thương từ đòn tiếp xúc (cận chiến)", "m": {"contactTakenMul": 0.7}}, "aura_break": {"id": "aura_break", "nameEn": "Aura Break", "nameVi": "PHÁ HÀO QUANG", "label": "PHÁ HÀO QUANG", "icon": "🔷", "cat": "signature", "desc": "Khắc chế hào quang: giảm 22% sát thương hệ Bóng Tối & Tiên nhận vào", "m": {"resistTypes": [["dark", "fairy"], 0.78]}}, "bad_dreams": {"id": "bad_dreams", "nameEn": "Bad Dreams", "nameVi": "ÁC MỘNG", "label": "ÁC MỘNG", "icon": "🌑", "cat": "signature", "desc": "Rút -7% HP tối đa mỗi nhịp từ đối thủ đang Ngủ!", "m": {"badDreams": 0.07}}, "ball_fetch": {"id": "ball_fetch", "nameEn": "Ball Fetch", "nameVi": "NHẶT BÓNG", "label": "NHẶT BÓNG", "icon": "🎾", "cat": "speed", "desc": "Nhanh nhẹn +12% tốc độ & +10% tích Nộ", "m": {"speedMul": 1.12, "energyMul": 1.1}}, "battery": {"id": "battery", "nameEn": "Battery", "nameVi": "PIN NĂNG LƯỢNG", "label": "PIN NĂNG LƯỢNG", "icon": "🔋", "cat": "offense", "desc": "Tăng +14% Công Phép & tích Nộ nhanh hơn +10%", "m": {"specDmgMul": 1.14, "energyMul": 1.1}}, "battle_armor": {"id": "battle_armor", "nameEn": "Battle Armor", "nameVi": "GIÁP CHIẾN ĐẤU", "label": "GIÁP CHIẾN ĐẤU", "icon": "🛡️", "cat": "defense", "desc": "Miễn nhiễm hoàn toàn đòn Chí Mạng & giảm 8% sát thương nhận vào", "m": {"immuneCrit": true, "defDmgMul": 0.92}}, "battle_bond": {"id": "battle_bond", "nameEn": "Battle Bond", "nameVi": "CHIẾN HỮU ĐỒNG TÂM", "label": "CHIẾN HỮU ĐỒNG TÂM", "icon": "🌊", "cat": "signature", "desc": "Tốc độ +10%; khi hạ gục hoặc HP xuống ≤45% bùng nổ +20% Công/Phép & +18% Tốc độ!", "m": {"koBoost": ["both", 1.2], "battleBondClutch": true, "speedMul": 1.1}}, "beads_of_ruin": {"id": "beads_of_ruin", "nameEn": "Beads of Ruin", "nameVi": "CHUỖI HẠT DIỆT VONG", "label": "CHUỖI HẠT DIỆT VONG", "icon": "📿", "cat": "signature", "desc": "Hào quang Diệt Vong cường hóa +22% sát thương Phép xuyên suốt trận", "m": {"ruinAura": "spd", "specDmgMul": 1.22}}, "beast_boost": {"id": "beast_boost", "nameEn": "Beast Boost", "nameVi": "DỊ THÚ CƯỜNG HÓA", "label": "DỊ THÚ CƯỜNG HÓA", "icon": "🌌", "cat": "ko", "desc": "Hạ gục đối thủ tăng +22% chỉ số mạnh nhất (đầu trận +8% Công)", "m": {"koHighest": 1.22, "dmgMul": 1.08}}, "berserk": {"id": "berserk", "nameEn": "Berserk", "nameVi": "CUỒNG NỘ", "label": "CUỒNG NỘ", "icon": "🐉", "cat": "contact", "desc": "Khi HP tụt xuống dưới 50%, lập tức tăng +25% Công Phép!", "m": {"berserk": 1.25}}, "big_pecks": {"id": "big_pecks", "nameEn": "Big Pecks", "nameVi": "NGỰC NỞ", "label": "NGỰC NỞ", "icon": "🐦", "cat": "defense", "desc": "Không thể bị giảm Thủ & giảm 8% sát thương vật lý", "m": {"immuneStatDrop": true, "physTakenMul": 0.92}}, "blaze": {"id": "blaze", "nameEn": "Blaze", "nameVi": "MÃNH HỎA", "label": "MÃNH HỎA", "icon": "🔥", "cat": "clutch", "desc": "Khi HP dưới 35%, tăng mạnh +32% sát thương hệ Lửa", "m": {"pinchType": "fire", "pinchMul": 1.32}}, "bulletproof": {"id": "bulletproof", "nameEn": "Bulletproof", "nameVi": "CHỐNG ĐẠN", "label": "CHỐNG ĐẠN", "icon": "🦺", "cat": "immunity", "desc": "Giảm 65% sát thương từ các chiêu cầu năng lượng & bom", "m": {"ballDmgMul": 0.35}}, "cheek_pouch": {"id": "cheek_pouch", "nameEn": "Cheek Pouch", "nameVi": "TÚI MÁ", "label": "TÚI MÁ", "icon": "🐹", "cat": "sustain", "desc": "Dự trữ quả hồi +16% HP khi HP xuống dưới 45%", "m": {"clutchHealPct": 0.16}}, "chilling_neigh": {"id": "chilling_neigh", "nameEn": "Chilling Neigh", "nameVi": "TIẾNG HÍ BĂNG GIÁ", "label": "TIẾNG HÍ BĂNG GIÁ", "icon": "❄️", "cat": "ko", "desc": "Tăng +6% Công vật lý cơ bản; hạ gục đối thủ lập tức bùng nổ +24% Công vật lý!", "m": {"koBoost": ["atk", 1.24], "physDmgMul": 1.06}}, "chlorophyll": {"id": "chlorophyll", "nameEn": "Chlorophyll", "nameVi": "DIỆP LỤC", "label": "DIỆP LỤC", "icon": "☀️", "cat": "speed", "desc": "Tăng mạnh +34% Tốc độ chiến đấu dưới Nắng Gắt", "m": {"weatherSpeed": ["sun", 1.34]}}, "clear_body": {"id": "clear_body", "nameEn": "Clear Body", "nameVi": "CƠ THỂ TRONG SUỐT", "label": "CƠ THỂ TRONG SUỐT", "icon": "💎", "cat": "defense", "desc": "Miễn nhiễm mọi hiệu ứng giảm chỉ số (như Uy Áp)", "m": {"immuneStatDrop": true}}, "cloud_nine": {"id": "cloud_nine", "nameEn": "Cloud Nine", "nameVi": "BÌNH YÊN", "label": "BÌNH YÊN", "icon": "☁️", "cat": "weather", "desc": "Khi còn trên sân, mọi thời tiết (cả có lợi lẫn bất lợi, cho cả hai phe) đều mất tác dụng & giảm 10% sát thương phép nhận vào", "m": {"ignoreWeather": true, "specTakenMul": 0.9}}, "color_change": {"id": "color_change", "nameEn": "Color Change", "nameVi": "ĐỔI MÀU", "label": "ĐỔI MÀU", "icon": "🦎", "cat": "defense", "desc": "Sau khi trúng đòn tự đổi hệ sang hệ vừa chịu để kháng các đòn tiếp theo", "m": {"colorChange": true}}, "comatose": {"id": "comatose", "nameEn": "Comatose", "nameVi": "NGỦ MÊ CHIẾN ĐẤU", "label": "NGỦ MÊ CHIẾN ĐẤU", "icon": "🐨", "cat": "status", "desc": "Miễn nhiễm hoàn toàn mọi trạng thái xấu bất lợi", "m": {"immuneAllStatus": true}}, "commander": {"id": "commander", "nameEn": "Commander", "nameVi": "CHỈ HUY", "label": "CHỈ HUY", "icon": "🍣", "cat": "offense", "desc": "Tư duy chiến thuật: +14% Công Phép & +12% Tốc độ", "m": {"specDmgMul": 1.14, "speedMul": 1.12}}, "competitive": {"id": "competitive", "nameEn": "Competitive", "nameVi": "HIẾU THẮNG", "label": "HIẾU THẮNG", "icon": "🔥", "cat": "defense", "desc": "Khi bị giảm chỉ số lập tức tăng +25% Công Phép!", "m": {"defiant": "spa"}}, "compound_eyes": {"id": "compound_eyes", "nameEn": "Compound Eyes", "nameVi": "MẮT KÉP", "label": "MẮT KÉP", "icon": "🪲", "cat": "offense", "desc": "Tăng chuẩn xác xuyên né tránh & +8% tỉ lệ chí mạng", "m": {"ignoreEvasion": true, "critBonus": 0.08}}, "contrary": {"id": "contrary", "nameEn": "Contrary", "nameVi": "NGHỊCH ĐẢO", "label": "NGHỊCH ĐẢO", "icon": "🔄", "cat": "signature", "desc": "Đảo ngược mọi hiệu ứng giảm chỉ số thành tăng chỉ số (+22%)!", "m": {"contrary": true}}, "corrosion": {"id": "corrosion", "nameEn": "Corrosion", "nameVi": "ĂN MÒN", "label": "ĂN MÒN", "icon": "🧪", "cat": "offense", "desc": "Chất độc ăn mòn xuyên qua cả hệ Thép & Độc (+10% sát thương Độc)", "m": {"corrosion": true, "typeBoost": ["poison", 1.1]}}, "costar": {"id": "costar", "nameEn": "Costar", "nameVi": "ĐỒNG DIỄN", "label": "ĐỒNG DIỄN", "icon": "🦩", "cat": "entry", "desc": "Ra sân tự +10% Công (hoặc sao chép buff của đối thủ nếu địch đang buff) & +14% sát thương lên mục tiêu có buff", "m": {"entryCopyOppBuffs": true, "entrySelfStat": ["atk", 1.1], "opportunist": true}}, "cotton_down": {"id": "cotton_down", "nameEn": "Cotton Down", "nameVi": "BÔNG BAY", "label": "BÔNG BAY", "icon": "☁️", "cat": "contact", "desc": "Tung bông gòn làm chậm 22% tốc độ đối thủ khi trúng đòn", "m": {"hitSlow": 0.78}}, "cud_chew": {"id": "cud_chew", "nameEn": "Cud Chew", "nameVi": "NHAI LẠI", "label": "NHAI LẠI", "icon": "🦒", "cat": "sustain", "desc": "Hồi +15% HP khi xuống ≤45% HP & tăng +6% sát thương mọi đòn", "m": {"clutchHealPct": 0.15, "dmgMul": 1.06}}, "curious_medicine": {"id": "curious_medicine", "nameEn": "Curious Medicine", "nameVi": "DƯỢC PHẨM KỲ BÍ", "label": "DƯỢC PHẨM KỲ BÍ", "icon": "🧪", "cat": "entry", "desc": "Ra sân xóa bỏ mọi buff tăng sức mạnh của đối thủ", "m": {"entryWipeOppBuffs": true}}, "cursed_body": {"id": "cursed_body", "nameEn": "Cursed Body", "nameVi": "THÂN NGUYỀN RỦA", "label": "THÂN NGUYỀN RỦA", "icon": "👻", "cat": "contact", "desc": "30% cơ hội phong ấn làm chậm nhịp ra chiêu đối thủ (+0.65s)", "m": {"cursedBody": 0.3}}, "cute_charm": {"id": "cute_charm", "nameEn": "Cute Charm", "nameVi": "DUYÊN DÁNG", "label": "DUYÊN DÁNG", "icon": "💖", "cat": "contact", "desc": "Làm chậm 18% tốc độ kẻ tấn công cận chiến", "m": {"contactSlow": 0.82}}, "damp": {"id": "damp", "nameEn": "Damp", "nameVi": "ẨM ƯỚT", "label": "ẨM ƯỚT", "icon": "💦", "cat": "immunity", "desc": "Vô hiệu hóa hoàn toàn chiêu tự nổ & giảm 15% sát thương hệ Lửa", "m": {"blockSelfDestruct": true, "resistTypes": [["fire"], 0.85]}}, "dancer": {"id": "dancer", "nameEn": "Dancer", "nameVi": "VŨ CÔNG", "label": "VŨ CÔNG", "icon": "💃", "cat": "speed", "desc": "Nhịp điệu linh hoạt: tốc độ +14% & tích Nộ nhanh +14%", "m": {"speedMul": 1.14, "energyMul": 1.14}}, "dark_aura": {"id": "dark_aura", "nameEn": "Dark Aura", "nameVi": "HÀO QUANG BÓNG TỐI", "label": "HÀO QUANG BÓNG TỐI", "icon": "🌑", "cat": "signature", "desc": "Tăng +24% sát thương cho các chiêu hệ Bóng Tối", "m": {"typeBoost": ["dark", 1.24]}}, "dauntless_shield": {"id": "dauntless_shield", "nameEn": "Dauntless Shield", "nameVi": "KHIÊN BẤT KHUẤT", "label": "KHIÊN BẤT KHUẤT", "icon": "🛡️", "cat": "entry", "desc": "Ra sân tự tăng +20% Thủ vật lý", "m": {"entrySelfStat": ["def", 1.2]}}, "dazzling": {"id": "dazzling", "nameEn": "Dazzling", "nameVi": "CHÓI LÒA", "label": "CHÓI LÒA", "icon": "✨", "cat": "immunity", "desc": "Kháng ngắt chiêu ưu tiên & giảm 12% sát thương cận chiến", "m": {"immuneFlinch": true, "contactTakenMul": 0.88}}, "defeatist": {"id": "defeatist", "nameEn": "Defeatist", "nameVi": "NHỤT CHÍ", "label": "NHỤT CHÍ", "icon": "😓", "cat": "offense", "desc": "Khi HP dưới 35% bị giảm 20% sát thương (đúng nguyên tác)", "m": {"defeatist": 0.8}}, "defiant": {"id": "defiant", "nameEn": "Defiant", "nameVi": "BẤT KHUẤT", "label": "BẤT KHUẤT", "icon": "😤", "cat": "defense", "desc": "Khi bị giảm chỉ số (Uy Áp/Đòn giảm Công) lập tức tăng +25% Công!", "m": {"defiant": "atk"}}, "delta_stream": {"id": "delta_stream", "nameEn": "Delta Stream", "nameVi": "LUỒNG KHÍ DELTA", "label": "LUỒNG KHÍ DELTA", "icon": "🐉", "cat": "weather", "desc": "Gọi Gió Mạnh: mọi thời tiết khác (kể cả Nắng/Mưa Cực Điểm) mất tác dụng & triệt tiêu điểm yếu khắc hệ của hệ Bay", "m": {"removeFlyingWeakness": true, "ignoreWeather": true, "speedMul": 1.12}}, "desolate_land": {"id": "desolate_land", "nameEn": "Desolate Land", "nameVi": "ĐẠI HẠN CỰC ĐIỂM", "label": "ĐẠI HẠN CỰC ĐIỂM", "icon": "🌋", "cat": "weather", "desc": "Gọi Nắng Cực Điểm & bốc hơi miễn nhiễm hoàn toàn đòn hệ Nước", "m": {"entryWeather": "sun", "immuneType": "water", "immuneMsg": "🌋 ĐẠI HẠN BỐC HƠI ĐÒN NƯỚC!"}}, "disguise": {"id": "disguise", "nameEn": "Disguise", "nameVi": "LỚP NGỤY TRANG", "label": "LỚP NGỤY TRANG", "icon": "👻", "cat": "signature", "desc": "Chặn hoàn toàn đòn đánh đầu tiên (chỉ mất 8% HP khi vỡ mặt nạ)", "m": {"disguise": true}}, "download": {"id": "download", "nameEn": "Download", "nameVi": "TẢI DỮ LIỆU", "label": "TẢI DỮ LIỆU", "icon": "💾", "cat": "entry", "desc": "Ra sân tự tăng +18% Công hoặc Công Phép theo điểm yếu đối thủ", "m": {"entryDownload": 1.18}}, "dragonize": {"id": "dragonize", "nameEn": "Dragonize", "nameVi": "LONG HÓA", "label": "LONG HÓA", "icon": "🐉", "cat": "offense", "desc": "Biến chiêu hệ Thường thành hệ Rồng & tăng +20% sát thương", "m": {"ateType": "dragon", "ateMul": 1.2}}, "dragons_maw": {"id": "dragons_maw", "nameEn": "Dragon's Maw", "nameVi": "HÀM RỒNG", "label": "HÀM RỒNG", "icon": "🐉", "cat": "offense", "desc": "Tăng mạnh +28% sát thương mọi chiêu hệ Rồng", "m": {"typeBoost": ["dragon", 1.28]}}, "drizzle": {"id": "drizzle", "nameEn": "Drizzle", "nameVi": "MƯA RÀO", "label": "MƯA RÀO", "icon": "🌧️", "cat": "weather", "desc": "Ra sân gọi Mưa Bão (Nước +25%, Lửa -20%)", "m": {"entryWeather": "rain"}}, "drought": {"id": "drought", "nameEn": "Drought", "nameVi": "HẠN HÁN", "label": "HẠN HÁN", "icon": "☀️", "cat": "weather", "desc": "Ra sân gọi Nắng Gắt (Lửa +25%, Nước -20%)", "m": {"entryWeather": "sun"}}, "dry_skin": {"id": "dry_skin", "nameEn": "Dry Skin", "nameVi": "DA KHÔ", "label": "DA KHÔ", "icon": "💧", "cat": "immunity", "desc": "Hấp thụ đòn Nước +18% HP & hồi máu trong Mưa (+25% sát thương Lửa)", "m": {"absorbType": "water", "absorbEffect": "heal", "rainHeal": 0.04, "vulnType": ["fire", 1.25]}}, "early_bird": {"id": "early_bird", "nameEn": "Early Bird", "nameVi": "DẬY SỚM", "label": "DẬY SỚM", "icon": "🐦", "cat": "status", "desc": "Tỉnh khỏi trạng thái Ngủ nhanh gấp đôi (×2)", "m": {"earlyBird": true}}, "earth_eater": {"id": "earth_eater", "nameEn": "Earth Eater", "nameVi": "NUỐT ĐẤT", "label": "NUỐT ĐẤT", "icon": "🪨", "cat": "immunity", "desc": "Hấp thụ đòn Đất để hồi +18% HP", "m": {"absorbType": "ground", "absorbEffect": "heal"}}, "eelevate": {"id": "eelevate", "nameEn": "Eelevate", "nameVi": "LƠ LỬNG ĐIỆN TỪ", "label": "LƠ LỬNG ĐIỆN TỪ", "icon": "🛸", "cat": "immunity", "desc": "Miễn nhiễm đòn hệ Đất & +12% sát thương Điện", "m": {"levitate": true, "typeBoost": ["electric", 1.12]}}, "effect_spore": {"id": "effect_spore", "nameEn": "Effect Spore", "nameVi": "BÀO TỬ HIỆU ỨNG", "label": "BÀO TỬ HIỆU ỨNG", "icon": "🍄", "cat": "contact", "desc": "26% cơ hội gây Độc / Tê / Ngủ lên kẻ đánh cận chiến", "m": {"contactEffectSpore": 0.26}}, "electric_surge": {"id": "electric_surge", "nameEn": "Electric Surge", "nameVi": "ĐIỆN TRƯỜNG BÙNG NỔ", "label": "ĐIỆN TRƯỜNG BÙNG NỔ", "icon": "⚡", "cat": "terrain", "desc": "Ra sân dựng Điện Trường (Điện +25%, tích Nộ nhanh)", "m": {"entryWeather": "electric_terrain"}}, "electromorphosis": {"id": "electromorphosis", "nameEn": "Electromorphosis", "nameVi": "BIẾN ĐIỆN", "label": "BIẾN ĐIỆN", "icon": "⚡", "cat": "contact", "desc": "Khi trúng đòn tích điện khiến đòn đánh kế tiếp tăng +30% sát thương!", "m": {"chargeNextHit": 1.3}}, "embody_aspect": {"id": "embody_aspect", "nameEn": "Embody Aspect", "nameVi": "HIỆN THÂN MẶT NẠ", "label": "HIỆN THÂN MẶT NẠ", "icon": "🎭", "cat": "entry", "desc": "Ra sân tự tăng +18% Công & Tốc độ", "m": {"entrySelfStat": ["atk", 1.18], "speedMul": 1.1}}, "emergency_exit": {"id": "emergency_exit", "nameEn": "Emergency Exit", "nameVi": "THOÁT HIỂM KHẨN", "label": "THOÁT HIỂM KHẨN", "icon": "💨", "cat": "contact", "desc": "Khi HP dưới 50% tự bứt +30% tốc độ né tránh trong 6s", "m": {"lowHpSpeed": 0.3}}, "fairy_aura": {"id": "fairy_aura", "nameEn": "Fairy Aura", "nameVi": "HÀO QUANG TIÊN TỬ", "label": "HÀO QUANG TIÊN TỬ", "icon": "🌸", "cat": "signature", "desc": "Tăng +24% sát thương cho các chiêu hệ Tiên", "m": {"typeBoost": ["fairy", 1.24]}}, "filter": {"id": "filter", "nameEn": "Filter", "nameVi": "BỘ LỌC", "label": "BỘ LỌC", "icon": "🔷", "cat": "defense", "desc": "Giảm 24% sát thương từ các đòn khắc hệ (×2)", "m": {"superEffMul": 0.76}}, "fire_mane": {"id": "fire_mane", "nameEn": "Fire Mane", "nameVi": "BỜM LỬA", "label": "BỜM LỬA", "icon": "🔥", "cat": "offense", "desc": "Tăng +20% sát thương chiêu hệ Lửa", "m": {"typeBoost": ["fire", 1.2]}}, "flame_body": {"id": "flame_body", "nameEn": "Flame Body", "nameVi": "THÂN RỰC LỬA", "label": "THÂN RỰC LỬA", "icon": "🔥", "cat": "contact", "desc": "25% cơ hội gây Bỏng khi bị đánh cận chiến", "m": {"contactStatus": ["burn", 0.25]}}, "flare_boost": {"id": "flare_boost", "nameEn": "Flare Boost", "nameVi": "BÙNG CHÁY PHÉP", "label": "BÙNG CHÁY PHÉP", "icon": "🔥", "cat": "offense", "desc": "Khi bị Bỏng tăng mạnh +30% Công Phép", "m": {"statusBoost": ["burn", "spec", 1.3]}}, "flash_fire": {"id": "flash_fire", "nameEn": "Flash Fire", "nameVi": "HẤP THỤ LỬA", "label": "HẤP THỤ LỬA", "icon": "🔥", "cat": "immunity", "desc": "Miễn nhiễm đòn Lửa & hấp thụ tăng +22% Công & Công Phép (11s)", "m": {"absorbType": "fire", "absorbEffect": "boost_atk"}}, "flower_gift": {"id": "flower_gift", "nameEn": "Flower Gift", "nameVi": "QUÀ TẶNG HOA", "label": "QUÀ TẶNG HOA", "icon": "🌸", "cat": "defense", "desc": "Giảm 8% sát thương Phép; dưới Nắng Gắt tăng +20% Công vật lý & giảm mạnh sát thương Phép (-23%)", "m": {"weatherAtkMul": ["sun", "phys", 1.2], "specTakenMul": 0.92, "weatherSpecTakenMul": ["sun", 0.84]}}, "flower_veil": {"id": "flower_veil", "nameEn": "Flower Veil", "nameVi": "MÀN HOA", "label": "MÀN HOA", "icon": "🌺", "cat": "defense", "desc": "Miễn nhiễm giảm chỉ số & kháng 50% trạng thái xấu", "m": {"immuneStatDrop": true, "statusResistChance": 0.5}}, "fluffy": {"id": "fluffy", "nameEn": "Fluffy", "nameVi": "BÔNG XÙ", "label": "BÔNG XÙ", "icon": "🧸", "cat": "defense", "desc": "Giảm 32% sát thương đòn cận chiến (nhưng nhận +30% từ Lửa)", "m": {"contactTakenMul": 0.68, "vulnType": ["fire", 1.3]}}, "forecast": {"id": "forecast", "nameEn": "Forecast", "nameVi": "DỰ BÁO THỜI TIẾT", "label": "DỰ BÁO THỜI TIẾT", "icon": "🌦️", "cat": "weather", "desc": "Thích nghi thời tiết: +20% sát thương khi sân có thời tiết", "m": {"anyWeatherDmgMul": 1.2}}, "forewarn": {"id": "forewarn", "nameEn": "Forewarn", "nameVi": "TIÊN TRI", "label": "TIÊN TRI", "icon": "🔮", "cat": "entry", "desc": "Nhìn thấu tuyệt chiêu đối thủ, giảm 15% sát thương chiêu cuối", "m": {"ultTakenMul": 0.85}}, "friend_guard": {"id": "friend_guard", "nameEn": "Friend Guard", "nameVi": "BẢO VỆ ĐỒNG ĐỘI", "label": "BẢO VỆ ĐỒNG ĐỘI", "icon": "💞", "cat": "defense", "desc": "Lá chắn tâm giao giảm 14% mọi sát thương nhận vào", "m": {"defDmgMul": 0.86}}, "frisk": {"id": "frisk", "nameEn": "Frisk", "nameVi": "SOI XÉT", "label": "SOI XÉT", "icon": "🔎", "cat": "entry", "desc": "Phát hiện sơ hở đối thủ, +10% tỉ lệ chí mạng & +8% sát thương", "m": {"critBonus": 0.1, "dmgMul": 1.08}}, "full_metal_body": {"id": "full_metal_body", "nameEn": "Full Metal Body", "nameVi": "THÂN KIM LOẠI", "label": "THÂN KIM LOẠI", "icon": "🦁", "cat": "defense", "desc": "Miễn nhiễm mọi hiệu ứng giảm chỉ số (không thể xuyên phá)", "m": {"immuneStatDrop": true, "unbreakable": true}}, "fur_coat": {"id": "fur_coat", "nameEn": "Fur Coat", "nameVi": "LÔNG DÀY", "label": "LÔNG DÀY", "icon": "🐩", "cat": "defense", "desc": "Giảm 30% sát thương từ mọi đòn Vật Lý", "m": {"physTakenMul": 0.7}}, "gale_wings": {"id": "gale_wings", "nameEn": "Gale Wings", "nameVi": "CÁNH BÃO TÁP", "label": "CÁNH BÃO TÁP", "icon": "🦅", "cat": "speed", "desc": "Khi HP trên 60%: tốc độ ra chiêu nhanh +22% & chiêu Bay +15%", "m": {"galeWings": true}}, "galvanize": {"id": "galvanize", "nameEn": "Galvanize", "nameVi": "ĐIỆN HÓA", "label": "ĐIỆN HÓA", "icon": "⚡", "cat": "offense", "desc": "Biến chiêu hệ Thường thành hệ Điện & tăng +20% sát thương", "m": {"ateType": "electric", "ateMul": 1.2}}, "gluttony": {"id": "gluttony", "nameEn": "Gluttony", "nameVi": "PHÀM ĂN", "label": "PHÀM ĂN", "icon": "🍓", "cat": "sustain", "desc": "Ăn quả sớm khi HP dưới 55% để hồi +14% HP", "m": {"clutchHealPct": 0.14, "clutchThresh": 0.55}}, "good_as_gold": {"id": "good_as_gold", "nameEn": "Good as Gold", "nameVi": "THÂN VÀNG RÒNG", "label": "THÂN VÀNG RÒNG", "icon": "🪙", "cat": "signature", "desc": "Miễn nhiễm hoàn toàn trạng thái xấu & sát thương bẫy gián tiếp", "m": {"immuneAllStatus": true, "magicGuard": true}}, "gooey": {"id": "gooey", "nameEn": "Gooey", "nameVi": "NHẦY DÍNH", "label": "NHẦY DÍNH", "icon": "🐌", "cat": "contact", "desc": "Chất nhờn làm chậm 20% tốc độ kẻ đánh cận chiến", "m": {"contactSlow": 0.8}}, "gorilla_tactics": {"id": "gorilla_tactics", "nameEn": "Gorilla Tactics", "nameVi": "CUỒNG BẠO", "label": "CUỒNG BẠO", "icon": "🦍", "cat": "offense", "desc": "Tăng +26% sát thương đòn vật lý đầy uy lực", "m": {"physDmgMul": 1.26}}, "grass_pelt": {"id": "grass_pelt", "nameEn": "Grass Pelt", "nameVi": "BỘ LÔNG CỎ", "label": "BỘ LÔNG CỎ", "icon": "🌿", "cat": "defense", "desc": "Giảm 22% sát thương vật lý trong Thảo Trường (hoặc -10% thường)", "m": {"terrainDefMul": ["grassy_terrain", 0.78], "physTakenMul": 0.9}}, "grassy_surge": {"id": "grassy_surge", "nameEn": "Grassy Surge", "nameVi": "THẢO TRƯỜNG BÙNG NỔ", "label": "THẢO TRƯỜNG BÙNG NỔ", "icon": "🌿", "cat": "terrain", "desc": "Ra sân dựng Thảo Trường (Cỏ +25%, hồi nhẹ HP)", "m": {"entryWeather": "grassy_terrain"}}, "grim_neigh": {"id": "grim_neigh", "nameEn": "Grim Neigh", "nameVi": "TIẾNG HÍ U ÁM", "label": "TIẾNG HÍ U ÁM", "icon": "👻", "cat": "ko", "desc": "Tăng +6% Công Phép cơ bản; hạ gục đối thủ lập tức bùng nổ +24% Công Phép!", "m": {"koBoost": ["spa", 1.24], "specDmgMul": 1.06}}, "guard_dog": {"id": "guard_dog", "nameEn": "Guard Dog", "nameVi": "CHÓ CANH GÁC", "label": "CHÓ CANH GÁC", "icon": "🐕", "cat": "defense", "desc": "Kháng đẩy lùi & tăng +25% Công khi dính Uy Áp", "m": {"defiant": "atk", "knockbackMul": 0.35}}, "gulp_missile": {"id": "gulp_missile", "nameEn": "Gulp Missile", "nameVi": "TÊN LỬA BẮN RA", "label": "TÊN LỬA BẮN RA", "icon": "🐦", "cat": "contact", "desc": "Khi trúng đòn phản pháo -9% HP & giảm tốc đối thủ", "m": {"contactThorns": 0.09, "hitSlow": 0.85}}, "guts": {"id": "guts", "nameEn": "Guts", "nameVi": "Ý CHÍ SẮT ĐÁ", "label": "Ý CHÍ SẮT ĐÁ", "icon": "🔥", "cat": "offense", "desc": "Khi dính trạng thái xấu: tăng +30% Công vật lý & bỏ qua giảm Công do Bỏng", "m": {"guts": 1.3}}, "hadron_engine": {"id": "hadron_engine", "nameEn": "Hadron Engine", "nameVi": "ĐỘNG CƠ HADRON", "label": "ĐỘNG CƠ HADRON", "icon": "⚡", "cat": "terrain", "desc": "Ra sân dựng Điện Trường & tăng +22% Công Phép trong Điện Trường", "m": {"entryWeather": "electric_terrain", "weatherAtkMul": ["electric_terrain", "spec", 1.22]}}, "harvest": {"id": "harvest", "nameEn": "Harvest", "nameVi": "THU HOẠCH", "label": "THU HOẠCH", "icon": "🍎", "cat": "sustain", "desc": "Khi HP ≤45% tự ăn quả mọng hồi +16% HP (+24% HP dưới Nắng Gắt)", "m": {"clutchHealPct": 0.16, "sunClutchHealPct": 0.24}}, "healer": {"id": "healer", "nameEn": "Healer", "nameVi": "TRỊ LIỆU", "label": "TRỊ LIỆU", "icon": "💚", "cat": "status", "desc": "Tự thanh lọc trạng thái xấu & hồi nhẹ 2.5% HP mỗi 4s", "m": {"autoCleanseSec": 4.5, "regenTick": [4.0, 0.025]}}, "heatproof": {"id": "heatproof", "nameEn": "Heatproof", "nameVi": "CHỊU NHIỆT", "label": "CHỊU NHIỆT", "icon": "🔔", "cat": "defense", "desc": "Giảm 38% sát thương hệ Lửa & giảm nửa sát thương Bỏng", "m": {"resistTypes": [["fire"], 0.62], "burnDotMul": 0.5}}, "heavy_metal": {"id": "heavy_metal", "nameEn": "Heavy Metal", "nameVi": "KIM LOẠI NẶNG", "label": "KIM LOẠI NẶNG", "icon": "⚓", "cat": "defense", "desc": "Tăng gấp đôi trọng lượng: siêu kháng đẩy lùi & Heavy Slam cực mạnh", "m": {"weightMul": 2.0, "knockbackMul": 0.45}}, "honey_gather": {"id": "honey_gather", "nameEn": "Honey Gather", "nameVi": "GOM MẬT", "label": "GOM MẬT", "icon": "🍯", "cat": "sustain", "desc": "Mật ngọt hồi +12% HP khi máu thấp & +10% tích Nộ", "m": {"clutchHealPct": 0.12, "energyMul": 1.1}}, "hospitality": {"id": "hospitality", "nameEn": "Hospitality", "nameVi": "HIẾU KHÁCH", "label": "HIẾU KHÁCH", "icon": "🍵", "cat": "entry", "desc": "Ra sân hồi +10% HP (khi mất máu & cho đồng đội); khi HP ≤45% hồi thêm +14% HP", "m": {"entryHealPct": 0.1, "clutchHealPct": 0.14}}, "huge_power": {"id": "huge_power", "nameEn": "Huge Power", "nameVi": "ĐẠI LỰC SĨ", "label": "ĐẠI LỰC SĨ", "icon": "💪", "cat": "offense", "desc": "Cường hóa sức mạnh vật lý ×1.38 mọi đòn cận chiến/vật lý", "m": {"physDmgMul": 1.38}}, "hunger_switch": {"id": "hunger_switch", "nameEn": "Hunger Switch", "nameVi": "ĐÓI BỤNG ĐỔI DẠNG", "label": "ĐÓI BỤNG ĐỔI DẠNG", "icon": "⚡", "cat": "signature", "desc": "Mỗi nhịp đổi trạng thái tăng +15% sát thương Điện / Bóng Tối", "m": {"typeBoost2": [["electric", "dark"], 1.15]}}, "hustle": {"id": "hustle", "nameEn": "Hustle", "nameVi": "HUNG HÃN", "label": "HUNG HÃN", "icon": "💢", "cat": "offense", "desc": "Tăng +22% sát thương đòn vật lý (nhịp đánh hăng máu)", "m": {"physDmgMul": 1.22}}, "hydration": {"id": "hydration", "nameEn": "Hydration", "nameVi": "THỦY HÓA", "label": "THỦY HÓA", "icon": "💧", "cat": "status", "desc": "Trong Mưa Bão tự thanh lọc mọi trạng thái xấu tức thì", "m": {"weatherCleanse": "rain", "rainHeal": 0.025}}, "hyper_cutter": {"id": "hyper_cutter", "nameEn": "Hyper Cutter", "nameVi": "KỀM SIÊU CẮT", "label": "KỀM SIÊU CẮT", "icon": "🦀", "cat": "defense", "desc": "Không thể bị giảm Công vật lý & +8% sát thương vật lý", "m": {"immuneStatDrop": true, "physDmgMul": 1.08}}, "ice_body": {"id": "ice_body", "nameEn": "Ice Body", "nameVi": "THÂN BĂNG", "label": "THÂN BĂNG", "icon": "❄️", "cat": "sustain", "desc": "Hồi +4% HP mỗi 2.5s trong Bão Tuyết", "m": {"snowHeal": 0.04}}, "ice_face": {"id": "ice_face", "nameEn": "Ice Face", "nameVi": "MẶT NẠ BĂNG", "label": "MẶT NẠ BĂNG", "icon": "🧊", "cat": "signature", "desc": "Chặn hoàn toàn đòn vật lý đầu tiên nhờ lớp giáp băng", "m": {"iceFace": true}}, "ice_scales": {"id": "ice_scales", "nameEn": "Ice Scales", "nameVi": "VẢY BĂNG", "label": "VẢY BĂNG", "icon": "❄️", "cat": "defense", "desc": "Giảm 30% sát thương từ mọi đòn Phép (Special)", "m": {"specTakenMul": 0.7}}, "illuminate": {"id": "illuminate", "nameEn": "Illuminate", "nameVi": "PHÁT SÁNG", "label": "PHÁT SÁNG", "icon": "💡", "cat": "offense", "desc": "Ánh sáng rọi rõ mục tiêu: xuyên né tránh & +8% sát thương phép", "m": {"ignoreEvasion": true, "specDmgMul": 1.08}}, "illusion": {"id": "illusion", "nameEn": "Illusion", "nameVi": "ẢO ẢNH", "label": "ẢO ẢNH", "icon": "🦊", "cat": "entry", "desc": "Ẩn thân khi ra sân: đòn đầu tiên gây +25% sát thương & tăng né tránh", "m": {"firstHitBoost": 1.25, "evasionBonus": 0.08}}, "immunity": {"id": "immunity", "nameEn": "Immunity", "nameVi": "MIỄN DỊCH ĐỘC", "label": "MIỄN DỊCH ĐỘC", "icon": "🛡️", "cat": "status", "desc": "Miễn nhiễm hoàn toàn trạng thái Trúng Độc", "m": {"immuneStatus": ["poison"]}}, "imposter": {"id": "imposter", "nameEn": "Imposter", "nameVi": "BIẾN HÌNH", "label": "BIẾN HÌNH", "icon": "🟣", "cat": "entry", "desc": "Ra sân tự biến hình 3D sao chép đối thủ (giữ HP cân bằng)", "m": {"imposter": true, "dmgMul": 1.06, "defDmgMul": 0.94}}, "infiltrator": {"id": "infiltrator", "nameEn": "Infiltrator", "nameVi": "XÂM NHẬP", "label": "XÂM NHẬP", "icon": "💨", "cat": "offense", "desc": "Xuyên thủng hoàn toàn Tường Vật Lý / Tường Phép / Cực Quang", "m": {"ignoreScreens": true}}, "innards_out": {"id": "innards_out", "nameEn": "Innards Out", "nameVi": "PHẢN SÁT TỬ THẦN", "label": "PHẢN SÁT TỬ THẦN", "icon": "💥", "cat": "contact", "desc": "Khi bị hạ gục gây 16% HP tối đa sát thương phản kích (hiệu quả nhất ở đấu đội/nhiều lượt)", "m": {"koRevenge": 0.16}}, "inner_focus": {"id": "inner_focus", "nameEn": "Inner Focus", "nameVi": "TẬP TRUNG NỘI TÂM", "label": "TẬP TRUNG NỘI TÂM", "icon": "🧘", "cat": "status", "desc": "Miễn nhiễm Choáng ngắt chiêu & kháng Uy Áp", "m": {"immuneFlinch": true, "immuneStatDrop": true}}, "insomnia": {"id": "insomnia", "nameEn": "Insomnia", "nameVi": "MẤT NGỦ", "label": "MẤT NGỦ", "icon": "👀", "cat": "status", "desc": "Miễn nhiễm hoàn toàn trạng thái Ngủ", "m": {"immuneStatus": ["sleep"]}}, "intimidate": {"id": "intimidate", "nameEn": "Intimidate", "nameVi": "UY ÁP", "label": "UY ÁP", "icon": "🦁", "cat": "entry", "desc": "Ra sân làm đối thủ giảm 15% Công vật lý", "m": {"entryOppStat": ["atk", 0.85]}}, "intrepid_sword": {"id": "intrepid_sword", "nameEn": "Intrepid Sword", "nameVi": "KIẾM DŨNG CẢM", "label": "KIẾM DŨNG CẢM", "icon": "⚔️", "cat": "entry", "desc": "Ra sân tự tăng +20% Công vật lý", "m": {"entrySelfStat": ["atk", 1.2]}}, "iron_barbs": {"id": "iron_barbs", "nameEn": "Iron Barbs", "nameVi": "GAI THÉP", "label": "GAI THÉP", "icon": "⚙️", "cat": "contact", "desc": "Phản lại 10% HP tối đa lên kẻ đánh cận chiến", "m": {"contactThorns": 0.1}}, "iron_fist": {"id": "iron_fist", "nameEn": "Iron Fist", "nameVi": "NẮM ĐẤM THÉP", "label": "NẮM ĐẤM THÉP", "icon": "🥊", "cat": "offense", "desc": "Tăng +24% sát thương cho tất cả chiêu Đấm (Punch)", "m": {"punchDmgMul": 1.24}}, "justified": {"id": "justified", "nameEn": "Justified", "nameVi": "CHÍNH NGHĨA", "label": "CHÍNH NGHĨA", "icon": "⚖️", "cat": "contact", "desc": "Khi trúng đòn hệ Bóng Tối tăng mạnh +25% Công vật lý", "m": {"hitTypeBoost": ["dark", "atk", 1.25]}}, "keen_eye": {"id": "keen_eye", "nameEn": "Keen Eye", "nameVi": "MẮT TINH", "label": "MẮT TINH", "icon": "🦅", "cat": "defense", "desc": "Không bị giảm chính xác & xuyên né tránh của đối thủ", "m": {"ignoreEvasion": true, "immuneStatDrop": true}}, "klutz": {"id": "klutz", "nameEn": "Klutz", "nameVi": "HẬU ĐẬU", "label": "HẬU ĐẬU", "icon": "🐰", "cat": "speed", "desc": "Di chuyển khó đoán: +12% né tránh & +8% tốc độ", "m": {"evasionBonus": 0.12, "speedMul": 1.08}}, "leaf_guard": {"id": "leaf_guard", "nameEn": "Leaf Guard", "nameVi": "LÁ CHẮN THẢO MỘC", "label": "LÁ CHẮN THẢO MỘC", "icon": "🍃", "cat": "status", "desc": "Dưới Nắng Gắt miễn nhiễm mọi trạng thái xấu", "m": {"weatherImmuneStatus": "sun"}}, "levitate": {"id": "levitate", "nameEn": "Levitate", "nameVi": "LƠ LỬNG", "label": "LƠ LỬNG", "icon": "🛸", "cat": "immunity", "desc": "Miễn nhiễm hoàn toàn đòn hệ Đất & bẫy mặt đất", "m": {"levitate": true}}, "libero": {"id": "libero", "nameEn": "Libero", "nameVi": "TỰ DO BIẾN HỆ", "label": "TỰ DO BIẾN HỆ", "icon": "⚽", "cat": "signature", "desc": "Tự đổi hệ theo chiêu đang dùng → mọi đòn đều hưởng STAB +20%!", "m": {"protean": true}}, "light_metal": {"id": "light_metal", "nameEn": "Light Metal", "nameVi": "KIM LOẠI NHẸ", "label": "KIM LOẠI NHẸ", "icon": "🪶", "cat": "defense", "desc": "Giảm nửa trọng lượng & tăng +12% tốc độ di chuyển/né đòn", "m": {"weightMul": 0.5, "speedMul": 1.12}}, "lightning_rod": {"id": "lightning_rod", "nameEn": "Lightning Rod", "nameVi": "CỘT THU LÔI", "label": "CỘT THU LÔI", "icon": "⚡", "cat": "immunity", "desc": "Miễn nhiễm đòn Điện & tăng +22% Công Phép", "m": {"absorbType": "electric", "absorbEffect": "boost_spa"}}, "limber": {"id": "limber", "nameEn": "Limber", "nameVi": "MỀM DẺO", "label": "MỀM DẺO", "icon": "🤸", "cat": "status", "desc": "Miễn nhiễm hoàn toàn trạng thái Tê Liệt", "m": {"immuneStatus": ["paralyze"]}}, "lingering_aroma": {"id": "lingering_aroma", "nameEn": "Lingering Aroma", "nameVi": "HƯƠNG VƯƠNG VẤN", "label": "HƯƠNG VƯƠNG VẤN", "icon": "🐽", "cat": "contact", "desc": "Mùi hương làm chậm nhịp chiêu & giảm 10% sát thương cận chiến", "m": {"cursedBody": 0.3, "contactTakenMul": 0.9}}, "liquid_ooze": {"id": "liquid_ooze", "nameEn": "Liquid Ooze", "nameVi": "CHẤT LỎNG ĐỘC", "label": "CHẤT LỎNG ĐỘC", "icon": "🧪", "cat": "status", "desc": "Đảo ngược kỹ năng hút máu của đối thủ thành sát thương ngược!", "m": {"liquidOoze": true}}, "liquid_voice": {"id": "liquid_voice", "nameEn": "Liquid Voice", "nameVi": "GIỌNG HÁT THỦY TRIỀU", "label": "GIỌNG HÁT THỦY TRIỀU", "icon": "🎵", "cat": "offense", "desc": "Biến chiêu Âm Thanh thành hệ Nước & tăng +15% uy lực", "m": {"liquidVoice": 1.15}}, "long_reach": {"id": "long_reach", "nameEn": "Long Reach", "nameVi": "TẦM XA", "label": "TẦM XA", "icon": "🏹", "cat": "offense", "desc": "Đòn đánh không chạm trực tiếp, tránh mọi đặc tính phản sát thương", "m": {"noContact": true, "dmgMul": 1.08}}, "magic_bounce": {"id": "magic_bounce", "nameEn": "Magic Bounce", "nameVi": "PHẢN CHIẾU MA THUẬT", "label": "PHẢN CHIẾU MA THUẬT", "icon": "🔮", "cat": "defense", "desc": "Phản ngược trạng thái xấu (Bỏng/Độc/Tê/Ngủ) về phía đối thủ!", "m": {"magicBounce": true}}, "magic_guard": {"id": "magic_guard", "nameEn": "Magic Guard", "nameVi": "PHÒNG HỘ MA THUẬT", "label": "PHÒNG HỘ MA THUẬT", "icon": "✨", "cat": "defense", "desc": "Miễn nhiễm mọi sát thương gián tiếp (Bỏng/Độc/Bẫy/Sàn/Phản lực)", "m": {"magicGuard": true}}, "magician": {"id": "magician", "nameEn": "Magician", "nameVi": "ẢO THUẬT GIA", "label": "ẢO THUẬT GIA", "icon": "🪄", "cat": "contact", "desc": "Đòn đánh hút +8% Nộ từ đối thủ", "m": {"stealEnergy": 8}}, "magma_armor": {"id": "magma_armor", "nameEn": "Magma Armor", "nameVi": "GIÁP DUNG NHAM", "label": "GIÁP DUNG NHAM", "icon": "🌋", "cat": "status", "desc": "Miễn nhiễm hoàn toàn Đóng Băng & giảm 15% đòn Băng", "m": {"immuneStatus": ["freeze"], "resistTypes": [["ice"], 0.85]}}, "magnet_pull": {"id": "magnet_pull", "nameEn": "Magnet Pull", "nameVi": "LỰC HÚT TỪ TRƯỜNG", "label": "LỰC HÚT TỪ TRƯỜNG", "icon": "🧲", "cat": "entry", "desc": "Hút chặt hệ Thép (+22% sát thương lên hệ Thép & +10% Công Phép)", "m": {"vsTypeBoost": ["steel", 1.22], "specDmgMul": 1.1}}, "marvel_scale": {"id": "marvel_scale", "nameEn": "Marvel Scale", "nameVi": "VẢY HUYỀN ẢO", "label": "VẢY HUYỀN ẢO", "icon": "🐉", "cat": "defense", "desc": "Khi bị trạng thái xấu, tăng +32% phòng thủ chống mọi đòn đánh", "m": {"marvelScale": 0.72}}, "mega_launcher": {"id": "mega_launcher", "nameEn": "Mega Launcher", "nameVi": "PHÁO ĐẠI BÁC", "label": "PHÁO ĐẠI BÁC", "icon": "🔵", "cat": "offense", "desc": "Tăng +28% sát thương cho chiêu Sóng/Cầu Năng Lượng (Pulse/Aura)", "m": {"pulseDmgMul": 1.28}}, "mega_sol": {"id": "mega_sol", "nameEn": "Mega Sol", "nameVi": "MẶT TRỜI RỰC RỠ", "label": "MẶT TRỜI RỰC RỠ", "icon": "☀️", "cat": "weather", "desc": "Sức mạnh ánh dương: gọi Nắng Gắt & +18% Công Phép", "m": {"entryWeather": "sun", "specDmgMul": 1.18}}, "merciless": {"id": "merciless", "nameEn": "Merciless", "nameVi": "TÀN NHẪN", "label": "TÀN NHẪN", "icon": "☠️", "cat": "offense", "desc": "Tăng +55% tỉ lệ Chí Mạng khi đối thủ đang bị Trúng Độc", "m": {"merciless": true}}, "mimicry": {"id": "mimicry", "nameEn": "Mimicry", "nameVi": "NGỤY TRANG ĐỊA HÌNH", "label": "NGỤY TRANG ĐỊA HÌNH", "icon": "🦎", "cat": "terrain", "desc": "Thích nghi địa hình/thời tiết: giảm 10% sát thương nhận & +15% sát thương khi có thời tiết/địa hình", "m": {"anyWeatherDmgMul": 1.15, "defDmgMul": 0.9}}, "minds_eye": {"id": "minds_eye", "nameEn": "Mind's Eye", "nameVi": "TÂM NHÃN", "label": "TÂM NHÃN", "icon": "👁️", "cat": "offense", "desc": "Đánh trúng hệ Ma, xuyên né tránh & kháng giảm chính xác", "m": {"scrappy": true, "ignoreEvasion": true}}, "minus": {"id": "minus", "nameEn": "Minus", "nameVi": "CỰC ÂM", "label": "CỰC ÂM", "icon": "➖", "cat": "offense", "desc": "Tăng +14% Công Phép & +10% tốc độ tích Nộ", "m": {"specDmgMul": 1.14, "energyMul": 1.1}}, "mirror_armor": {"id": "mirror_armor", "nameEn": "Mirror Armor", "nameVi": "GIÁP GƯƠNG", "label": "GIÁP GƯƠNG", "icon": "🪞", "cat": "defense", "desc": "Phản ngược hiệu ứng giảm chỉ số (như Uy Áp) lại đối thủ", "m": {"mirrorArmor": true, "immuneStatDrop": true}}, "misty_surge": {"id": "misty_surge", "nameEn": "Misty Surge", "nameVi": "SƯƠNG MÙ BÙNG NỔ", "label": "SƯƠNG MÙ BÙNG NỔ", "icon": "🌫️", "cat": "terrain", "desc": "Ra sân dựng Sương Trường (Miễn trạng thái xấu, giảm 25% đòn Rồng)", "m": {"entryWeather": "misty_terrain"}}, "mold_breaker": {"id": "mold_breaker", "nameEn": "Mold Breaker", "nameVi": "PHÁ KHUÔN", "label": "PHÁ KHUÔN", "icon": "🔨", "cat": "offense", "desc": "Đòn tấn công xuyên qua đặc tính phòng ngự/miễn nhiễm của đối thủ", "m": {"moldBreaker": true}}, "moody": {"id": "moody", "nameEn": "Moody", "nameVi": "THẤT THƯỜNG", "label": "THẤT THƯỜNG", "icon": "🎲", "cat": "speed", "desc": "Cứ 6 giây tự bùng nổ ngẫu nhiên +22% Công / Thủ / Tốc độ!", "m": {"moody": true}}, "motor_drive": {"id": "motor_drive", "nameEn": "Motor Drive", "nameVi": "ĐỘNG CƠ ĐIỆN", "label": "ĐỘNG CƠ ĐIỆN", "icon": "🏎️", "cat": "immunity", "desc": "Miễn nhiễm đòn Điện & hấp thụ tăng +26% Tốc độ (10s)", "m": {"absorbType": "electric", "absorbEffect": "boost_spe"}}, "moxie": {"id": "moxie", "nameEn": "Moxie", "nameVi": "TỰ TIN CAO ĐỘ", "label": "TỰ TIN CAO ĐỘ", "icon": "🔥", "cat": "ko", "desc": "Tăng +6% Công vật lý cơ bản; hạ gục đối thủ lập tức bùng nổ +24% Công vật lý!", "m": {"koBoost": ["atk", 1.24], "physDmgMul": 1.06}}, "multiscale": {"id": "multiscale", "nameEn": "Multiscale", "nameVi": "VẢY ĐA TẦNG", "label": "VẢY ĐA TẦNG", "icon": "✨", "cat": "defense", "desc": "Giảm 38% sát thương nhận vào khi đang đầy máu (≥98% HP)", "m": {"multiscale": 0.62}}, "multitype": {"id": "multitype", "nameEn": "Multitype", "nameVi": "ĐA NGUYÊN HỆ", "label": "ĐA NGUYÊN HỆ", "icon": "🌟", "cat": "signature", "desc": "Thần Sáng Tạo biến đổi mọi chiêu đều đạt STAB +20% & +10% uy lực", "m": {"protean": true, "dmgMul": 1.1}}, "mummy": {"id": "mummy", "nameEn": "Mummy", "nameVi": "XÁC ƯỚP", "label": "XÁC ƯỚP", "icon": "🧻", "cat": "contact", "desc": "35% làm chậm nhịp chiêu kẻ đánh cận chiến & giảm 10% Công vật lý đối thủ", "m": {"cursedBody": 0.35, "contactDropAtk": 0.9}}, "mycelium_might": {"id": "mycelium_might", "nameEn": "Mycelium Might", "nameVi": "UY LỰC NẤM", "label": "UY LỰC NẤM", "icon": "🍄", "cat": "offense", "desc": "Trạng thái & chiêu thức xuyên qua đặc tính phòng ngự đối thủ", "m": {"moldBreaker": true}}, "natural_cure": {"id": "natural_cure", "nameEn": "Natural Cure", "nameVi": "TỰ CHỮA LÀNH", "label": "TỰ CHỮA LÀNH", "icon": "🌿", "cat": "status", "desc": "Tự giải trừ trạng thái xấu nhanh chóng (mỗi 4.0s)", "m": {"autoCleanseSec": 4.0}}, "neuroforce": {"id": "neuroforce", "nameEn": "Neuroforce", "nameVi": "NÃO BỘ SIÊU PHÀM", "label": "NÃO BỘ SIÊU PHÀM", "icon": "🧠", "cat": "offense", "desc": "Tăng thêm +22% sát thương khi đánh đòn khắc hệ (×2)", "m": {"superEffOffMul": 1.22}}, "neutralizing_gas": {"id": "neutralizing_gas", "nameEn": "Neutralizing Gas", "nameVi": "KHÍ TRUNG HÒA", "label": "KHÍ TRUNG HÒA", "icon": "💨", "cat": "entry", "desc": "Áp chế khí trường, xuyên qua các đặc tính phòng thủ đối thủ", "m": {"moldBreaker": true, "oppEnergyMul": 0.88}}, "no_guard": {"id": "no_guard", "nameEn": "No Guard", "nameVi": "KHÔNG PHÒNG THỦ", "label": "KHÔNG PHÒNG THỦ", "icon": "🎯", "cat": "offense", "desc": "Mọi đòn đánh tất trúng 100%, xuyên mọi né tránh", "m": {"ignoreEvasion": true, "dmgMul": 1.06}}, "normalize": {"id": "normalize", "nameEn": "Normalize", "nameVi": "CHUẨN HÓA", "label": "CHUẨN HÓA", "icon": "⚪", "cat": "offense", "desc": "Chuẩn hóa chiêu về hệ Thường & tăng +20% sát thương", "m": {"normalize": 1.2}}, "oblivious": {"id": "oblivious", "nameEn": "Oblivious", "nameVi": "VÔ CẢM", "label": "VÔ CẢM", "icon": "😶", "cat": "status", "desc": "Miễn nhiễm Khiêu Khích & kháng Uy Áp", "m": {"immuneStatDrop": true, "immuneTaunt": true}}, "opportunist": {"id": "opportunist", "nameEn": "Opportunist", "nameVi": "CHỚP THỜI CƠ", "label": "CHỚP THỜI CƠ", "icon": "🦅", "cat": "entry", "desc": "Tận dụng sơ hở: +14% sát thương khi đối thủ đang có buff", "m": {"opportunist": true, "dmgMul": 1.08}}, "orichalcum_pulse": {"id": "orichalcum_pulse", "nameEn": "Orichalcum Pulse", "nameVi": "NHỊP ĐẬP CỔ ĐẠI", "label": "NHỊP ĐẬP CỔ ĐẠI", "icon": "🔥", "cat": "weather", "desc": "Ra sân gọi Nắng Gắt & tăng +22% Công vật lý dưới nắng", "m": {"entryWeather": "sun", "weatherAtkMul": ["sun", "phys", 1.22]}}, "overcoat": {"id": "overcoat", "nameEn": "Overcoat", "nameVi": "ÁO CHOÀNG", "label": "ÁO CHOÀNG", "icon": "🧥", "cat": "defense", "desc": "Miễn nhiễm bão cát/tuyết, bào tử & giảm 10% sát thương phép", "m": {"magicGuardDot": true, "specTakenMul": 0.9}}, "overgrow": {"id": "overgrow", "nameEn": "Overgrow", "nameVi": "MÃNH MỘC", "label": "MÃNH MỘC", "icon": "🌿", "cat": "clutch", "desc": "Khi HP dưới 35%, tăng mạnh +32% sát thương hệ Cỏ", "m": {"pinchType": "grass", "pinchMul": 1.32}}, "own_tempo": {"id": "own_tempo", "nameEn": "Own Tempo", "nameVi": "NHỊP ĐIỆU RIÊNG", "label": "NHỊP ĐIỆU RIÊNG", "icon": "🎵", "cat": "status", "desc": "Miễn nhiễm Hỗn Loạn & kháng Uy Áp giảm Công", "m": {"immuneStatDrop": true, "immuneStatus": ["confuse"]}}, "parental_bond": {"id": "parental_bond", "nameEn": "Parental Bond", "nameVi": "MẪU TỬ ĐỒNG TÂM", "label": "MẪU TỬ ĐỒNG TÂM", "icon": "🦘", "cat": "signature", "desc": "Đòn đánh luôn kèm cú đánh thứ hai cộng thêm +22% sát thương", "m": {"dmgMul": 1.22}}, "pastel_veil": {"id": "pastel_veil", "nameEn": "Pastel Veil", "nameVi": "MÀN PHẤN", "label": "MÀN PHẤN", "icon": "🦄", "cat": "status", "desc": "Miễn nhiễm hoàn toàn trạng thái Trúng Độc", "m": {"immuneStatus": ["poison"]}}, "perish_body": {"id": "perish_body", "nameEn": "Perish Body", "nameVi": "THÂN HỦY DIỆT", "label": "THÂN HỦY DIỆT", "icon": "💀", "cat": "contact", "desc": "Khi bị đánh cận chiến kích hoạt đếm ngược 6.5s giáng lời nguyền nặng lên cả hai bên", "m": {"perishBody": true}}, "pickpocket": {"id": "pickpocket", "nameEn": "Pickpocket", "nameVi": "MÓC TÚI", "label": "MÓC TÚI", "icon": "🦝", "cat": "contact", "desc": "Khi bị đánh cận chiến cướp +10% Nộ của đối thủ", "m": {"contactStealEnergy": 10}}, "pickup": {"id": "pickup", "nameEn": "Pickup", "nameVi": "NHẶT ĐỒ", "label": "NHẶT ĐỒ", "icon": "🎒", "cat": "sustain", "desc": "Nhặt vật phẩm chiến trường: +12% tích Nộ & hồi +10% HP khi nguy cấp", "m": {"clutchHealPct": 0.1, "energyMul": 1.12}}, "piercing_drill": {"id": "piercing_drill", "nameEn": "Piercing Drill", "nameVi": "MŨI KHOAN XUYÊN THỦNG", "label": "MŨI KHOAN XUYÊN THỦNG", "icon": "🔩", "cat": "offense", "desc": "Xuyên phá 1 phần phòng thủ & khiên chắn (+15% sát thương)", "m": {"ignoreGuard": true, "dmgMul": 1.15}}, "pixilate": {"id": "pixilate", "nameEn": "Pixilate", "nameVi": "TIÊN HÓA", "label": "TIÊN HÓA", "icon": "🧚", "cat": "offense", "desc": "Biến chiêu hệ Thường thành hệ Tiên & tăng +20% sát thương", "m": {"ateType": "fairy", "ateMul": 1.2}}, "plus": {"id": "plus", "nameEn": "Plus", "nameVi": "CỰC DƯƠNG", "label": "CỰC DƯƠNG", "icon": "➕", "cat": "offense", "desc": "Tăng +14% Công Phép & +10% tốc độ tích Nộ", "m": {"specDmgMul": 1.14, "energyMul": 1.1}}, "poison_heal": {"id": "poison_heal", "nameEn": "Poison Heal", "nameVi": "ĐỘC DƯỢC TRỊ THƯƠNG", "label": "ĐỘC DƯỢC TRỊ THƯƠNG", "icon": "💚", "cat": "sustain", "desc": "Khi Trúng Độc sẽ hồi +6% HP mỗi nhịp thay vì mất máu!", "m": {"poisonHeal": 0.06}}, "poison_point": {"id": "poison_point", "nameEn": "Poison Point", "nameVi": "GAI ĐỘC", "label": "GAI ĐỘC", "icon": "☠️", "cat": "contact", "desc": "25% cơ hội gây Trúng Độc khi bị đánh cận chiến", "m": {"contactStatus": ["poison", 0.25]}}, "poison_puppeteer": {"id": "poison_puppeteer", "nameEn": "Poison Puppeteer", "nameVi": "RỐI ĐỘC", "label": "RỐI ĐỘC", "icon": "🟣", "cat": "contact", "desc": "22% gây Trúng Độc khi đánh cận chiến & tăng +55% tỉ lệ Chí Mạng lên mục tiêu đang Trúng Độc", "m": {"merciless": true, "atkContactStatus": ["poison", 0.22]}}, "poison_touch": {"id": "poison_touch", "nameEn": "Poison Touch", "nameVi": "CHẠM ĐỘC", "label": "CHẠM ĐỘC", "icon": "☠️", "cat": "contact", "desc": "25% cơ hội gây Trúng Độc khi ra đòn cận chiến", "m": {"atkContactStatus": ["poison", 0.25]}}, "power_construct": {"id": "power_construct", "nameEn": "Power Construct", "nameVi": "TẬP HỢP TẾ BÀO", "label": "TẬP HỢP TẾ BÀO", "icon": "⬢", "cat": "signature", "desc": "Khi HP dưới 50% hợp thể tế bào hồi +24% HP & tăng +15% Công/Thủ!", "m": {"powerConstruct": true}}, "power_spot": {"id": "power_spot", "nameEn": "Power Spot", "nameVi": "ĐIỂM NĂNG LƯỢNG", "label": "ĐIỂM NĂNG LƯỢNG", "icon": "🗿", "cat": "offense", "desc": "Hào quang cổ thạch tăng +15% uy lực mọi đòn đánh", "m": {"dmgMul": 1.15}}, "prankster": {"id": "prankster", "nameEn": "Prankster", "nameVi": "TINH NGHỊCH", "label": "TINH NGHỊCH", "icon": "🃏", "cat": "speed", "desc": "Ra chiêu chiến thuật & hồi chiêu nhanh hơn +20%", "m": {"cdRateMul": 1.2}}, "pressure": {"id": "pressure", "nameEn": "Pressure", "nameVi": "ÁP LỰC", "label": "ÁP LỰC", "icon": "👁️", "cat": "entry", "desc": "Gây áp lực khiến đối thủ tích Nộ chậm đi 20%", "m": {"oppEnergyMul": 0.8}}, "primordial_sea": {"id": "primordial_sea", "nameEn": "Primordial Sea", "nameVi": "ĐẠI DƯƠNG NGUYÊN THỦY", "label": "ĐẠI DƯƠNG NGUYÊN THỦY", "icon": "🌊", "cat": "weather", "desc": "Gọi Mưa Cực Điểm & dập tắt miễn nhiễm hoàn toàn đòn hệ Lửa", "m": {"entryWeather": "rain", "immuneType": "fire", "immuneMsg": "🌊 ĐẠI DƯƠNG DẬP TẮT ĐÒN LỬA!"}}, "prism_armor": {"id": "prism_armor", "nameEn": "Prism Armor", "nameVi": "GIÁP LĂNG KÍNH", "label": "GIÁP LĂNG KÍNH", "icon": "💎", "cat": "defense", "desc": "Giảm 24% sát thương đòn khắc hệ (không bị xuyên phá)", "m": {"superEffMul": 0.76, "unbreakable": true}}, "propeller_tail": {"id": "propeller_tail", "nameEn": "Propeller Tail", "nameVi": "ĐUÔI CHÂN VỊT", "label": "ĐUÔI CHÂN VỊT", "icon": "🌀", "cat": "speed", "desc": "Lao thẳng mục tiêu: +15% Tốc độ & xuyên né tránh", "m": {"speedMul": 1.15, "ignoreEvasion": true}}, "protean": {"id": "protean", "nameEn": "Protean", "nameVi": "BIẾN HỆ", "label": "BIẾN HỆ", "icon": "🦎", "cat": "signature", "desc": "Tự đổi hệ theo chiêu đang dùng → mọi đòn đều hưởng STAB +20%!", "m": {"protean": true}}, "protosynthesis": {"id": "protosynthesis", "nameEn": "Protosynthesis", "nameVi": "QUANG HỢP CỔ ĐẠI", "label": "QUANG HỢP CỔ ĐẠI", "icon": "☀️", "cat": "entry", "desc": "Ra sân cường hóa +18% chỉ số cao nhất (mạnh hơn khi Nắng)", "m": {"entryHighestStat": 1.18, "weatherBonus": "sun"}}, "psychic_surge": {"id": "psychic_surge", "nameEn": "Psychic Surge", "nameVi": "TÂM LINH BÙNG NỔ", "label": "TÂM LINH BÙNG NỔ", "icon": "🔮", "cat": "terrain", "desc": "Ra sân dựng Tâm Linh Trường (Tâm Linh +25%, chống ngắt chiêu ưu tiên)", "m": {"entryWeather": "psychic_terrain"}}, "punk_rock": {"id": "punk_rock", "nameEn": "Punk Rock", "nameVi": "NHẠC ROCK", "label": "NHẠC ROCK", "icon": "🎸", "cat": "offense", "desc": "Tăng +24% sát thương chiêu Âm Thanh & giảm 30% đòn âm thanh nhận vào", "m": {"soundDmgMul": 1.24, "soundTakenMul": 0.7}}, "pure_power": {"id": "pure_power", "nameEn": "Pure Power", "nameVi": "NỘI LỰC THUẦN KHIẾT", "label": "NỘI LỰC THUẦN KHIẾT", "icon": "🧘", "cat": "offense", "desc": "Cường hóa sức mạnh vật lý ×1.38 mọi đòn vật lý", "m": {"physDmgMul": 1.38}}, "purifying_salt": {"id": "purifying_salt", "nameEn": "Purifying Salt", "nameVi": "MUỐI TINH KHIẾT", "label": "MUỐI TINH KHIẾT", "icon": "🧂", "cat": "signature", "desc": "Miễn nhiễm mọi trạng thái xấu & giảm 35% sát thương hệ Ma", "m": {"immuneAllStatus": true, "resistTypes": [["ghost"], 0.65]}}, "quark_drive": {"id": "quark_drive", "nameEn": "Quark Drive", "nameVi": "ĐỘNG CƠ QUARK", "label": "ĐỘNG CƠ QUARK", "icon": "⚡", "cat": "entry", "desc": "Ra sân cường hóa +18% chỉ số cao nhất (mạnh hơn trong Điện Trường)", "m": {"entryHighestStat": 1.18, "weatherBonus": "electric_terrain"}}, "queenly_majesty": {"id": "queenly_majesty", "nameEn": "Queenly Majesty", "nameVi": "UY NGHI NỮ HOÀNG", "label": "UY NGHI NỮ HOÀNG", "icon": "👑", "cat": "immunity", "desc": "Kháng ngắt chiêu ưu tiên & giảm 12% sát thương cận chiến", "m": {"immuneFlinch": true, "contactTakenMul": 0.88}}, "quick_draw": {"id": "quick_draw", "nameEn": "Quick Draw", "nameVi": "RÚT SÚNG NHANH", "label": "RÚT SÚNG NHANH", "icon": "🔫", "cat": "speed", "desc": "Hồi chiêu nhanh hơn +18% & +10% tỉ lệ chí mạng", "m": {"cdRateMul": 1.18, "critBonus": 0.1}}, "quick_feet": {"id": "quick_feet", "nameEn": "Quick Feet", "nameVi": "CHÂN NHANH", "label": "CHÂN NHANH", "icon": "🐾", "cat": "speed", "desc": "Khi bị trạng thái xấu tăng +28% Tốc độ & bỏ qua làm chậm Tê Liệt", "m": {"quickFeet": 1.28}}, "rain_dish": {"id": "rain_dish", "nameEn": "Rain Dish", "nameVi": "HỨNG MƯA", "label": "HỨNG MƯA", "icon": "🌧️", "cat": "sustain", "desc": "Hồi +4% HP mỗi 2.5s trong Mưa Bão", "m": {"rainHeal": 0.04}}, "rattled": {"id": "rattled", "nameEn": "Rattled", "nameVi": "HOẢNG LOẠN BỨT TỐC", "label": "HOẢNG LOẠN BỨT TỐC", "icon": "⚡", "cat": "contact", "desc": "Khi trúng đòn Bọ/Ma/Bóng Tối bứt +25% Tốc độ", "m": {"hitTypeSpeed": [["bug", "ghost", "dark"], 0.25]}}, "power_of_alchemy": {"id": "power_of_alchemy", "nameEn": "Power of Alchemy", "nameVi": "GIẢ KIM THUẬT", "label": "GIẢ KIM THUẬT", "icon": "⚗️", "cat": "offense", "desc": "Kế thừa tinh thần đồng đội: +14% Công vật lý & +10% Tốc độ", "m": {"physDmgMul": 1.14, "speedMul": 1.1}}, "receiver": {"id": "receiver", "nameEn": "Receiver", "nameVi": "TIẾP NHẬN SỨC MẠNH", "label": "TIẾP NHẬN SỨC MẠNH", "icon": "🏈", "cat": "offense", "desc": "Kế thừa tinh thần đồng đội: +14% Công vật lý & +10% Tốc độ", "m": {"physDmgMul": 1.14, "speedMul": 1.1}}, "reckless": {"id": "reckless", "nameEn": "Reckless", "nameVi": "LIỀU LĨNH", "label": "LIỀU LĨNH", "icon": "☄️", "cat": "offense", "desc": "Tăng +24% sát thương cho chiêu phản lực (Recoil)", "m": {"recoilDmgMul": 1.24}}, "refrigerate": {"id": "refrigerate", "nameEn": "Refrigerate", "nameVi": "BĂNG HÓA", "label": "BĂNG HÓA", "icon": "❄️", "cat": "offense", "desc": "Biến chiêu hệ Thường thành hệ Băng & tăng +20% sát thương", "m": {"ateType": "ice", "ateMul": 1.2}}, "regenerator": {"id": "regenerator", "nameEn": "Regenerator", "nameVi": "TÁI TẠO", "label": "TÁI TẠO", "icon": "💚", "cat": "sustain", "desc": "Tự tái tạo hồi +16% HP khi xuống dưới 45% HP (1 lần/lượt)", "m": {"clutchHealPct": 0.16}}, "ripen": {"id": "ripen", "nameEn": "Ripen", "nameVi": "CHÍN MỌNG", "label": "CHÍN MỌNG", "icon": "🍏", "cat": "sustain", "desc": "Quả mọng nhân đôi công hiệu: hồi +20% HP khi dưới 45% HP", "m": {"clutchHealPct": 0.2}}, "rivalry": {"id": "rivalry", "nameEn": "Rivalry", "nameVi": "CẠNH TRANH", "label": "CẠNH TRANH", "icon": "🔥", "cat": "offense", "desc": "Tinh thần đối kháng: tăng +12% sát thương giao tranh", "m": {"dmgMul": 1.12}}, "rks_system": {"id": "rks_system", "nameEn": "RKS System", "nameVi": "HỆ THỐNG RKS", "label": "HỆ THỐNG RKS", "icon": "🧬", "cat": "signature", "desc": "Đổi hệ theo chiêu thức → mọi đòn đều hưởng STAB +20%", "m": {"protean": true}}, "rock_head": {"id": "rock_head", "nameEn": "Rock Head", "nameVi": "ĐẦU ĐÁ", "label": "ĐẦU ĐÁ", "icon": "🪨", "cat": "defense", "desc": "Miễn nhiễm hoàn toàn sát thương phản lực (Recoil) của bản thân", "m": {"noRecoil": true}}, "rocky_payload": {"id": "rocky_payload", "nameEn": "Rocky Payload", "nameVi": "TẢI TRỌNG ĐÁ", "label": "TẢI TRỌNG ĐÁ", "icon": "🪨", "cat": "offense", "desc": "Tăng mạnh +25% sát thương mọi chiêu hệ Đá", "m": {"typeBoost": ["rock", 1.25]}}, "rough_skin": {"id": "rough_skin", "nameEn": "Rough Skin", "nameVi": "DA NHÁM", "label": "DA NHÁM", "icon": "🦈", "cat": "contact", "desc": "Phản lại 10% HP tối đa lên kẻ đánh cận chiến", "m": {"contactThorns": 0.1}}, "run_away": {"id": "run_away", "nameEn": "Run Away", "nameVi": "THOÁT THÂN NHANH", "label": "THOÁT THÂN NHANH", "icon": "🏃", "cat": "speed", "desc": "Nhanh nhẹn: +14% tốc độ di chuyển & +10% né tránh", "m": {"speedMul": 1.14, "evasionBonus": 0.1}}, "sand_force": {"id": "sand_force", "nameEn": "Sand Force", "nameVi": "SỨC MẠNH BÃO CÁT", "label": "SỨC MẠNH BÃO CÁT", "icon": "🏜️", "cat": "offense", "desc": "Trong Bão Cát tăng +24% sát thương Đá / Đất / Thép", "m": {"sandForce": 1.24}}, "sand_rush": {"id": "sand_rush", "nameEn": "Sand Rush", "nameVi": "LƯỚT CÁT", "label": "LƯỚT CÁT", "icon": "🌪️", "cat": "speed", "desc": "Tăng mạnh +34% Tốc độ chiến đấu trong Bão Cát", "m": {"weatherSpeed": ["sandstorm", 1.34]}}, "sand_spit": {"id": "sand_spit", "nameEn": "Sand Spit", "nameVi": "PHUN CÁT", "label": "PHUN CÁT", "icon": "🏜️", "cat": "weather", "desc": "Khi trúng đòn tự kích hoạt Bão Cát", "m": {"hitWeather": "sandstorm"}}, "sand_stream": {"id": "sand_stream", "nameEn": "Sand Stream", "nameVi": "BÃO CÁT", "label": "BÃO CÁT", "icon": "🌪️", "cat": "weather", "desc": "Ra sân gọi Bão Cát (Đá/Đất/Thép +20% Thủ)", "m": {"entryWeather": "sandstorm"}}, "sand_veil": {"id": "sand_veil", "nameEn": "Sand Veil", "nameVi": "MÀN CÁT", "label": "MÀN CÁT", "icon": "🏜️", "cat": "defense", "desc": "Tăng +6% né đòn thường và đạt +22% né đòn trong Bão Cát", "m": {"weatherEvasion": ["sandstorm", 0.16], "evasionBonus": 0.06}}, "sap_sipper": {"id": "sap_sipper", "nameEn": "Sap Sipper", "nameVi": "HÚT NHỰA CÂY", "label": "HÚT NHỰA CÂY", "icon": "🌿", "cat": "immunity", "desc": "Miễn nhiễm đòn Cỏ & tăng +22% Công vật lý", "m": {"absorbType": "grass", "absorbEffect": "boost_atk"}}, "schooling": {"id": "schooling", "nameEn": "Schooling", "nameVi": "HỢP ĐÀN", "label": "HỢP ĐÀN", "icon": "🐟", "cat": "signature", "desc": "HP trên 30% duy trì đại quân tăng +22% Công & Thủ!", "m": {"schooling": true}}, "scrappy": {"id": "scrappy", "nameEn": "Scrappy", "nameVi": "GAN LỲ", "label": "GAN LỲ", "icon": "🥊", "cat": "offense", "desc": "Đòn Thường & Giác Đấu đánh trúng cả hệ Ma (×1.0) & kháng Uy Áp", "m": {"scrappy": true, "immuneStatDrop": true}}, "screen_cleaner": {"id": "screen_cleaner", "nameEn": "Screen Cleaner", "nameVi": "PHÁ KHIÊN TƯỜNG", "label": "PHÁ KHIÊN TƯỜNG", "icon": "🧹", "cat": "entry", "desc": "Ra sân lập tức phá hủy Tường Vật Lý / Tường Phép / Cực Quang đối thủ", "m": {"entryBreakScreens": true}}, "seed_sower": {"id": "seed_sower", "nameEn": "Seed Sower", "nameVi": "GIEO HẠT", "label": "GIEO HẠT", "icon": "🌱", "cat": "terrain", "desc": "Khi trúng đòn tự trải Thảo Trường hồi phục", "m": {"hitWeather": "grassy_terrain"}}, "serene_grace": {"id": "serene_grace", "nameEn": "Serene Grace", "nameVi": "ÂN SỦNG THANH BÌNH", "label": "ÂN SỦNG THANH BÌNH", "icon": "🌟", "cat": "status", "desc": "Nhân đôi (×1.8) tỉ lệ gây trạng thái xấu & Choáng của mọi chiêu", "m": {"sereneGrace": 1.8}}, "shadow_shield": {"id": "shadow_shield", "nameEn": "Shadow Shield", "nameVi": "KHIÊN BÓNG ĐÊM", "label": "KHIÊN BÓNG ĐÊM", "icon": "🌙", "cat": "defense", "desc": "Giảm 38% sát thương khi đầy máu (không bị xuyên phá)", "m": {"multiscale": 0.62, "unbreakable": true}}, "shadow_tag": {"id": "shadow_tag", "nameEn": "Shadow Tag", "nameVi": "GIAM CẦM BÓNG TỐI", "label": "GIAM CẦM BÓNG TỐI", "icon": "🌑", "cat": "signature", "desc": "Khóa chân đối thủ (-16% Tốc độ đối thủ & +12% Công Phép)", "m": {"entryOppSlow": 0.84, "specDmgMul": 1.12}}, "sharpness": {"id": "sharpness", "nameEn": "Sharpness", "nameVi": "KIẾM SẮC BÉN", "label": "KIẾM SẮC BÉN", "icon": "⚔️", "cat": "offense", "desc": "Tăng +28% sát thương cho tất cả chiêu Chém/Kiếm (Slash/Cut/Blade)", "m": {"slashDmgMul": 1.28}}, "shed_skin": {"id": "shed_skin", "nameEn": "Shed Skin", "nameVi": "LỘT XÁC", "label": "LỘT XÁC", "icon": "🐍", "cat": "status", "desc": "Tự lột xác giải trừ trạng thái xấu sau mỗi 3.5 giây", "m": {"autoCleanseSec": 3.5}}, "sheer_force": {"id": "sheer_force", "nameEn": "Sheer Force", "nameVi": "SỨC MẠNH TUYỆT ĐỐI", "label": "SỨC MẠNH TUYỆT ĐỐI", "icon": "💥", "cat": "offense", "desc": "Tăng +22% sát thương trực diện mọi đòn tấn công", "m": {"dmgMul": 1.22, "skipSecondaryStatus": true}}, "shell_armor": {"id": "shell_armor", "nameEn": "Shell Armor", "nameVi": "VỎ GIÁP CỨNG", "label": "VỎ GIÁP CỨNG", "icon": "🐚", "cat": "defense", "desc": "Miễn nhiễm hoàn toàn đòn Chí Mạng & giảm 8% sát thương nhận vào", "m": {"immuneCrit": true, "defDmgMul": 0.92}}, "shield_dust": {"id": "shield_dust", "nameEn": "Shield Dust", "nameVi": "BỤI LÁ CHẮN", "label": "BỤI LÁ CHẮN", "icon": "✨", "cat": "status", "desc": "Chặn hoàn toàn hiệu ứng trạng thái phụ từ đòn đánh đối thủ", "m": {"shieldDust": true}}, "shields_down": {"id": "shields_down", "nameEn": "Shields Down", "nameVi": "PHÁ VỎ THIÊN THẠCH", "label": "PHÁ VỎ THIÊN THẠCH", "icon": "☄️", "cat": "signature", "desc": "HP trên 50% giảm 20% sát thương & kháng trạng thái; dưới 50% bùng nổ +28% Công & Tốc!", "m": {"shieldsDown": true}}, "simple": {"id": "simple", "nameEn": "Simple", "nameVi": "ĐƠN GIẢN", "label": "ĐƠN GIẢN", "icon": "😊", "cat": "defense", "desc": "Tăng +35% hiệu lực mọi buff tự kích hoạt (nhưng debuff giảm chỉ số cũng nặng thêm +20%)", "m": {"simple": true}}, "skill_link": {"id": "skill_link", "nameEn": "Skill Link", "nameVi": "LIÊN HOÀN KÍCH", "label": "LIÊN HOÀN KÍCH", "icon": "🎯", "cat": "offense", "desc": "Tăng +20% sát thương cho các đòn liên hoàn & đa kích", "m": {"multiHitMul": 1.2, "dmgMul": 1.06}}, "slow_start": {"id": "slow_start", "nameEn": "Slow Start", "nameVi": "KHỞI ĐỘNG CHẬM", "label": "KHỞI ĐỘNG CHẬM", "icon": "🗿", "cat": "signature", "desc": "7 giây đầu giảm nhẹ tốc độ/công, sau đó THỨC TỈNH +18% sức mạnh Khổng Lồ!", "m": {"slowStart": true}}, "slush_rush": {"id": "slush_rush", "nameEn": "Slush Rush", "nameVi": "LƯỚT TUYẾT", "label": "LƯỚT TUYẾT", "icon": "❄️", "cat": "speed", "desc": "Tăng mạnh +34% Tốc độ chiến đấu trong Bão Tuyết", "m": {"weatherSpeed": ["snow", 1.34]}}, "sniper": {"id": "sniper", "nameEn": "Sniper", "nameVi": "XẠ THỦ", "label": "XẠ THỦ", "icon": "🎯", "cat": "offense", "desc": "Đòn Chí Mạng gây sát thương cực đại (×1.80 thay vì ×1.45)", "m": {"critDmgMul": 1.8, "critBonus": 0.06}}, "snow_cloak": {"id": "snow_cloak", "nameEn": "Snow Cloak", "nameVi": "ÁO CHOÀNG TUYẾT", "label": "ÁO CHOÀNG TUYẾT", "icon": "❄️", "cat": "defense", "desc": "Tăng +6% né đòn thường và đạt +22% né đòn trong Bão Tuyết", "m": {"weatherEvasion": ["snow", 0.16], "evasionBonus": 0.06}}, "snow_warning": {"id": "snow_warning", "nameEn": "Snow Warning", "nameVi": "CẢNH BÁO TUYẾT", "label": "CẢNH BÁO TUYẾT", "icon": "❄️", "cat": "weather", "desc": "Ra sân gọi Bão Tuyết (Băng +25% Thủ)", "m": {"entryWeather": "snow"}}, "solar_power": {"id": "solar_power", "nameEn": "Solar Power", "nameVi": "NĂNG LƯỢNG MẶT TRỜI", "label": "NĂNG LƯỢNG MẶT TRỜI", "icon": "☀️", "cat": "offense", "desc": "Dưới Nắng Gắt tăng +26% Công Phép (mất nhẹ 2.5% HP định kỳ)", "m": {"weatherAtkMul": ["sun", "spec", 1.26], "sunDrain": 0.025}}, "solid_rock": {"id": "solid_rock", "nameEn": "Solid Rock", "nameVi": "ĐÁ CỨNG", "label": "ĐÁ CỨNG", "icon": "🪨", "cat": "defense", "desc": "Giảm 24% sát thương từ các đòn khắc hệ (×2)", "m": {"superEffMul": 0.76}}, "soul_heart": {"id": "soul_heart", "nameEn": "Soul-Heart", "nameVi": "TÂM HỒN CƠ KHÍ", "label": "TÂM HỒN CƠ KHÍ", "icon": "💖", "cat": "ko", "desc": "Tăng +6% Công Phép cơ bản; hạ gục đối thủ lập tức bùng nổ +24% Công Phép!", "m": {"koBoost": ["spa", 1.24], "specDmgMul": 1.06}}, "soundproof": {"id": "soundproof", "nameEn": "Soundproof", "nameVi": "CÁCH ÂM", "label": "CÁCH ÂM", "icon": "🔇", "cat": "immunity", "desc": "Giảm 70% sát thương từ các chiêu sóng âm", "m": {"soundTakenMul": 0.3}}, "speed_boost": {"id": "speed_boost", "nameEn": "Speed Boost", "nameVi": "TĂNG TỐC", "label": "TĂNG TỐC", "icon": "💨", "cat": "speed", "desc": "Tự cộng dồn +22% Tốc độ chiến đấu mỗi 5.5s (tối đa ×3)", "m": {"speedBoost": true}}, "spicy_spray": {"id": "spicy_spray", "nameEn": "Spicy Spray", "nameVi": "PHUN HƠI CAY", "label": "PHUN HƠI CAY", "icon": "🌶️", "cat": "offense", "desc": "Tăng +18% sát thương Lửa & dễ gây Bỏng", "m": {"typeBoost": ["fire", 1.18], "sereneGrace": 1.4}}, "stakeout": {"id": "stakeout", "nameEn": "Stakeout", "nameVi": "PHỤC KÍCH", "label": "PHỤC KÍCH", "icon": "🕵️", "cat": "offense", "desc": "Tăng +22% sát thương lên mục tiêu vừa vào sân hoặc đang lùi", "m": {"stakeoutMul": 1.22}}, "stall": {"id": "stall", "nameEn": "Stall", "nameVi": "CHẬM RÃI", "label": "CHẬM RÃI", "icon": "💎", "cat": "speed", "desc": "Đánh chậm hơn nhưng vững chắc: giảm 14% sát thương nhận vào & +12% sát thương", "m": {"cdRateMul": 0.88, "defDmgMul": 0.86, "dmgMul": 1.12}}, "stalwart": {"id": "stalwart", "nameEn": "Stalwart", "nameVi": "HIÊN NGANG", "label": "HIÊN NGANG", "icon": "🏛️", "cat": "offense", "desc": "Đòn đánh kiên định xuyên qua phòng hộ nhẹ (+14% sát thương)", "m": {"dmgMul": 1.14, "ignoreEvasion": true}}, "stamina": {"id": "stamina", "nameEn": "Stamina", "nameVi": "BỀN BỈ", "label": "BỀN BỈ", "icon": "🐎", "cat": "contact", "desc": "Mỗi lần trúng đòn tự tăng +12% Thủ (tối đa +60%)", "m": {"stamina": 0.12}}, "stance_change": {"id": "stance_change", "nameEn": "Stance Change", "nameVi": "ĐỔI THẾ KIẾM KHIÊN", "label": "ĐỔI THẾ KIẾM KHIÊN", "icon": "⚔️", "cat": "signature", "desc": "Khi tấn công +22% Công/Phép (Thế Kiếm); khi thủ/di chuyển giảm 24% sát thương (Thế Khiên)!", "m": {"stanceChange": true}}, "static": {"id": "static", "nameEn": "Static", "nameVi": "TĨNH ĐIỆN", "label": "TĨNH ĐIỆN", "icon": "⚡", "cat": "contact", "desc": "25% cơ hội gây Tê Liệt khi bị đánh cận chiến", "m": {"contactStatus": ["paralyze", 0.25]}}, "steadfast": {"id": "steadfast", "nameEn": "Steadfast", "nameVi": "KIÊN ĐỊNH", "label": "KIÊN ĐỊNH", "icon": "⚡", "cat": "status", "desc": "Kháng Choáng & tăng +24% Tốc độ nếu bị áp chế", "m": {"immuneFlinch": true, "steadfast": true}}, "steam_engine": {"id": "steam_engine", "nameEn": "Steam Engine", "nameVi": "ĐỘNG CƠ HƠI NƯỚC", "label": "ĐỘNG CƠ HƠI NƯỚC", "icon": "🚂", "cat": "contact", "desc": "Khi trúng đòn Lửa/Nước lập tức bứt +38% Tốc độ!", "m": {"hitTypeSpeed": [["fire", "water"], 0.38]}}, "steelworker": {"id": "steelworker", "nameEn": "Steelworker", "nameVi": "THỢ RÈN THÉP", "label": "THỢ RÈN THÉP", "icon": "⚙️", "cat": "offense", "desc": "Tăng mạnh +25% sát thương mọi chiêu hệ Thép", "m": {"typeBoost": ["steel", 1.25]}}, "steely_spirit": {"id": "steely_spirit", "nameEn": "Steely Spirit", "nameVi": "TINH THẦN THÉP", "label": "TINH THẦN THÉP", "icon": "⚙️", "cat": "offense", "desc": "Tăng mạnh +25% sát thương mọi chiêu hệ Thép", "m": {"typeBoost": ["steel", 1.25]}}, "stench": {"id": "stench", "nameEn": "Stench", "nameVi": "MÙI HÔI", "label": "MÙI HÔI", "icon": "🦨", "cat": "contact", "desc": "Đòn đánh có thêm 15% cơ hội làm Choáng (ngắt chiêu đối thủ)", "m": {"flinchBonus": 0.15}}, "sticky_hold": {"id": "sticky_hold", "nameEn": "Sticky Hold", "nameVi": "BÁM DÍNH", "label": "BÁM DÍNH", "icon": "🟢", "cat": "defense", "desc": "Chống bị tước buff/Nộ (Knock Off) & giảm 8% sát thương nhận vào", "m": {"immuneKnockOff": true, "defDmgMul": 0.92}}, "storm_drain": {"id": "storm_drain", "nameEn": "Storm Drain", "nameVi": "HÚT BÃO NƯỚC", "label": "HÚT BÃO NƯỚC", "icon": "🌊", "cat": "immunity", "desc": "Miễn nhiễm đòn Nước & tăng +22% Công Phép", "m": {"absorbType": "water", "absorbEffect": "boost_spa"}}, "strong_jaw": {"id": "strong_jaw", "nameEn": "Strong Jaw", "nameVi": "HÀM RĂNG THÉP", "label": "HÀM RĂNG THÉP", "icon": "🦷", "cat": "offense", "desc": "Tăng +28% sát thương cho tất cả chiêu Cắn/Nanh (Bite/Fang)", "m": {"biteDmgMul": 1.28}}, "sturdy": {"id": "sturdy", "nameEn": "Sturdy", "nameVi": "KIÊN CỐ", "label": "KIÊN CỐ", "icon": "🪨", "cat": "defense", "desc": "Trụ lại 1 HP trước đòn kết liễu đầu tiên", "m": {"sturdy": true}}, "suction_cups": {"id": "suction_cups", "nameEn": "Suction Cups", "nameVi": "GIÁC HÚT", "label": "GIÁC HÚT", "icon": "🐙", "cat": "defense", "desc": "Bám chặt mặt sân: miễn nhiễm đẩy lùi mạnh & +10% Thủ", "m": {"knockbackMul": 0.25, "defDmgMul": 0.9}}, "super_luck": {"id": "super_luck", "nameEn": "Super Luck", "nameVi": "SIÊU MAY MẮN", "label": "SIÊU MAY MẮN", "icon": "🍀", "cat": "offense", "desc": "Tăng mạnh tỉ lệ Chí Mạng (+20%)", "m": {"critBonus": 0.2}}, "supersweet_syrup": {"id": "supersweet_syrup", "nameEn": "Supersweet Syrup", "nameVi": "MẬT NGỌT DÍNH", "label": "MẬT NGỌT DÍNH", "icon": "🍯", "cat": "entry", "desc": "Ra sân làm đối thủ chậm 12% tốc độ trong 8s", "m": {"entryOppSlow": 0.88}}, "supreme_overlord": {"id": "supreme_overlord", "nameEn": "Supreme Overlord", "nameVi": "CHÍ TÔN BÁ CHỦ", "label": "CHÍ TÔN BÁ CHỦ", "icon": "👑", "cat": "entry", "desc": "Ra sân nhận sẵn +12% sát thương và tăng thêm +12% mỗi đồng đội ngã xuống (tối đa +45%)", "m": {"supremeOverlord": 0.12}}, "surge_surfer": {"id": "surge_surfer", "nameEn": "Surge Surfer", "nameVi": "LƯỚT SÓNG ĐIỆN", "label": "LƯỚT SÓNG ĐIỆN", "icon": "⚡", "cat": "speed", "desc": "Tăng mạnh +36% Tốc độ chiến đấu trong Điện Trường", "m": {"weatherSpeed": ["electric_terrain", 1.36]}}, "swarm": {"id": "swarm", "nameEn": "Swarm", "nameVi": "BẦY CÔN TRÙNG", "label": "BẦY CÔN TRÙNG", "icon": "🐝", "cat": "clutch", "desc": "Khi HP dưới 35%, tăng mạnh +32% sát thương hệ Côn Trùng", "m": {"pinchType": "bug", "pinchMul": 1.32}}, "sweet_veil": {"id": "sweet_veil", "nameEn": "Sweet Veil", "nameVi": "MÀN NGỌT NGÀO", "label": "MÀN NGỌT NGÀO", "icon": "🍰", "cat": "status", "desc": "Miễn nhiễm hoàn toàn trạng thái Ngủ", "m": {"immuneStatus": ["sleep"]}}, "swift_swim": {"id": "swift_swim", "nameEn": "Swift Swim", "nameVi": "BƠI NHANH", "label": "BƠI NHANH", "icon": "🌊", "cat": "speed", "desc": "Tăng mạnh +34% Tốc độ chiến đấu trong Mưa Bão", "m": {"weatherSpeed": ["rain", 1.34]}}, "sword_of_ruin": {"id": "sword_of_ruin", "nameEn": "Sword of Ruin", "nameVi": "KIẾM DIỆT VONG", "label": "KIẾM DIỆT VONG", "icon": "🗡️", "cat": "signature", "desc": "Hào quang Kiếm Diệt Vong cường hóa +22% sát thương Vật lý xuyên suốt trận", "m": {"ruinAura": "def", "physDmgMul": 1.22}}, "symbiosis": {"id": "symbiosis", "nameEn": "Symbiosis", "nameVi": "CỘNG SINH", "label": "CỘNG SINH", "icon": "🌼", "cat": "sustain", "desc": "Tự hồi nhẹ +2% HP mỗi 4s & +8% Công Phép", "m": {"regenTick": [4.0, 0.02], "specDmgMul": 1.08}}, "synchronize": {"id": "synchronize", "nameEn": "Synchronize", "nameVi": "ĐỒNG BỘ", "label": "ĐỒNG BỘ", "icon": "🔗", "cat": "status", "desc": "Khi dính Bỏng / Độc / Tê lập tức truyền ngược sang đối thủ!", "m": {"synchronize": true}}, "tablets_of_ruin": {"id": "tablets_of_ruin", "nameEn": "Tablets of Ruin", "nameVi": "BIA ĐÁ DIỆT VONG", "label": "BIA ĐÁ DIỆT VONG", "icon": "🪨", "cat": "signature", "desc": "Hào quang Bia Đá giảm 22% sát thương Vật lý nhận vào suốt trận", "m": {"ruinAura": "atk", "physTakenMul": 0.78}}, "tangled_feet": {"id": "tangled_feet", "nameEn": "Tangled Feet", "nameVi": "BƯỚC CHÂN LOẠNG CHOẠNG", "label": "BƯỚC CHÂN LOẠNG CHOẠNG", "icon": "🌀", "cat": "defense", "desc": "Tăng +14% né đòn khi di chuyển/rối loạn", "m": {"evasionBonus": 0.14}}, "tangling_hair": {"id": "tangling_hair", "nameEn": "Tangling Hair", "nameVi": "TÓC RỐI", "label": "TÓC RỐI", "icon": "💇", "cat": "contact", "desc": "Tóc rối làm chậm 20% tốc độ kẻ đánh cận chiến", "m": {"contactSlow": 0.8}}, "technician": {"id": "technician", "nameEn": "Technician", "nameVi": "KỸ THUẬT VIÊN", "label": "KỸ THUẬT VIÊN", "icon": "🔧", "cat": "offense", "desc": "Tăng +30% uy lực cho các chiêu sức mạnh ≤ 65", "m": {"technician": 1.3}}, "telepathy": {"id": "telepathy", "nameEn": "Telepathy", "nameVi": "THẦN GIAO CÁCH CẢM", "label": "THẦN GIAO CÁCH CẢM", "icon": "🧠", "cat": "defense", "desc": "Cảm nhận đòn đánh từ xa, tăng +10% né đòn & -8% sát thương", "m": {"evasionBonus": 0.1, "defDmgMul": 0.92}}, "tera_shift": {"id": "tera_shift", "nameEn": "Tera Shift", "nameVi": "BIẾN CHUYỂN TERA", "label": "BIẾN CHUYỂN TERA", "icon": "💎", "cat": "signature", "desc": "Năng lượng Tera giảm 25% sát thương đòn đầu & +15% Công Phép", "m": {"multiscale": 0.75, "specDmgMul": 1.15}}, "teravolt": {"id": "teravolt", "nameEn": "Teravolt", "nameVi": "ĐIỆN ÁP HỦY DIỆT", "label": "ĐIỆN ÁP HỦY DIỆT", "icon": "⚡", "cat": "offense", "desc": "Đòn tấn công xuyên qua đặc tính phòng ngự của đối thủ (+8% Công)", "m": {"moldBreaker": true, "dmgMul": 1.08}}, "thermal_exchange": {"id": "thermal_exchange", "nameEn": "Thermal Exchange", "nameVi": "TRAO ĐỔI NHIỆT", "label": "TRAO ĐỔI NHIỆT", "icon": "❄️", "cat": "contact", "desc": "Miễn nhiễm Bỏng & tăng +25% Công khi trúng đòn hệ Lửa", "m": {"immuneStatus": ["burn"], "hitTypeBoost": ["fire", "atk", 1.25]}}, "thick_fat": {"id": "thick_fat", "nameEn": "Thick Fat", "nameVi": "MỠ DÀY", "label": "MỠ DÀY", "icon": "🛡️", "cat": "defense", "desc": "Giảm 38% sát thương từ các đòn hệ Lửa & Băng", "m": {"resistTypes": [["fire", "ice"], 0.62]}}, "tinted_lens": {"id": "tinted_lens", "nameEn": "Tinted Lens", "nameVi": "KÍNH LỌC MÀU", "label": "KÍNH LỌC MÀU", "icon": "🕶️", "cat": "offense", "desc": "Đòn kém hiệu quả vẫn gây ×1.55 sát thương (giảm khắc chế)", "m": {"tintedLens": 1.55}}, "torrent": {"id": "torrent", "nameEn": "Torrent", "nameVi": "CUỒNG LƯU", "label": "CUỒNG LƯU", "icon": "🌊", "cat": "clutch", "desc": "Khi HP dưới 35%, tăng mạnh +32% sát thương hệ Nước", "m": {"pinchType": "water", "pinchMul": 1.32}}, "tough_claws": {"id": "tough_claws", "nameEn": "Tough Claws", "nameVi": "VUỐT CỨNG", "label": "VUỐT CỨNG", "icon": "🐾", "cat": "offense", "desc": "Tăng +24% sát thương cho mọi đòn đánh tiếp xúc cận chiến", "m": {"contactDmgMul": 1.24}}, "toxic_boost": {"id": "toxic_boost", "nameEn": "Toxic Boost", "nameVi": "ĐỘC TỐ BỘC PHÁT", "label": "ĐỘC TỐ BỘC PHÁT", "icon": "☠️", "cat": "offense", "desc": "Khi Trúng Độc tăng mạnh +30% Công vật lý", "m": {"statusBoost": ["poison", "phys", 1.3]}}, "toxic_chain": {"id": "toxic_chain", "nameEn": "Toxic Chain", "nameVi": "XIỀNG ĐỘC", "label": "XIỀNG ĐỘC", "icon": "⛓️", "cat": "contact", "desc": "28% cơ hội gây Trúng Độc Nặng trên mọi đòn đánh trúng", "m": {"atkContactStatus": ["poison", 0.28]}}, "toxic_debris": {"id": "toxic_debris", "nameEn": "Toxic Debris", "nameVi": "MẢNH VỠ ĐỘC", "label": "MẢNH VỠ ĐỘC", "icon": "☠️", "cat": "contact", "desc": "Khi trúng đòn vật lý tự rải Gai Độc về sân đối thủ!", "m": {"hitHazard": "toxic_spikes"}}, "trace": {"id": "trace", "nameEn": "Trace", "nameVi": "SAO CHÉP", "label": "SAO CHÉP", "icon": "🔍", "cat": "entry", "desc": "Ra sân sao chép đặc tính của đối thủ", "m": {"entryTrace": true}}, "transistor": {"id": "transistor", "nameEn": "Transistor", "nameVi": "BÓNG BÁN DẪN", "label": "BÓNG BÁN DẪN", "icon": "⚡", "cat": "offense", "desc": "Tăng mạnh +28% sát thương mọi chiêu hệ Điện", "m": {"typeBoost": ["electric", 1.28]}}, "triage": {"id": "triage", "nameEn": "Triage", "nameVi": "ƯU TIÊN TRỊ THƯƠNG", "label": "ƯU TIÊN TRỊ THƯƠNG", "icon": "💚", "cat": "speed", "desc": "Hồi chiêu nhanh hơn +16% & tăng +30% hiệu quả chiêu hút máu/hồi HP", "m": {"cdRateMul": 1.16, "drainMul": 1.3}}, "truant": {"id": "truant", "nameEn": "Truant", "nameVi": "LƯỜI BIẾNG", "label": "LƯỜI BIẾNG", "icon": "🦥", "cat": "signature", "desc": "Ra đòn chậm hơn 22% nhưng mỗi cú đánh cực nặng (+24% uy lực)!", "m": {"cdRateMul": 0.78, "dmgMul": 1.24}}, "turboblaze": {"id": "turboblaze", "nameEn": "Turboblaze", "nameVi": "HỎA DIỆM BÙNG CHÁY", "label": "HỎA DIỆM BÙNG CHÁY", "icon": "🔥", "cat": "offense", "desc": "Đòn tấn công xuyên qua đặc tính phòng ngự của đối thủ (+8% Công)", "m": {"moldBreaker": true, "dmgMul": 1.08}}, "unaware": {"id": "unaware", "nameEn": "Unaware", "nameVi": "VÔ TƯ", "label": "VÔ TƯ", "icon": "😌", "cat": "defense", "desc": "Bỏ qua hoàn toàn các buff tăng Công/Phép của đối thủ", "m": {"unaware": true}}, "unburden": {"id": "unburden", "nameEn": "Unburden", "nameVi": "NHẸ GÁNH", "label": "NHẸ GÁNH", "icon": "💨", "cat": "speed", "desc": "Khi HP dưới 65% bứt phá +26% Tốc độ chiến đấu", "m": {"unburden": 1.26}}, "unnerve": {"id": "unnerve", "nameEn": "Unnerve", "nameVi": "BẤT AN", "label": "BẤT AN", "icon": "😰", "cat": "entry", "desc": "Khiến đối thủ căng thẳng, tích Nộ chậm 15% và giảm hồi máu", "m": {"oppEnergyMul": 0.85, "oppHealMul": 0.75}}, "unseen_fist": {"id": "unseen_fist", "nameEn": "Unseen Fist", "nameVi": "VÔ HÌNH QUYỀN", "label": "VÔ HÌNH QUYỀN", "icon": "👊", "cat": "signature", "desc": "Đòn cận chiến xuyên phá khiên Phòng Thủ của đối thủ", "m": {"ignoreGuard": true}}, "vessel_of_ruin": {"id": "vessel_of_ruin", "nameEn": "Vessel of Ruin", "nameVi": "ĐỈNH ĐỒNG DIỆT VONG", "label": "ĐỈNH ĐỒNG DIỆT VONG", "icon": "🏺", "cat": "signature", "desc": "Hào quang Đỉnh Đồng giảm 22% sát thương Phép nhận vào suốt trận", "m": {"ruinAura": "spa", "specTakenMul": 0.78}}, "victory_star": {"id": "victory_star", "nameEn": "Victory Star", "nameVi": "SAO CHIẾN THẮNG", "label": "SAO CHIẾN THẮNG", "icon": "⭐", "cat": "offense", "desc": "Hào quang chiến thắng: xuyên né tránh & +12% sát thương", "m": {"ignoreEvasion": true, "dmgMul": 1.12}}, "vital_spirit": {"id": "vital_spirit", "nameEn": "Vital Spirit", "nameVi": "TINH THẦN MÃNH LIỆT", "label": "TINH THẦN MÃNH LIỆT", "icon": "🔥", "cat": "status", "desc": "Miễn nhiễm hoàn toàn trạng thái Ngủ & tích Nộ +8%", "m": {"immuneStatus": ["sleep"], "energyMul": 1.08}}, "volt_absorb": {"id": "volt_absorb", "nameEn": "Volt Absorb", "nameVi": "HẤP THỤ ĐIỆN", "label": "HẤP THỤ ĐIỆN", "icon": "⚡", "cat": "immunity", "desc": "Hấp thụ đòn Điện để hồi +18% HP", "m": {"absorbType": "electric", "absorbEffect": "heal"}}, "wandering_spirit": {"id": "wandering_spirit", "nameEn": "Wandering Spirit", "nameVi": "LINH HỒN LANG THANG", "label": "LINH HỒN LANG THANG", "icon": "👻", "cat": "contact", "desc": "Gây nhiễu loạn nhịp chiêu kẻ đánh cận chiến", "m": {"cursedBody": 0.35}}, "water_absorb": {"id": "water_absorb", "nameEn": "Water Absorb", "nameVi": "HẤP THỤ NƯỚC", "label": "HẤP THỤ NƯỚC", "icon": "💧", "cat": "immunity", "desc": "Hấp thụ đòn Nước để hồi +18% HP", "m": {"absorbType": "water", "absorbEffect": "heal"}}, "water_bubble": {"id": "water_bubble", "nameEn": "Water Bubble", "nameVi": "BONG BÓNG NƯỚC", "label": "BONG BÓNG NƯỚC", "icon": "🫧", "cat": "signature", "desc": "Nước +35% sát thương, giảm 40% đòn Lửa & miễn nhiễm Bỏng", "m": {"typeBoost": ["water", 1.35], "resistTypes": [["fire"], 0.6], "immuneStatus": ["burn"]}}, "water_compaction": {"id": "water_compaction", "nameEn": "Water Compaction", "nameVi": "NÉN CÁT NƯỚC", "label": "NÉN CÁT NƯỚC", "icon": "🏰", "cat": "contact", "desc": "Khi trúng đòn hệ Nước tự tăng +28% Thủ vật lý", "m": {"hitTypeBoost": ["water", "def", 1.28]}}, "water_veil": {"id": "water_veil", "nameEn": "Water Veil", "nameVi": "MÀN NƯỚC", "label": "MÀN NƯỚC", "icon": "💧", "cat": "status", "desc": "Miễn nhiễm hoàn toàn trạng thái Bỏng", "m": {"immuneStatus": ["burn"]}}, "weak_armor": {"id": "weak_armor", "nameEn": "Weak Armor", "nameVi": "GIÁP YẾU BỨT TỐC", "label": "GIÁP YẾU BỨT TỐC", "icon": "💨", "cat": "contact", "desc": "Khi trúng đòn vật lý: giảm nhẹ Thủ nhưng bứt +28% Tốc độ!", "m": {"weakArmor": true}}, "well_baked_body": {"id": "well_baked_body", "nameEn": "Well-Baked Body", "nameVi": "NƯỚNG GIÒN", "label": "NƯỚNG GIÒN", "icon": "🥐", "cat": "immunity", "desc": "Miễn nhiễm đòn Lửa & tăng +25% Thủ vật lý", "m": {"absorbType": "fire", "absorbEffect": "boost_def"}}, "white_smoke": {"id": "white_smoke", "nameEn": "White Smoke", "nameVi": "KHÓI TRẮNG", "label": "KHÓI TRẮNG", "icon": "🌫️", "cat": "defense", "desc": "Miễn nhiễm mọi hiệu ứng giảm chỉ số", "m": {"immuneStatDrop": true}}, "wimp_out": {"id": "wimp_out", "nameEn": "Wimp Out", "nameVi": "CHẠY TRỐN", "label": "CHẠY TRỐN", "icon": "💨", "cat": "contact", "desc": "Khi HP dưới 50% tự bứt +30% tốc độ né tránh trong 6s", "m": {"lowHpSpeed": 0.3}}, "wind_power": {"id": "wind_power", "nameEn": "Wind Power", "nameVi": "PHONG ĐIỆN", "label": "PHONG ĐIỆN", "icon": "🌬️", "cat": "contact", "desc": "Khi trúng đòn Gió hoặc đòn mạnh, đòn kế tiếp tăng +28% sát thương!", "m": {"chargeNextHit": 1.28}}, "wind_rider": {"id": "wind_rider", "nameEn": "Wind Rider", "nameVi": "CƯỠI GIÓ", "label": "CƯỠI GIÓ", "icon": "🌬️", "cat": "immunity", "desc": "Miễn nhiễm chiêu Gió & tăng +22% Công vật lý", "m": {"windImmuneBoost": "atk"}}, "wonder_guard": {"id": "wonder_guard", "nameEn": "Wonder Guard", "nameVi": "KÌ DIỆU THỦ", "label": "KÌ DIỆU THỦ", "icon": "👻", "cat": "immunity", "desc": "Chỉ chịu sát thương từ đòn khắc hệ (×2 trở lên)", "m": {"wonderGuard": true}}, "wonder_skin": {"id": "wonder_skin", "nameEn": "Wonder Skin", "nameVi": "DA KỲ DIỆU", "label": "DA KỲ DIỆU", "icon": "🦋", "cat": "defense", "desc": "50% cơ hội né các hiệu ứng trạng thái xấu & +8% né đòn", "m": {"statusResistChance": 0.5, "evasionBonus": 0.08}}, "zen_mode": {"id": "zen_mode", "nameEn": "Zen Mode", "nameVi": "THIỀN ĐỊNH", "label": "THIỀN ĐỊNH", "icon": "🧘", "cat": "signature", "desc": "HP dưới 50% kích hoạt Thiền Định: +24% Công Phép & +20% Tốc độ!", "m": {"zenMode": true}}, "zero_to_hero": {"id": "zero_to_hero", "nameEn": "Zero to Hero", "nameVi": "ANH HÙNG THỨC TỈNH", "label": "ANH HÙNG THỨC TỈNH", "icon": "🦸", "cat": "signature", "desc": "Khi máu dưới 70% hóa dạng Anh Hùng tăng +25% Công & +15% Tốc độ!", "m": {"zeroToHero": true}}};

  const SPECIES_ABILITY_MAP = {"1": "overgrow", "2": "overgrow", "3": "chlorophyll", "4": "blaze", "5": "blaze", "6": "blaze", "7": "torrent", "8": "torrent", "9": "torrent", "10": "shield_dust", "11": "shed_skin", "12": "compound_eyes", "13": "shield_dust", "14": "shed_skin", "15": "swarm", "16": "keen_eye", "17": "keen_eye", "18": "keen_eye", "19": "run_away", "20": "run_away", "21": "keen_eye", "22": "keen_eye", "23": "intimidate", "24": "intimidate", "25": "static", "26": "lightning_rod", "27": "sand_veil", "28": "sand_veil", "29": "poison_point", "30": "poison_point", "31": "poison_point", "32": "poison_point", "33": "poison_point", "34": "poison_point", "35": "cute_charm", "36": "magic_guard", "37": "flash_fire", "38": "drought", "39": "cute_charm", "40": "cute_charm", "41": "inner_focus", "42": "inner_focus", "43": "chlorophyll", "44": "chlorophyll", "45": "chlorophyll", "46": "effect_spore", "47": "effect_spore", "48": "compound_eyes", "49": "shield_dust", "50": "sand_veil", "51": "sand_veil", "52": "pickup", "53": "limber", "54": "damp", "55": "damp", "56": "vital_spirit", "57": "vital_spirit", "58": "intimidate", "59": "intimidate", "60": "water_absorb", "61": "water_absorb", "62": "water_absorb", "63": "synchronize", "64": "synchronize", "65": "magic_guard", "66": "guts", "67": "guts", "68": "no_guard", "69": "chlorophyll", "70": "chlorophyll", "71": "chlorophyll", "72": "clear_body", "73": "clear_body", "74": "rock_head", "75": "rock_head", "76": "rock_head", "77": "run_away", "78": "run_away", "79": "oblivious", "80": "regenerator", "81": "magnet_pull", "82": "magnet_pull", "83": "keen_eye", "84": "run_away", "85": "run_away", "86": "thick_fat", "87": "thick_fat", "88": "stench", "89": "stench", "90": "shell_armor", "91": "shell_armor", "92": "levitate", "93": "levitate", "94": "cursed_body", "95": "rock_head", "96": "insomnia", "97": "insomnia", "98": "hyper_cutter", "99": "hyper_cutter", "100": "soundproof", "101": "soundproof", "102": "chlorophyll", "103": "chlorophyll", "104": "rock_head", "105": "rock_head", "106": "limber", "107": "keen_eye", "108": "own_tempo", "109": "levitate", "110": "levitate", "111": "lightning_rod", "112": "lightning_rod", "113": "natural_cure", "114": "chlorophyll", "115": "early_bird", "116": "swift_swim", "117": "poison_point", "118": "swift_swim", "119": "swift_swim", "120": "illuminate", "121": "analytic", "122": "soundproof", "123": "swarm", "124": "oblivious", "125": "static", "126": "flame_body", "127": "hyper_cutter", "128": "intimidate", "129": "swift_swim", "130": "intimidate", "131": "water_absorb", "132": "imposter", "133": "run_away", "134": "water_absorb", "135": "volt_absorb", "136": "flash_fire", "137": "trace", "138": "swift_swim", "139": "swift_swim", "140": "swift_swim", "141": "swift_swim", "142": "rock_head", "143": "thick_fat", "144": "pressure", "145": "static", "146": "flame_body", "147": "shed_skin", "148": "shed_skin", "149": "multiscale", "150": "pressure", "151": "synchronize", "152": "overgrow", "153": "overgrow", "154": "overgrow", "155": "blaze", "156": "blaze", "157": "blaze", "158": "torrent", "159": "torrent", "160": "sheer_force", "161": "run_away", "162": "run_away", "163": "insomnia", "164": "insomnia", "165": "swarm", "166": "swarm", "167": "swarm", "168": "swarm", "169": "infiltrator", "170": "volt_absorb", "171": "volt_absorb", "172": "static", "173": "cute_charm", "174": "cute_charm", "175": "hustle", "176": "hustle", "177": "synchronize", "178": "synchronize", "179": "static", "180": "static", "181": "static", "182": "chlorophyll", "183": "thick_fat", "184": "huge_power", "185": "sturdy", "186": "drizzle", "187": "chlorophyll", "188": "chlorophyll", "189": "chlorophyll", "190": "run_away", "191": "chlorophyll", "192": "chlorophyll", "193": "speed_boost", "194": "damp", "195": "unaware", "196": "magic_bounce", "197": "synchronize", "198": "insomnia", "199": "regenerator", "200": "levitate", "201": "levitate", "202": "shadow_tag", "203": "inner_focus", "204": "sturdy", "205": "sturdy", "206": "serene_grace", "207": "hyper_cutter", "208": "sturdy", "209": "intimidate", "210": "intimidate", "211": "poison_point", "212": "technician", "213": "sturdy", "214": "moxie", "215": "inner_focus", "216": "pickup", "217": "guts", "218": "magma_armor", "219": "magma_armor", "220": "oblivious", "221": "oblivious", "222": "hustle", "223": "hustle", "224": "suction_cups", "225": "vital_spirit", "226": "swift_swim", "227": "sturdy", "228": "early_bird", "229": "flash_fire", "230": "swift_swim", "231": "pickup", "232": "sturdy", "233": "trace", "234": "intimidate", "235": "own_tempo", "236": "guts", "237": "intimidate", "238": "oblivious", "239": "static", "240": "flame_body", "241": "thick_fat", "242": "natural_cure", "243": "pressure", "244": "pressure", "245": "pressure", "246": "guts", "247": "shed_skin", "248": "sand_stream", "249": "multiscale", "250": "regenerator", "251": "natural_cure", "252": "overgrow", "253": "overgrow", "254": "overgrow", "255": "blaze", "256": "blaze", "257": "speed_boost", "258": "torrent", "259": "torrent", "260": "torrent", "261": "run_away", "262": "intimidate", "263": "pickup", "264": "pickup", "265": "shield_dust", "266": "shed_skin", "267": "swarm", "268": "shed_skin", "269": "shield_dust", "270": "swift_swim", "271": "swift_swim", "272": "swift_swim", "273": "chlorophyll", "274": "chlorophyll", "275": "chlorophyll", "276": "guts", "277": "guts", "278": "keen_eye", "279": "drizzle", "280": "synchronize", "281": "synchronize", "282": "trace", "283": "swift_swim", "284": "intimidate", "285": "effect_spore", "286": "technician", "287": "truant", "288": "vital_spirit", "289": "truant", "290": "compound_eyes", "291": "speed_boost", "292": "wonder_guard", "293": "soundproof", "294": "soundproof", "295": "soundproof", "296": "thick_fat", "297": "thick_fat", "298": "thick_fat", "299": "sturdy", "300": "cute_charm", "301": "cute_charm", "302": "prankster", "303": "intimidate", "304": "sturdy", "305": "sturdy", "306": "sturdy", "307": "pure_power", "308": "pure_power", "309": "static", "310": "static", "311": "plus", "312": "minus", "313": "illuminate", "314": "oblivious", "315": "natural_cure", "316": "liquid_ooze", "317": "liquid_ooze", "318": "rough_skin", "319": "speed_boost", "320": "water_veil", "321": "water_veil", "322": "oblivious", "323": "magma_armor", "324": "drought", "325": "thick_fat", "326": "thick_fat", "327": "own_tempo", "328": "hyper_cutter", "329": "levitate", "330": "levitate", "331": "sand_veil", "332": "sand_veil", "333": "natural_cure", "334": "natural_cure", "335": "immunity", "336": "shed_skin", "337": "levitate", "338": "levitate", "339": "oblivious", "340": "oblivious", "341": "hyper_cutter", "342": "hyper_cutter", "343": "levitate", "344": "levitate", "345": "suction_cups", "346": "suction_cups", "347": "battle_armor", "348": "battle_armor", "349": "swift_swim", "350": "marvel_scale", "351": "forecast", "352": "color_change", "353": "insomnia", "354": "insomnia", "355": "levitate", "356": "pressure", "357": "chlorophyll", "358": "levitate", "359": "pressure", "360": "shadow_tag", "361": "inner_focus", "362": "inner_focus", "363": "thick_fat", "364": "thick_fat", "365": "thick_fat", "366": "shell_armor", "367": "swift_swim", "368": "swift_swim", "369": "swift_swim", "370": "swift_swim", "371": "rock_head", "372": "rock_head", "373": "intimidate", "374": "clear_body", "375": "clear_body", "376": "clear_body", "377": "clear_body", "378": "clear_body", "379": "clear_body", "380": "levitate", "381": "levitate", "382": "drizzle", "383": "drought", "384": "air_lock", "385": "serene_grace", "386": "pressure", "387": "overgrow", "388": "overgrow", "389": "overgrow", "390": "blaze", "391": "blaze", "392": "iron_fist", "393": "torrent", "394": "torrent", "395": "torrent", "396": "keen_eye", "397": "intimidate", "398": "reckless", "399": "simple", "400": "simple", "401": "shed_skin", "402": "swarm", "403": "rivalry", "404": "rivalry", "405": "intimidate", "406": "natural_cure", "407": "natural_cure", "408": "mold_breaker", "409": "mold_breaker", "410": "sturdy", "411": "sturdy", "412": "shed_skin", "413": "anticipation", "414": "swarm", "415": "honey_gather", "416": "pressure", "417": "run_away", "418": "swift_swim", "419": "swift_swim", "420": "chlorophyll", "421": "flower_gift", "422": "sticky_hold", "423": "storm_drain", "424": "technician", "425": "aftermath", "426": "aftermath", "427": "run_away", "428": "cute_charm", "429": "levitate", "430": "insomnia", "431": "limber", "432": "thick_fat", "433": "levitate", "434": "stench", "435": "stench", "436": "levitate", "437": "levitate", "438": "sturdy", "439": "soundproof", "440": "natural_cure", "441": "keen_eye", "442": "pressure", "443": "sand_veil", "444": "sand_veil", "445": "rough_skin", "446": "pickup", "447": "steadfast", "448": "justified", "449": "sand_stream", "450": "sand_stream", "451": "battle_armor", "452": "battle_armor", "453": "anticipation", "454": "anticipation", "455": "levitate", "456": "swift_swim", "457": "swift_swim", "458": "swift_swim", "459": "snow_warning", "460": "snow_warning", "461": "pressure", "462": "sturdy", "463": "own_tempo", "464": "solid_rock", "465": "chlorophyll", "466": "motor_drive", "467": "flame_body", "468": "serene_grace", "469": "speed_boost", "470": "leaf_guard", "471": "snow_cloak", "472": "poison_heal", "473": "thick_fat", "474": "adaptability", "475": "sharpness", "476": "sturdy", "477": "pressure", "478": "snow_cloak", "479": "levitate", "480": "levitate", "481": "levitate", "482": "levitate", "483": "pressure", "484": "pressure", "485": "flash_fire", "486": "slow_start", "487": "pressure", "488": "levitate", "489": "hydration", "490": "hydration", "491": "bad_dreams", "492": "natural_cure", "493": "multitype", "494": "victory_star", "495": "overgrow", "496": "overgrow", "497": "contrary", "498": "blaze", "499": "blaze", "500": "blaze", "501": "torrent", "502": "torrent", "503": "torrent", "504": "run_away", "505": "illuminate", "506": "vital_spirit", "507": "intimidate", "508": "intimidate", "509": "limber", "510": "limber", "511": "gluttony", "512": "gluttony", "513": "gluttony", "514": "gluttony", "515": "gluttony", "516": "gluttony", "517": "forewarn", "518": "forewarn", "519": "big_pecks", "520": "big_pecks", "521": "big_pecks", "522": "lightning_rod", "523": "lightning_rod", "524": "sturdy", "525": "sturdy", "526": "sturdy", "527": "unaware", "528": "unaware", "529": "sand_rush", "530": "sand_rush", "531": "healer", "532": "guts", "533": "guts", "534": "guts", "535": "swift_swim", "536": "swift_swim", "537": "swift_swim", "538": "guts", "539": "sturdy", "540": "swarm", "541": "leaf_guard", "542": "swarm", "543": "poison_point", "544": "poison_point", "545": "speed_boost", "546": "prankster", "547": "prankster", "548": "chlorophyll", "549": "chlorophyll", "550": "reckless", "551": "intimidate", "552": "intimidate", "553": "intimidate", "554": "hustle", "555": "sheer_force", "556": "water_absorb", "557": "sturdy", "558": "sturdy", "559": "shed_skin", "560": "shed_skin", "561": "wonder_skin", "562": "mummy", "563": "mummy", "564": "solid_rock", "565": "solid_rock", "566": "defeatist", "567": "defeatist", "568": "stench", "569": "stench", "570": "illusion", "571": "illusion", "572": "cute_charm", "573": "cute_charm", "574": "frisk", "575": "frisk", "576": "frisk", "577": "overcoat", "578": "overcoat", "579": "magic_guard", "580": "keen_eye", "581": "keen_eye", "582": "ice_body", "583": "ice_body", "584": "ice_body", "585": "chlorophyll", "586": "chlorophyll", "587": "static", "588": "swarm", "589": "swarm", "590": "effect_spore", "591": "regenerator", "592": "water_absorb", "593": "water_absorb", "594": "healer", "595": "compound_eyes", "596": "compound_eyes", "597": "iron_barbs", "598": "iron_barbs", "599": "plus", "600": "plus", "601": "plus", "602": "levitate", "603": "levitate", "604": "levitate", "605": "telepathy", "606": "telepathy", "607": "flash_fire", "608": "flash_fire", "609": "flash_fire", "610": "rivalry", "611": "rivalry", "612": "mold_breaker", "613": "snow_cloak", "614": "snow_cloak", "615": "levitate", "616": "hydration", "617": "hydration", "618": "static", "619": "inner_focus", "620": "inner_focus", "621": "rough_skin", "622": "iron_fist", "623": "iron_fist", "624": "defiant", "625": "defiant", "626": "reckless", "627": "keen_eye", "628": "keen_eye", "629": "big_pecks", "630": "big_pecks", "631": "gluttony", "632": "swarm", "633": "hustle", "634": "hustle", "635": "levitate", "636": "flame_body", "637": "flame_body", "638": "justified", "639": "justified", "640": "justified", "641": "prankster", "642": "prankster", "643": "turboblaze", "644": "teravolt", "645": "sheer_force", "646": "pressure", "647": "justified", "648": "serene_grace", "649": "download", "650": "overgrow", "651": "overgrow", "652": "bulletproof", "653": "blaze", "654": "blaze", "655": "blaze", "656": "torrent", "657": "torrent", "658": "protean", "659": "pickup", "660": "pickup", "661": "big_pecks", "662": "flame_body", "663": "gale_wings", "664": "shield_dust", "665": "shed_skin", "666": "shield_dust", "667": "rivalry", "668": "rivalry", "669": "flower_veil", "670": "flower_veil", "671": "flower_veil", "672": "sap_sipper", "673": "sap_sipper", "674": "iron_fist", "675": "iron_fist", "676": "fur_coat", "677": "keen_eye", "678": "keen_eye", "679": "no_guard", "680": "no_guard", "681": "stance_change", "682": "healer", "683": "healer", "684": "sweet_veil", "685": "sweet_veil", "686": "contrary", "687": "contrary", "688": "tough_claws", "689": "tough_claws", "690": "poison_point", "691": "poison_point", "692": "mega_launcher", "693": "mega_launcher", "694": "dry_skin", "695": "dry_skin", "696": "strong_jaw", "697": "strong_jaw", "698": "refrigerate", "699": "refrigerate", "700": "pixilate", "701": "limber", "702": "cheek_pouch", "703": "clear_body", "704": "sap_sipper", "705": "sap_sipper", "706": "sap_sipper", "707": "prankster", "708": "natural_cure", "709": "natural_cure", "710": "pickup", "711": "pickup", "712": "own_tempo", "713": "own_tempo", "714": "frisk", "715": "frisk", "716": "fairy_aura", "717": "dark_aura", "718": "aura_break", "719": "clear_body", "720": "magician", "721": "water_absorb", "722": "overgrow", "723": "overgrow", "724": "overgrow", "725": "blaze", "726": "blaze", "727": "intimidate", "728": "torrent", "729": "torrent", "730": "liquid_voice", "731": "keen_eye", "732": "keen_eye", "733": "keen_eye", "734": "stakeout", "735": "stakeout", "736": "swarm", "737": "battery", "738": "levitate", "739": "hyper_cutter", "740": "hyper_cutter", "741": "dancer", "742": "honey_gather", "743": "honey_gather", "744": "keen_eye", "745": "keen_eye", "746": "schooling", "747": "merciless", "748": "regenerator", "749": "own_tempo", "750": "own_tempo", "751": "water_bubble", "752": "water_bubble", "753": "leaf_guard", "754": "leaf_guard", "755": "illuminate", "756": "illuminate", "757": "corrosion", "758": "corrosion", "759": "fluffy", "760": "fluffy", "761": "leaf_guard", "762": "leaf_guard", "763": "leaf_guard", "764": "flower_veil", "765": "inner_focus", "766": "receiver", "767": "wimp_out", "768": "emergency_exit", "769": "water_compaction", "770": "water_compaction", "771": "innards_out", "772": "battle_armor", "773": "rks_system", "774": "shields_down", "775": "comatose", "776": "shell_armor", "777": "iron_barbs", "778": "disguise", "779": "dazzling", "780": "berserk", "781": "steelworker", "782": "bulletproof", "783": "bulletproof", "784": "bulletproof", "785": "electric_surge", "786": "psychic_surge", "787": "grassy_surge", "788": "misty_surge", "789": "unaware", "790": "sturdy", "791": "full_metal_body", "792": "shadow_shield", "793": "beast_boost", "794": "beast_boost", "795": "beast_boost", "796": "beast_boost", "797": "beast_boost", "798": "beast_boost", "799": "beast_boost", "800": "prism_armor", "801": "soul_heart", "802": "technician", "803": "beast_boost", "804": "beast_boost", "805": "beast_boost", "806": "beast_boost", "807": "volt_absorb", "808": "magnet_pull", "809": "iron_fist", "810": "overgrow", "811": "overgrow", "812": "grassy_surge", "813": "blaze", "814": "blaze", "815": "libero", "816": "torrent", "817": "torrent", "818": "sniper", "819": "cheek_pouch", "820": "cheek_pouch", "821": "keen_eye", "822": "keen_eye", "823": "mirror_armor", "824": "swarm", "825": "swarm", "826": "swarm", "827": "run_away", "828": "run_away", "829": "cotton_down", "830": "cotton_down", "831": "fluffy", "832": "fluffy", "833": "strong_jaw", "834": "strong_jaw", "835": "ball_fetch", "836": "strong_jaw", "837": "steam_engine", "838": "steam_engine", "839": "steam_engine", "840": "ripen", "841": "ripen", "842": "ripen", "843": "sand_spit", "844": "sand_spit", "845": "gulp_missile", "846": "swift_swim", "847": "swift_swim", "848": "rattled", "849": "punk_rock", "850": "flash_fire", "851": "flash_fire", "852": "limber", "853": "limber", "854": "weak_armor", "855": "weak_armor", "856": "healer", "857": "healer", "858": "magic_bounce", "859": "prankster", "860": "prankster", "861": "prankster", "862": "reckless", "863": "battle_armor", "864": "weak_armor", "865": "steadfast", "866": "tangled_feet", "867": "wandering_spirit", "868": "sweet_veil", "869": "sweet_veil", "870": "battle_armor", "871": "lightning_rod", "872": "shield_dust", "873": "shield_dust", "874": "power_spot", "875": "ice_face", "876": "inner_focus", "877": "hunger_switch", "878": "sheer_force", "879": "sheer_force", "880": "volt_absorb", "881": "volt_absorb", "882": "water_absorb", "883": "water_absorb", "884": "light_metal", "885": "clear_body", "886": "clear_body", "887": "infiltrator", "888": "intrepid_sword", "889": "dauntless_shield", "890": "pressure", "891": "inner_focus", "892": "unseen_fist", "893": "leaf_guard", "894": "transistor", "895": "dragons_maw", "896": "chilling_neigh", "897": "grim_neigh", "898": "unnerve", "899": "intimidate", "900": "swarm", "901": "guts", "902": "swift_swim", "903": "unburden", "904": "poison_point", "905": "cute_charm", "906": "overgrow", "907": "overgrow", "908": "protean", "909": "blaze", "910": "blaze", "911": "unaware", "912": "torrent", "913": "torrent", "914": "moxie", "915": "aroma_veil", "916": "lingering_aroma", "917": "insomnia", "918": "insomnia", "919": "swarm", "920": "swarm", "921": "static", "922": "volt_absorb", "923": "volt_absorb", "924": "run_away", "925": "friend_guard", "926": "own_tempo", "927": "well_baked_body", "928": "early_bird", "929": "early_bird", "930": "seed_sower", "931": "intimidate", "932": "purifying_salt", "933": "purifying_salt", "934": "purifying_salt", "935": "flash_fire", "936": "flash_fire", "937": "flash_fire", "938": "own_tempo", "939": "electromorphosis", "940": "wind_power", "941": "wind_power", "942": "intimidate", "943": "intimidate", "944": "unburden", "945": "unburden", "946": "wind_rider", "947": "wind_rider", "948": "mycelium_might", "949": "mycelium_might", "950": "anger_shell", "951": "chlorophyll", "952": "chlorophyll", "953": "compound_eyes", "954": "synchronize", "955": "anticipation", "956": "opportunist", "957": "mold_breaker", "958": "mold_breaker", "959": "mold_breaker", "960": "gooey", "961": "gooey", "962": "big_pecks", "963": "water_veil", "964": "zero_to_hero", "965": "overcoat", "966": "overcoat", "967": "shed_skin", "968": "earth_eater", "969": "toxic_debris", "970": "toxic_debris", "971": "pickup", "972": "sand_rush", "973": "scrappy", "974": "thick_fat", "975": "thick_fat", "976": "mold_breaker", "977": "unaware", "978": "commander", "979": "defiant", "980": "water_absorb", "981": "cud_chew", "982": "serene_grace", "983": "supreme_overlord", "984": "protosynthesis", "985": "protosynthesis", "986": "protosynthesis", "987": "protosynthesis", "988": "protosynthesis", "989": "protosynthesis", "990": "quark_drive", "991": "quark_drive", "992": "quark_drive", "993": "quark_drive", "994": "quark_drive", "995": "quark_drive", "996": "thermal_exchange", "997": "thermal_exchange", "998": "thermal_exchange", "999": "rattled", "1000": "good_as_gold", "1001": "tablets_of_ruin", "1002": "sword_of_ruin", "1003": "vessel_of_ruin", "1004": "beads_of_ruin", "1005": "protosynthesis", "1006": "quark_drive", "1007": "orichalcum_pulse", "1008": "hadron_engine", "1009": "protosynthesis", "1010": "quark_drive", "1011": "supersweet_syrup", "1012": "hospitality", "1013": "hospitality", "1014": "toxic_chain", "1015": "toxic_chain", "1016": "toxic_chain", "1017": "defiant", "1018": "stamina", "1019": "supersweet_syrup", "1020": "protosynthesis", "1021": "protosynthesis", "1022": "quark_drive", "1023": "quark_drive", "1024": "tera_shift", "1025": "poison_puppeteer"};

  const FORM_ABILITY_MAP = {"3:mega":"thick_fat","6:mega_x":"tough_claws","6:mega_y":"drought","9:mega":"mega_launcher","9:mega_y":"mega_launcher","15:mega":"adaptability","18:mega":"no_guard","26:mega_x":"electric_surge","26:mega_y":"no_guard","36:mega":"magic_bounce","38:alola":"snow_warning","53:alola":"fur_coat","59:hisui":"rock_head","65:mega":"trace","71:mega":"innards_out","80:galar":"quick_draw","80:mega":"shell_armor","94:mega":"shadow_tag","115:mega":"parental_bond","121:mega":"huge_power","127:mega":"aerilate","128:paldea_blaze":"intimidate","130:mega":"mold_breaker","142:mega":"tough_claws","144:galar":"competitive","145:galar":"defiant","146:galar":"berserk","149:mega":"multiscale","150:mega_x":"steadfast","150:mega_y":"insomnia","154:mega":"mega_sol","157:hisui":"frisk","160:mega":"dragonize","181:mega":"mold_breaker","199:galar":"curious_medicine","208:mega":"sand_force","212:mega":"technician","214:mega":"skill_link","227:mega":"stalwart","229:mega":"solar_power","248:mega":"sand_stream","249:shadow":"multiscale","254:mega":"lightning_rod","257:mega":"speed_boost","260:mega":"swift_swim","282:mega":"pixilate","302:mega":"magic_bounce","303:mega":"huge_power","306:mega":"filter","308:mega":"pure_power","310:mega":"intimidate","319:mega":"strong_jaw","323:mega":"sheer_force","334:mega":"pixilate","354:mega":"prankster","359:mega":"magic_bounce","359:mega_z":"sharpness","362:mega":"refrigerate","373:mega":"aerilate","376:mega":"tough_claws","380:mega":"levitate","381:mega":"levitate","382:primal":"primordial_sea","383:primal":"desolate_land","384:mega":"delta_stream","386:attack":"pressure","386:defense":"pressure","386:speed":"pressure","398:mega":"contrary","428:mega":"scrappy","445:mega":"sand_force","445:mega_z":"levitate","448:mega":"adaptability","448:mega_z":"aura_guard","460:mega":"snow_warning","475:mega":"inner_focus","478:mega":"snow_warning","483:origin":"pressure","484:origin":"pressure","487:origin":"levitate","491:mega":"bad_dreams","492:sky":"serene_grace","500:mega":"mold_breaker","530:mega":"piercing_drill","531:mega":"healer","545:mega":"shell_armor","560:mega":"intimidate","570:hisui":"illusion","571:hisui":"illusion","604:mega":"eelevate","609:mega":"infiltrator","623:mega":"unseen_fist","641:therian":"regenerator","642:therian":"volt_absorb","645:therian":"intimidate","646:black":"teravolt","646:white":"turboblaze","652:mega":"bulletproof","655:mega":"levitate","658:mega":"protean","670:mega":"fairy_aura","687:mega":"contrary","689:mega":"tough_claws","691:mega":"regenerator","701:mega":"no_guard","706:hisui":"shell_armor","718:10":"aura_break","718:complete":"power_construct","718:core":"power_construct","718:mega":"power_construct","719:mega":"magic_bounce","720:unbound":"magician","740:mega":"iron_fist","745:midnight":"no_guard","768:mega":"tough_claws","780:mega":"berserk","800:ultra":"neuroforce","800:dusk_mane":"prism_armor","800:dawn_wings":"prism_armor","801:mega":"soul_heart","802:mega":"technician","807:mega":"volt_absorb","870:mega":"defiant","888:crowned":"intrepid_sword","889:crowned":"dauntless_shield","898:ice_rider":"chilling_neigh","898:shadow_rider":"grim_neigh","905:therian":"overcoat","952:mega":"spicy_spray","964:hero":"zero_to_hero","998:mega":"thermal_exchange"};

  // BEGIN ABILITY POOLS (tools/abilities/build-ability-pools.mjs: không sửa tay)
  const ABILITY_POOLS = {"1":["overgrow","","chlorophyll"],"2":["overgrow","","chlorophyll"],"3":["overgrow","","chlorophyll"],"4":["blaze","","solar_power"],"5":["blaze","","solar_power"],"6":["blaze","","solar_power"],"7":["torrent","","rain_dish"],"8":["torrent","","rain_dish"],"9":["torrent","","rain_dish"],"10":["shield_dust","","run_away"],"11":["shed_skin","",""],"12":["compound_eyes","","tinted_lens"],"13":["shield_dust","","run_away"],"14":["shed_skin","",""],"15":["swarm","","sniper"],"16":["keen_eye","tangled_feet","big_pecks"],"17":["keen_eye","tangled_feet","big_pecks"],"18":["keen_eye","tangled_feet","big_pecks"],"19":["run_away","guts","hustle"],"20":["run_away","guts","hustle"],"21":["keen_eye","","sniper"],"22":["keen_eye","","sniper"],"23":["intimidate","shed_skin","unnerve"],"24":["intimidate","shed_skin","unnerve"],"25":["static","","lightning_rod"],"26":["static","","lightning_rod"],"27":["sand_veil","","sand_rush"],"28":["sand_veil","","sand_rush"],"29":["poison_point","rivalry","hustle"],"30":["poison_point","rivalry","hustle"],"31":["poison_point","rivalry","sheer_force"],"32":["poison_point","rivalry","hustle"],"33":["poison_point","rivalry","hustle"],"34":["poison_point","rivalry","sheer_force"],"35":["cute_charm","magic_guard","friend_guard"],"36":["cute_charm","magic_guard","unaware"],"37":["flash_fire","","drought"],"38":["flash_fire","","drought"],"39":["cute_charm","competitive","friend_guard"],"40":["cute_charm","competitive","frisk"],"41":["inner_focus","","infiltrator"],"42":["inner_focus","","infiltrator"],"43":["chlorophyll","","run_away"],"44":["chlorophyll","","stench"],"45":["chlorophyll","","effect_spore"],"46":["effect_spore","dry_skin","damp"],"47":["effect_spore","dry_skin","damp"],"48":["compound_eyes","tinted_lens","run_away"],"49":["shield_dust","tinted_lens","wonder_skin"],"50":["sand_veil","arena_trap","sand_force"],"51":["sand_veil","arena_trap","sand_force"],"52":["pickup","technician","unnerve"],"53":["limber","technician","unnerve"],"54":["damp","cloud_nine","swift_swim"],"55":["damp","cloud_nine","swift_swim"],"56":["vital_spirit","anger_point","defiant"],"57":["vital_spirit","anger_point","defiant"],"58":["intimidate","flash_fire","justified"],"59":["intimidate","flash_fire","justified"],"60":["water_absorb","damp","swift_swim"],"61":["water_absorb","damp","swift_swim"],"62":["water_absorb","damp","swift_swim"],"63":["synchronize","inner_focus","magic_guard"],"64":["synchronize","inner_focus","magic_guard"],"65":["synchronize","inner_focus","magic_guard"],"66":["guts","no_guard","steadfast"],"67":["guts","no_guard","steadfast"],"68":["guts","no_guard","steadfast"],"69":["chlorophyll","","gluttony"],"70":["chlorophyll","","gluttony"],"71":["chlorophyll","","gluttony"],"72":["clear_body","liquid_ooze","rain_dish"],"73":["clear_body","liquid_ooze","rain_dish"],"74":["rock_head","sturdy","sand_veil"],"75":["rock_head","sturdy","sand_veil"],"76":["rock_head","sturdy","sand_veil"],"77":["run_away","flash_fire","flame_body"],"78":["run_away","flash_fire","flame_body"],"79":["oblivious","own_tempo","regenerator"],"80":["oblivious","own_tempo","regenerator"],"81":["magnet_pull","sturdy","analytic"],"82":["magnet_pull","sturdy","analytic"],"83":["keen_eye","inner_focus","defiant"],"84":["run_away","early_bird","tangled_feet"],"85":["run_away","early_bird","tangled_feet"],"86":["thick_fat","hydration","ice_body"],"87":["thick_fat","hydration","ice_body"],"88":["stench","sticky_hold","poison_touch"],"89":["stench","sticky_hold","poison_touch"],"90":["shell_armor","skill_link","overcoat"],"91":["shell_armor","skill_link","overcoat"],"92":["levitate","",""],"93":["levitate","",""],"94":["cursed_body","",""],"95":["rock_head","sturdy","weak_armor"],"96":["insomnia","forewarn","inner_focus"],"97":["insomnia","forewarn","inner_focus"],"98":["hyper_cutter","shell_armor","sheer_force"],"99":["hyper_cutter","shell_armor","sheer_force"],"100":["soundproof","static","aftermath"],"101":["soundproof","static","aftermath"],"102":["chlorophyll","","harvest"],"103":["chlorophyll","","harvest"],"104":["rock_head","lightning_rod","battle_armor"],"105":["rock_head","lightning_rod","battle_armor"],"106":["limber","reckless","unburden"],"107":["keen_eye","iron_fist","inner_focus"],"108":["own_tempo","oblivious","cloud_nine"],"109":["levitate","neutralizing_gas","stench"],"110":["levitate","neutralizing_gas","stench"],"111":["lightning_rod","rock_head","reckless"],"112":["lightning_rod","rock_head","reckless"],"113":["natural_cure","serene_grace","healer"],"114":["chlorophyll","leaf_guard","regenerator"],"115":["early_bird","scrappy","inner_focus"],"116":["swift_swim","sniper","damp"],"117":["poison_point","sniper","damp"],"118":["swift_swim","water_veil","lightning_rod"],"119":["swift_swim","water_veil","lightning_rod"],"120":["illuminate","natural_cure","analytic"],"121":["illuminate","natural_cure","analytic"],"122":["soundproof","filter","technician"],"123":["swarm","technician","steadfast"],"124":["oblivious","forewarn","dry_skin"],"125":["static","","vital_spirit"],"126":["flame_body","","vital_spirit"],"127":["hyper_cutter","mold_breaker","moxie"],"128":["intimidate","anger_point","sheer_force"],"129":["swift_swim","","rattled"],"130":["intimidate","","moxie"],"131":["water_absorb","shell_armor","hydration"],"132":["limber","","imposter"],"133":["run_away","adaptability","anticipation"],"134":["water_absorb","","hydration"],"135":["volt_absorb","","quick_feet"],"136":["flash_fire","","guts"],"137":["trace","download","analytic"],"138":["swift_swim","shell_armor","weak_armor"],"139":["swift_swim","shell_armor","weak_armor"],"140":["swift_swim","battle_armor","weak_armor"],"141":["swift_swim","battle_armor","weak_armor"],"142":["rock_head","pressure","unnerve"],"143":["immunity","thick_fat","gluttony"],"144":["pressure","","snow_cloak"],"145":["pressure","","static"],"146":["pressure","","flame_body"],"147":["shed_skin","","marvel_scale"],"148":["shed_skin","","marvel_scale"],"149":["inner_focus","","multiscale"],"150":["pressure","","unnerve"],"151":["synchronize","",""],"152":["overgrow","","leaf_guard"],"153":["overgrow","","leaf_guard"],"154":["overgrow","","leaf_guard"],"155":["blaze","","flash_fire"],"156":["blaze","","flash_fire"],"157":["blaze","","flash_fire"],"158":["torrent","","sheer_force"],"159":["torrent","","sheer_force"],"160":["torrent","","sheer_force"],"161":["run_away","keen_eye","frisk"],"162":["run_away","keen_eye","frisk"],"163":["insomnia","keen_eye","tinted_lens"],"164":["insomnia","keen_eye","tinted_lens"],"165":["swarm","early_bird","rattled"],"166":["swarm","early_bird","iron_fist"],"167":["swarm","insomnia","sniper"],"168":["swarm","insomnia","sniper"],"169":["inner_focus","","infiltrator"],"170":["volt_absorb","illuminate","water_absorb"],"171":["volt_absorb","illuminate","water_absorb"],"172":["static","","lightning_rod"],"173":["cute_charm","magic_guard","friend_guard"],"174":["cute_charm","competitive","friend_guard"],"175":["hustle","serene_grace","super_luck"],"176":["hustle","serene_grace","super_luck"],"177":["synchronize","early_bird","magic_bounce"],"178":["synchronize","early_bird","magic_bounce"],"179":["static","","plus"],"180":["static","","plus"],"181":["static","","plus"],"182":["chlorophyll","","healer"],"183":["thick_fat","huge_power","sap_sipper"],"184":["thick_fat","huge_power","sap_sipper"],"185":["sturdy","rock_head","rattled"],"186":["water_absorb","damp","drizzle"],"187":["chlorophyll","leaf_guard","infiltrator"],"188":["chlorophyll","leaf_guard","infiltrator"],"189":["chlorophyll","leaf_guard","infiltrator"],"190":["run_away","pickup","skill_link"],"191":["chlorophyll","solar_power","early_bird"],"192":["chlorophyll","solar_power","early_bird"],"193":["speed_boost","compound_eyes","frisk"],"194":["damp","water_absorb","unaware"],"195":["damp","water_absorb","unaware"],"196":["synchronize","","magic_bounce"],"197":["synchronize","","inner_focus"],"198":["insomnia","super_luck","prankster"],"199":["oblivious","own_tempo","regenerator"],"200":["levitate","",""],"201":["levitate","",""],"202":["shadow_tag","","telepathy"],"203":["inner_focus","early_bird","sap_sipper"],"204":["sturdy","","overcoat"],"205":["sturdy","","overcoat"],"206":["serene_grace","run_away","rattled"],"207":["hyper_cutter","sand_veil","immunity"],"208":["rock_head","sturdy","sheer_force"],"209":["intimidate","run_away","rattled"],"210":["intimidate","quick_feet","rattled"],"211":["poison_point","swift_swim","intimidate"],"212":["swarm","technician","light_metal"],"213":["sturdy","gluttony","contrary"],"214":["swarm","guts","moxie"],"215":["inner_focus","keen_eye","pickpocket"],"216":["pickup","quick_feet","honey_gather"],"217":["guts","quick_feet","unnerve"],"218":["magma_armor","flame_body","weak_armor"],"219":["magma_armor","flame_body","weak_armor"],"220":["oblivious","snow_cloak","thick_fat"],"221":["oblivious","snow_cloak","thick_fat"],"222":["hustle","natural_cure","regenerator"],"223":["hustle","sniper","moody"],"224":["suction_cups","sniper","moody"],"225":["vital_spirit","hustle","insomnia"],"226":["swift_swim","water_absorb","water_veil"],"227":["keen_eye","sturdy","weak_armor"],"228":["early_bird","flash_fire","unnerve"],"229":["early_bird","flash_fire","unnerve"],"230":["swift_swim","sniper","damp"],"231":["pickup","","sand_veil"],"232":["sturdy","","sand_veil"],"233":["trace","download","analytic"],"234":["intimidate","frisk","sap_sipper"],"235":["own_tempo","technician","moody"],"236":["guts","steadfast","vital_spirit"],"237":["intimidate","technician","steadfast"],"238":["oblivious","forewarn","hydration"],"239":["static","","vital_spirit"],"240":["flame_body","","vital_spirit"],"241":["thick_fat","scrappy","sap_sipper"],"242":["natural_cure","serene_grace","healer"],"243":["pressure","","inner_focus"],"244":["pressure","","inner_focus"],"245":["pressure","","inner_focus"],"246":["guts","","sand_veil"],"247":["shed_skin","",""],"248":["sand_stream","","unnerve"],"249":["pressure","","multiscale"],"250":["pressure","","regenerator"],"251":["natural_cure","",""],"252":["overgrow","","unburden"],"253":["overgrow","","unburden"],"254":["overgrow","","unburden"],"255":["blaze","","speed_boost"],"256":["blaze","","speed_boost"],"257":["blaze","","speed_boost"],"258":["torrent","","damp"],"259":["torrent","","damp"],"260":["torrent","","damp"],"261":["run_away","quick_feet","rattled"],"262":["intimidate","quick_feet","moxie"],"263":["pickup","gluttony","quick_feet"],"264":["pickup","gluttony","quick_feet"],"265":["shield_dust","","run_away"],"266":["shed_skin","",""],"267":["swarm","","rivalry"],"268":["shed_skin","",""],"269":["shield_dust","","compound_eyes"],"270":["swift_swim","rain_dish","own_tempo"],"271":["swift_swim","rain_dish","own_tempo"],"272":["swift_swim","rain_dish","own_tempo"],"273":["chlorophyll","early_bird","pickpocket"],"274":["chlorophyll","early_bird","pickpocket"],"275":["chlorophyll","wind_rider","pickpocket"],"276":["guts","","scrappy"],"277":["guts","","scrappy"],"278":["keen_eye","hydration","rain_dish"],"279":["keen_eye","drizzle","rain_dish"],"280":["synchronize","trace","telepathy"],"281":["synchronize","trace","telepathy"],"282":["synchronize","trace","telepathy"],"283":["swift_swim","","rain_dish"],"284":["intimidate","","unnerve"],"285":["effect_spore","poison_heal","quick_feet"],"286":["effect_spore","poison_heal","technician"],"287":["truant","",""],"288":["vital_spirit","",""],"289":["truant","",""],"290":["compound_eyes","","run_away"],"291":["speed_boost","","infiltrator"],"292":["wonder_guard","",""],"293":["soundproof","","rattled"],"294":["soundproof","","scrappy"],"295":["soundproof","","scrappy"],"296":["thick_fat","guts","sheer_force"],"297":["thick_fat","guts","sheer_force"],"298":["thick_fat","huge_power","sap_sipper"],"299":["sturdy","magnet_pull","sand_force"],"300":["cute_charm","normalize","wonder_skin"],"301":["cute_charm","normalize","wonder_skin"],"302":["keen_eye","stall","prankster"],"303":["hyper_cutter","intimidate","sheer_force"],"304":["sturdy","rock_head","heavy_metal"],"305":["sturdy","rock_head","heavy_metal"],"306":["sturdy","rock_head","heavy_metal"],"307":["pure_power","","telepathy"],"308":["pure_power","","telepathy"],"309":["static","lightning_rod","minus"],"310":["static","lightning_rod","minus"],"311":["plus","","lightning_rod"],"312":["minus","","volt_absorb"],"313":["illuminate","swarm","prankster"],"314":["oblivious","tinted_lens","prankster"],"315":["natural_cure","poison_point","leaf_guard"],"316":["liquid_ooze","sticky_hold","gluttony"],"317":["liquid_ooze","sticky_hold","gluttony"],"318":["rough_skin","","speed_boost"],"319":["rough_skin","","speed_boost"],"320":["water_veil","oblivious","pressure"],"321":["water_veil","oblivious","pressure"],"322":["oblivious","simple","own_tempo"],"323":["magma_armor","solid_rock","anger_point"],"324":["white_smoke","drought","shell_armor"],"325":["thick_fat","own_tempo","gluttony"],"326":["thick_fat","own_tempo","gluttony"],"327":["own_tempo","tangled_feet","contrary"],"328":["hyper_cutter","arena_trap","sheer_force"],"329":["levitate","",""],"330":["levitate","",""],"331":["sand_veil","","water_absorb"],"332":["sand_veil","","water_absorb"],"333":["natural_cure","","cloud_nine"],"334":["natural_cure","","cloud_nine"],"335":["immunity","","toxic_boost"],"336":["shed_skin","","infiltrator"],"337":["levitate","",""],"338":["levitate","",""],"339":["oblivious","anticipation","hydration"],"340":["oblivious","anticipation","hydration"],"341":["hyper_cutter","shell_armor","adaptability"],"342":["hyper_cutter","shell_armor","adaptability"],"343":["levitate","",""],"344":["levitate","",""],"345":["suction_cups","","storm_drain"],"346":["suction_cups","","storm_drain"],"347":["battle_armor","","swift_swim"],"348":["battle_armor","","swift_swim"],"349":["swift_swim","oblivious","adaptability"],"350":["marvel_scale","competitive","cute_charm"],"351":["forecast","",""],"352":["color_change","","protean"],"353":["insomnia","frisk","cursed_body"],"354":["insomnia","frisk","cursed_body"],"355":["levitate","","frisk"],"356":["pressure","","frisk"],"357":["chlorophyll","solar_power","harvest"],"358":["levitate","",""],"359":["pressure","super_luck","justified"],"360":["shadow_tag","","telepathy"],"361":["inner_focus","ice_body","moody"],"362":["inner_focus","ice_body","moody"],"363":["thick_fat","ice_body","oblivious"],"364":["thick_fat","ice_body","oblivious"],"365":["thick_fat","ice_body","oblivious"],"366":["shell_armor","","rattled"],"367":["swift_swim","","water_veil"],"368":["swift_swim","","hydration"],"369":["swift_swim","rock_head","sturdy"],"370":["swift_swim","","hydration"],"371":["rock_head","","sheer_force"],"372":["rock_head","","overcoat"],"373":["intimidate","","moxie"],"374":["clear_body","","light_metal"],"375":["clear_body","","light_metal"],"376":["clear_body","","light_metal"],"377":["clear_body","","sturdy"],"378":["clear_body","","ice_body"],"379":["clear_body","","light_metal"],"380":["levitate","",""],"381":["levitate","",""],"382":["drizzle","",""],"383":["drought","",""],"384":["air_lock","",""],"385":["serene_grace","",""],"386":["pressure","",""],"387":["overgrow","","shell_armor"],"388":["overgrow","","shell_armor"],"389":["overgrow","","shell_armor"],"390":["blaze","","iron_fist"],"391":["blaze","","iron_fist"],"392":["blaze","","iron_fist"],"393":["torrent","","competitive"],"394":["torrent","","competitive"],"395":["torrent","","competitive"],"396":["keen_eye","","reckless"],"397":["intimidate","","reckless"],"398":["intimidate","","reckless"],"399":["simple","unaware","moody"],"400":["simple","unaware","moody"],"401":["shed_skin","","run_away"],"402":["swarm","","technician"],"403":["rivalry","intimidate","guts"],"404":["rivalry","intimidate","guts"],"405":["rivalry","intimidate","guts"],"406":["natural_cure","poison_point","leaf_guard"],"407":["natural_cure","poison_point","technician"],"408":["mold_breaker","","sheer_force"],"409":["mold_breaker","","sheer_force"],"410":["sturdy","","soundproof"],"411":["sturdy","","soundproof"],"412":["shed_skin","","overcoat"],"413":["anticipation","","overcoat"],"414":["swarm","","tinted_lens"],"415":["honey_gather","","hustle"],"416":["pressure","","unnerve"],"417":["run_away","pickup","volt_absorb"],"418":["swift_swim","","water_veil"],"419":["swift_swim","","water_veil"],"420":["chlorophyll","",""],"421":["flower_gift","",""],"422":["sticky_hold","storm_drain","sand_force"],"423":["sticky_hold","storm_drain","sand_force"],"424":["technician","pickup","skill_link"],"425":["aftermath","unburden","flare_boost"],"426":["aftermath","unburden","flare_boost"],"427":["run_away","klutz","limber"],"428":["cute_charm","klutz","limber"],"429":["levitate","",""],"430":["insomnia","super_luck","moxie"],"431":["limber","own_tempo","keen_eye"],"432":["thick_fat","own_tempo","defiant"],"433":["levitate","",""],"434":["stench","aftermath","keen_eye"],"435":["stench","aftermath","keen_eye"],"436":["levitate","heatproof","heavy_metal"],"437":["levitate","heatproof","heavy_metal"],"438":["sturdy","rock_head","rattled"],"439":["soundproof","filter","technician"],"440":["natural_cure","serene_grace","friend_guard"],"441":["keen_eye","tangled_feet","big_pecks"],"442":["pressure","","infiltrator"],"443":["sand_veil","","rough_skin"],"444":["sand_veil","","rough_skin"],"445":["sand_veil","","rough_skin"],"446":["pickup","thick_fat","gluttony"],"447":["steadfast","inner_focus","prankster"],"448":["steadfast","inner_focus","justified"],"449":["sand_stream","","sand_force"],"450":["sand_stream","","sand_force"],"451":["battle_armor","sniper","keen_eye"],"452":["battle_armor","sniper","keen_eye"],"453":["anticipation","dry_skin","poison_touch"],"454":["anticipation","dry_skin","poison_touch"],"455":["levitate","",""],"456":["swift_swim","storm_drain","water_veil"],"457":["swift_swim","storm_drain","water_veil"],"458":["swift_swim","water_absorb","water_veil"],"459":["snow_warning","","soundproof"],"460":["snow_warning","","soundproof"],"461":["pressure","","pickpocket"],"462":["magnet_pull","sturdy","analytic"],"463":["own_tempo","oblivious","cloud_nine"],"464":["lightning_rod","solid_rock","reckless"],"465":["chlorophyll","leaf_guard","regenerator"],"466":["motor_drive","","vital_spirit"],"467":["flame_body","","vital_spirit"],"468":["hustle","serene_grace","super_luck"],"469":["speed_boost","tinted_lens","frisk"],"470":["leaf_guard","","chlorophyll"],"471":["snow_cloak","","ice_body"],"472":["hyper_cutter","sand_veil","poison_heal"],"473":["oblivious","snow_cloak","thick_fat"],"474":["adaptability","download","analytic"],"475":["steadfast","sharpness","justified"],"476":["sturdy","magnet_pull","sand_force"],"477":["pressure","","frisk"],"478":["snow_cloak","","cursed_body"],"479":["levitate","",""],"480":["levitate","",""],"481":["levitate","",""],"482":["levitate","",""],"483":["pressure","","telepathy"],"484":["pressure","","telepathy"],"485":["flash_fire","","flame_body"],"486":["slow_start","",""],"487":["pressure","","telepathy"],"488":["levitate","",""],"489":["hydration","",""],"490":["hydration","",""],"491":["bad_dreams","",""],"492":["natural_cure","",""],"493":["multitype","",""],"494":["victory_star","",""],"495":["overgrow","","contrary"],"496":["overgrow","","contrary"],"497":["overgrow","","contrary"],"498":["blaze","","thick_fat"],"499":["blaze","","thick_fat"],"500":["blaze","","reckless"],"501":["torrent","","shell_armor"],"502":["torrent","","shell_armor"],"503":["torrent","","shell_armor"],"504":["run_away","keen_eye","analytic"],"505":["illuminate","keen_eye","analytic"],"506":["vital_spirit","pickup","run_away"],"507":["intimidate","sand_rush","scrappy"],"508":["intimidate","sand_rush","scrappy"],"509":["limber","unburden","prankster"],"510":["limber","unburden","prankster"],"511":["gluttony","","overgrow"],"512":["gluttony","","overgrow"],"513":["gluttony","","blaze"],"514":["gluttony","","blaze"],"515":["gluttony","","torrent"],"516":["gluttony","","torrent"],"517":["forewarn","synchronize","telepathy"],"518":["forewarn","synchronize","telepathy"],"519":["big_pecks","super_luck","rivalry"],"520":["big_pecks","super_luck","rivalry"],"521":["big_pecks","super_luck","rivalry"],"522":["lightning_rod","motor_drive","sap_sipper"],"523":["lightning_rod","motor_drive","sap_sipper"],"524":["sturdy","weak_armor","sand_force"],"525":["sturdy","weak_armor","sand_force"],"526":["sturdy","sand_stream","sand_force"],"527":["unaware","klutz","simple"],"528":["unaware","klutz","simple"],"529":["sand_rush","sand_force","mold_breaker"],"530":["sand_rush","sand_force","mold_breaker"],"531":["healer","regenerator","klutz"],"532":["guts","sheer_force","iron_fist"],"533":["guts","sheer_force","iron_fist"],"534":["guts","sheer_force","iron_fist"],"535":["swift_swim","hydration","water_absorb"],"536":["swift_swim","hydration","water_absorb"],"537":["swift_swim","poison_touch","water_absorb"],"538":["guts","inner_focus","mold_breaker"],"539":["sturdy","inner_focus","mold_breaker"],"540":["swarm","chlorophyll","overcoat"],"541":["leaf_guard","chlorophyll","overcoat"],"542":["swarm","chlorophyll","overcoat"],"543":["poison_point","swarm","speed_boost"],"544":["poison_point","swarm","speed_boost"],"545":["poison_point","swarm","speed_boost"],"546":["prankster","infiltrator","chlorophyll"],"547":["prankster","infiltrator","chlorophyll"],"548":["chlorophyll","own_tempo","leaf_guard"],"549":["chlorophyll","own_tempo","leaf_guard"],"550":["reckless","adaptability","mold_breaker"],"551":["intimidate","moxie","anger_point"],"552":["intimidate","moxie","anger_point"],"553":["intimidate","moxie","anger_point"],"554":["hustle","","inner_focus"],"555":["sheer_force","","zen_mode"],"556":["water_absorb","chlorophyll","storm_drain"],"557":["sturdy","shell_armor","weak_armor"],"558":["sturdy","shell_armor","weak_armor"],"559":["shed_skin","moxie","intimidate"],"560":["shed_skin","moxie","intimidate"],"561":["wonder_skin","magic_guard","tinted_lens"],"562":["mummy","",""],"563":["mummy","",""],"564":["solid_rock","sturdy","swift_swim"],"565":["solid_rock","sturdy","swift_swim"],"566":["defeatist","",""],"567":["defeatist","",""],"568":["stench","sticky_hold","aftermath"],"569":["stench","weak_armor","aftermath"],"570":["illusion","",""],"571":["illusion","",""],"572":["cute_charm","technician","skill_link"],"573":["cute_charm","technician","skill_link"],"574":["frisk","competitive","shadow_tag"],"575":["frisk","competitive","shadow_tag"],"576":["frisk","competitive","shadow_tag"],"577":["overcoat","magic_guard","regenerator"],"578":["overcoat","magic_guard","regenerator"],"579":["overcoat","magic_guard","regenerator"],"580":["keen_eye","big_pecks","hydration"],"581":["keen_eye","big_pecks","hydration"],"582":["ice_body","snow_cloak","weak_armor"],"583":["ice_body","snow_cloak","weak_armor"],"584":["ice_body","snow_warning","weak_armor"],"585":["chlorophyll","sap_sipper","serene_grace"],"586":["chlorophyll","sap_sipper","serene_grace"],"587":["static","","motor_drive"],"588":["swarm","shed_skin","no_guard"],"589":["swarm","shell_armor","overcoat"],"590":["effect_spore","","regenerator"],"591":["effect_spore","","regenerator"],"592":["water_absorb","cursed_body","damp"],"593":["water_absorb","cursed_body","damp"],"594":["healer","hydration","regenerator"],"595":["compound_eyes","unnerve","swarm"],"596":["compound_eyes","unnerve","swarm"],"597":["iron_barbs","",""],"598":["iron_barbs","","anticipation"],"599":["plus","minus","clear_body"],"600":["plus","minus","clear_body"],"601":["plus","minus","clear_body"],"602":["levitate","",""],"603":["levitate","",""],"604":["levitate","",""],"605":["telepathy","synchronize","analytic"],"606":["telepathy","synchronize","analytic"],"607":["flash_fire","flame_body","infiltrator"],"608":["flash_fire","flame_body","infiltrator"],"609":["flash_fire","flame_body","infiltrator"],"610":["rivalry","mold_breaker","unnerve"],"611":["rivalry","mold_breaker","unnerve"],"612":["rivalry","mold_breaker","unnerve"],"613":["snow_cloak","slush_rush","rattled"],"614":["snow_cloak","slush_rush","swift_swim"],"615":["levitate","",""],"616":["hydration","shell_armor","overcoat"],"617":["hydration","sticky_hold","unburden"],"618":["static","limber","sand_veil"],"619":["inner_focus","regenerator","reckless"],"620":["inner_focus","regenerator","reckless"],"621":["rough_skin","sheer_force","mold_breaker"],"622":["iron_fist","klutz","no_guard"],"623":["iron_fist","klutz","no_guard"],"624":["defiant","inner_focus","pressure"],"625":["defiant","inner_focus","pressure"],"626":["reckless","sap_sipper","soundproof"],"627":["keen_eye","sheer_force","hustle"],"628":["keen_eye","sheer_force","defiant"],"629":["big_pecks","overcoat","weak_armor"],"630":["big_pecks","overcoat","weak_armor"],"631":["gluttony","flash_fire","white_smoke"],"632":["swarm","hustle","truant"],"633":["hustle","",""],"634":["hustle","",""],"635":["levitate","",""],"636":["flame_body","","swarm"],"637":["flame_body","","swarm"],"638":["justified","",""],"639":["justified","",""],"640":["justified","",""],"641":["prankster","","defiant"],"642":["prankster","","defiant"],"643":["turboblaze","",""],"644":["teravolt","",""],"645":["sand_force","","sheer_force"],"646":["pressure","",""],"647":["justified","",""],"648":["serene_grace","",""],"649":["download","",""],"650":["overgrow","","bulletproof"],"651":["overgrow","","bulletproof"],"652":["overgrow","","bulletproof"],"653":["blaze","","magician"],"654":["blaze","","magician"],"655":["blaze","","magician"],"656":["torrent","","protean"],"657":["torrent","","protean"],"658":["torrent","","protean"],"659":["pickup","cheek_pouch","huge_power"],"660":["pickup","cheek_pouch","huge_power"],"661":["big_pecks","","gale_wings"],"662":["flame_body","","gale_wings"],"663":["flame_body","","gale_wings"],"664":["shield_dust","compound_eyes","friend_guard"],"665":["shed_skin","","friend_guard"],"666":["shield_dust","compound_eyes","friend_guard"],"667":["rivalry","unnerve","moxie"],"668":["rivalry","unnerve","moxie"],"669":["flower_veil","","symbiosis"],"670":["flower_veil","","symbiosis"],"671":["flower_veil","","symbiosis"],"672":["sap_sipper","","grass_pelt"],"673":["sap_sipper","","grass_pelt"],"674":["iron_fist","mold_breaker","scrappy"],"675":["iron_fist","mold_breaker","scrappy"],"676":["fur_coat","",""],"677":["keen_eye","infiltrator","own_tempo"],"678":["keen_eye","infiltrator","prankster"],"679":["no_guard","",""],"680":["no_guard","",""],"681":["stance_change","",""],"682":["healer","","aroma_veil"],"683":["healer","","aroma_veil"],"684":["sweet_veil","","unburden"],"685":["sweet_veil","","unburden"],"686":["contrary","suction_cups","infiltrator"],"687":["contrary","suction_cups","infiltrator"],"688":["tough_claws","sniper","pickpocket"],"689":["tough_claws","sniper","pickpocket"],"690":["poison_point","poison_touch","adaptability"],"691":["poison_point","poison_touch","adaptability"],"692":["mega_launcher","",""],"693":["mega_launcher","",""],"694":["dry_skin","sand_veil","solar_power"],"695":["dry_skin","sand_veil","solar_power"],"696":["strong_jaw","","sturdy"],"697":["strong_jaw","","rock_head"],"698":["refrigerate","","snow_warning"],"699":["refrigerate","","snow_warning"],"700":["cute_charm","","pixilate"],"701":["limber","unburden","mold_breaker"],"702":["cheek_pouch","pickup","plus"],"703":["clear_body","","sturdy"],"704":["sap_sipper","hydration","gooey"],"705":["sap_sipper","hydration","gooey"],"706":["sap_sipper","hydration","gooey"],"707":["prankster","","magician"],"708":["natural_cure","frisk","harvest"],"709":["natural_cure","frisk","harvest"],"710":["pickup","frisk","insomnia"],"711":["pickup","frisk","insomnia"],"712":["own_tempo","ice_body","sturdy"],"713":["own_tempo","ice_body","sturdy"],"714":["frisk","infiltrator","telepathy"],"715":["frisk","infiltrator","telepathy"],"716":["fairy_aura","",""],"717":["dark_aura","",""],"718":["aura_break","",""],"719":["clear_body","",""],"720":["magician","",""],"721":["water_absorb","",""],"722":["overgrow","","long_reach"],"723":["overgrow","","long_reach"],"724":["overgrow","","long_reach"],"725":["blaze","","intimidate"],"726":["blaze","","intimidate"],"727":["blaze","","intimidate"],"728":["torrent","","liquid_voice"],"729":["torrent","","liquid_voice"],"730":["torrent","","liquid_voice"],"731":["keen_eye","skill_link","pickup"],"732":["keen_eye","skill_link","pickup"],"733":["keen_eye","skill_link","sheer_force"],"734":["stakeout","strong_jaw","adaptability"],"735":["stakeout","strong_jaw","adaptability"],"736":["swarm","",""],"737":["battery","",""],"738":["levitate","",""],"739":["hyper_cutter","iron_fist","anger_point"],"740":["hyper_cutter","iron_fist","anger_point"],"741":["dancer","",""],"742":["honey_gather","shield_dust","sweet_veil"],"743":["honey_gather","shield_dust","sweet_veil"],"744":["keen_eye","vital_spirit","steadfast"],"745":["keen_eye","sand_rush","steadfast"],"746":["schooling","",""],"747":["merciless","limber","regenerator"],"748":["merciless","limber","regenerator"],"749":["own_tempo","stamina","inner_focus"],"750":["own_tempo","stamina","inner_focus"],"751":["water_bubble","","water_absorb"],"752":["water_bubble","","water_absorb"],"753":["leaf_guard","","contrary"],"754":["leaf_guard","","contrary"],"755":["illuminate","effect_spore","rain_dish"],"756":["illuminate","effect_spore","rain_dish"],"757":["corrosion","","oblivious"],"758":["corrosion","","oblivious"],"759":["fluffy","klutz","cute_charm"],"760":["fluffy","klutz","unnerve"],"761":["leaf_guard","oblivious","sweet_veil"],"762":["leaf_guard","oblivious","sweet_veil"],"763":["leaf_guard","queenly_majesty","sweet_veil"],"764":["flower_veil","triage","natural_cure"],"765":["inner_focus","telepathy","symbiosis"],"766":["receiver","","defiant"],"767":["wimp_out","",""],"768":["emergency_exit","",""],"769":["water_compaction","","sand_veil"],"770":["water_compaction","","sand_veil"],"771":["innards_out","","unaware"],"772":["battle_armor","",""],"773":["rks_system","",""],"774":["shields_down","",""],"775":["comatose","",""],"776":["shell_armor","",""],"777":["iron_barbs","lightning_rod","sturdy"],"778":["disguise","",""],"779":["dazzling","strong_jaw","wonder_skin"],"780":["berserk","sap_sipper","cloud_nine"],"781":["steelworker","",""],"782":["bulletproof","soundproof","overcoat"],"783":["bulletproof","soundproof","overcoat"],"784":["bulletproof","soundproof","overcoat"],"785":["electric_surge","","telepathy"],"786":["psychic_surge","","telepathy"],"787":["grassy_surge","","telepathy"],"788":["misty_surge","","telepathy"],"789":["unaware","",""],"790":["sturdy","",""],"791":["full_metal_body","",""],"792":["shadow_shield","",""],"793":["beast_boost","",""],"794":["beast_boost","",""],"795":["beast_boost","",""],"796":["beast_boost","",""],"797":["beast_boost","",""],"798":["beast_boost","",""],"799":["beast_boost","",""],"800":["prism_armor","",""],"801":["soul_heart","",""],"802":["technician","",""],"803":["beast_boost","",""],"804":["beast_boost","",""],"805":["beast_boost","",""],"806":["beast_boost","",""],"807":["volt_absorb","",""],"808":["magnet_pull","",""],"809":["iron_fist","",""],"810":["overgrow","","grassy_surge"],"811":["overgrow","","grassy_surge"],"812":["overgrow","","grassy_surge"],"813":["blaze","","libero"],"814":["blaze","","libero"],"815":["blaze","","libero"],"816":["torrent","","sniper"],"817":["torrent","","sniper"],"818":["torrent","","sniper"],"819":["cheek_pouch","","gluttony"],"820":["cheek_pouch","","gluttony"],"821":["keen_eye","unnerve","big_pecks"],"822":["keen_eye","unnerve","big_pecks"],"823":["pressure","unnerve","mirror_armor"],"824":["swarm","compound_eyes","telepathy"],"825":["swarm","compound_eyes","telepathy"],"826":["swarm","frisk","telepathy"],"827":["run_away","unburden","stakeout"],"828":["run_away","unburden","stakeout"],"829":["cotton_down","regenerator","effect_spore"],"830":["cotton_down","regenerator","effect_spore"],"831":["fluffy","run_away","bulletproof"],"832":["fluffy","steadfast","bulletproof"],"833":["strong_jaw","shell_armor","swift_swim"],"834":["strong_jaw","shell_armor","swift_swim"],"835":["ball_fetch","","rattled"],"836":["strong_jaw","","competitive"],"837":["steam_engine","heatproof","flash_fire"],"838":["steam_engine","flame_body","flash_fire"],"839":["steam_engine","flame_body","flash_fire"],"840":["ripen","gluttony","bulletproof"],"841":["ripen","gluttony","hustle"],"842":["ripen","gluttony","thick_fat"],"843":["sand_spit","shed_skin","sand_veil"],"844":["sand_spit","shed_skin","sand_veil"],"845":["gulp_missile","",""],"846":["swift_swim","","propeller_tail"],"847":["swift_swim","","propeller_tail"],"848":["rattled","static","klutz"],"849":["punk_rock","plus","technician"],"850":["flash_fire","white_smoke","flame_body"],"851":["flash_fire","white_smoke","flame_body"],"852":["limber","","technician"],"853":["limber","","technician"],"854":["weak_armor","","cursed_body"],"855":["weak_armor","","cursed_body"],"856":["healer","anticipation","magic_bounce"],"857":["healer","anticipation","magic_bounce"],"858":["healer","anticipation","magic_bounce"],"859":["prankster","frisk","pickpocket"],"860":["prankster","frisk","pickpocket"],"861":["prankster","frisk","pickpocket"],"862":["reckless","guts","defiant"],"863":["battle_armor","tough_claws","steely_spirit"],"864":["weak_armor","","perish_body"],"865":["steadfast","","scrappy"],"866":["tangled_feet","screen_cleaner","ice_body"],"867":["wandering_spirit","",""],"868":["sweet_veil","","aroma_veil"],"869":["sweet_veil","","aroma_veil"],"870":["battle_armor","","defiant"],"871":["lightning_rod","","electric_surge"],"872":["shield_dust","","ice_scales"],"873":["shield_dust","","ice_scales"],"874":["power_spot","",""],"875":["ice_face","",""],"876":["inner_focus","synchronize","psychic_surge"],"877":["hunger_switch","",""],"878":["sheer_force","","heavy_metal"],"879":["sheer_force","","heavy_metal"],"880":["volt_absorb","hustle","sand_rush"],"881":["volt_absorb","static","slush_rush"],"882":["water_absorb","strong_jaw","sand_rush"],"883":["water_absorb","ice_body","slush_rush"],"884":["light_metal","heavy_metal","stalwart"],"885":["clear_body","infiltrator","cursed_body"],"886":["clear_body","infiltrator","cursed_body"],"887":["clear_body","infiltrator","cursed_body"],"888":["intrepid_sword","",""],"889":["dauntless_shield","",""],"890":["pressure","",""],"891":["inner_focus","",""],"892":["unseen_fist","",""],"893":["leaf_guard","",""],"894":["transistor","",""],"895":["dragons_maw","",""],"896":["chilling_neigh","",""],"897":["grim_neigh","",""],"898":["unnerve","",""],"899":["intimidate","frisk","sap_sipper"],"900":["swarm","sheer_force","sharpness"],"901":["guts","bulletproof","unnerve"],"902":["swift_swim","adaptability","mold_breaker"],"903":["pressure","unburden","poison_touch"],"904":["poison_point","swift_swim","intimidate"],"905":["cute_charm","","contrary"],"906":["overgrow","","protean"],"907":["overgrow","","protean"],"908":["overgrow","","protean"],"909":["blaze","","unaware"],"910":["blaze","","unaware"],"911":["blaze","","unaware"],"912":["torrent","","moxie"],"913":["torrent","","moxie"],"914":["torrent","","moxie"],"915":["aroma_veil","gluttony","thick_fat"],"916":["lingering_aroma","gluttony","thick_fat"],"917":["insomnia","","stakeout"],"918":["insomnia","","stakeout"],"919":["swarm","","tinted_lens"],"920":["swarm","","tinted_lens"],"921":["static","natural_cure","iron_fist"],"922":["volt_absorb","natural_cure","iron_fist"],"923":["volt_absorb","natural_cure","iron_fist"],"924":["run_away","pickup","own_tempo"],"925":["friend_guard","cheek_pouch","technician"],"926":["own_tempo","","klutz"],"927":["well_baked_body","","aroma_veil"],"928":["early_bird","","harvest"],"929":["early_bird","","harvest"],"930":["seed_sower","","harvest"],"931":["intimidate","hustle","guts"],"932":["purifying_salt","sturdy","clear_body"],"933":["purifying_salt","sturdy","clear_body"],"934":["purifying_salt","sturdy","clear_body"],"935":["flash_fire","","flame_body"],"936":["flash_fire","","weak_armor"],"937":["flash_fire","","weak_armor"],"938":["own_tempo","static","damp"],"939":["electromorphosis","static","damp"],"940":["wind_power","volt_absorb","competitive"],"941":["wind_power","volt_absorb","competitive"],"942":["intimidate","run_away","stakeout"],"943":["intimidate","guard_dog","stakeout"],"944":["unburden","pickpocket","prankster"],"945":["unburden","poison_touch","prankster"],"946":["wind_rider","","infiltrator"],"947":["wind_rider","","infiltrator"],"948":["mycelium_might","",""],"949":["mycelium_might","",""],"950":["anger_shell","shell_armor","regenerator"],"951":["chlorophyll","insomnia","klutz"],"952":["chlorophyll","insomnia","moody"],"953":["compound_eyes","","shed_skin"],"954":["synchronize","","telepathy"],"955":["anticipation","frisk","speed_boost"],"956":["opportunist","frisk","speed_boost"],"957":["mold_breaker","own_tempo","pickpocket"],"958":["mold_breaker","own_tempo","pickpocket"],"959":["mold_breaker","own_tempo","pickpocket"],"960":["gooey","rattled","sand_veil"],"961":["gooey","rattled","sand_veil"],"962":["big_pecks","keen_eye","rocky_payload"],"963":["water_veil","",""],"964":["zero_to_hero","",""],"965":["overcoat","","slow_start"],"966":["overcoat","","filter"],"967":["shed_skin","","regenerator"],"968":["earth_eater","","sand_veil"],"969":["toxic_debris","","corrosion"],"970":["toxic_debris","","corrosion"],"971":["pickup","","fluffy"],"972":["sand_rush","","fluffy"],"973":["scrappy","tangled_feet","costar"],"974":["thick_fat","snow_cloak","sheer_force"],"975":["thick_fat","slush_rush","sheer_force"],"976":["mold_breaker","","sharpness"],"977":["unaware","oblivious","water_veil"],"978":["commander","","storm_drain"],"979":["vital_spirit","inner_focus","defiant"],"980":["poison_point","water_absorb","unaware"],"981":["cud_chew","armor_tail","sap_sipper"],"982":["serene_grace","run_away","rattled"],"983":["defiant","supreme_overlord","pressure"],"984":["protosynthesis","",""],"985":["protosynthesis","",""],"986":["protosynthesis","",""],"987":["protosynthesis","",""],"988":["protosynthesis","",""],"989":["protosynthesis","",""],"990":["quark_drive","",""],"991":["quark_drive","",""],"992":["quark_drive","",""],"993":["quark_drive","",""],"994":["quark_drive","",""],"995":["quark_drive","",""],"996":["thermal_exchange","","ice_body"],"997":["thermal_exchange","","ice_body"],"998":["thermal_exchange","","ice_body"],"999":["rattled","",""],"1000":["good_as_gold","",""],"1001":["tablets_of_ruin","",""],"1002":["sword_of_ruin","",""],"1003":["vessel_of_ruin","",""],"1004":["beads_of_ruin","",""],"1005":["protosynthesis","",""],"1006":["quark_drive","",""],"1007":["orichalcum_pulse","",""],"1008":["hadron_engine","",""],"1009":["protosynthesis","",""],"1010":["quark_drive","",""],"1011":["supersweet_syrup","gluttony","sticky_hold"],"1012":["hospitality","","heatproof"],"1013":["hospitality","","heatproof"],"1014":["toxic_chain","","guard_dog"],"1015":["toxic_chain","","frisk"],"1016":["toxic_chain","","technician"],"1017":["defiant","",""],"1018":["stamina","sturdy","stalwart"],"1019":["supersweet_syrup","regenerator","sticky_hold"],"1020":["protosynthesis","",""],"1021":["protosynthesis","",""],"1022":["quark_drive","",""],"1023":["quark_drive","",""],"1024":["tera_shift","",""],"1025":["poison_puppeteer","",""],"26:alola":["surge_surfer","",""],"38:alola":["snow_cloak","","snow_warning"],"50:alola":["sand_veil","tangling_hair","sand_force"],"51:alola":["sand_veil","tangling_hair","sand_force"],"52:alola":["pickup","technician","rattled"],"52:galar":["pickup","tough_claws","unnerve"],"53:alola":["fur_coat","technician","rattled"],"88:alola":["poison_touch","gluttony","power_of_alchemy"],"89:alola":["poison_touch","gluttony","power_of_alchemy"],"79:galar":["gluttony","own_tempo","regenerator"],"80:galar":["quick_draw","own_tempo","regenerator"],"199:galar":["curious_medicine","own_tempo","regenerator"],"144:galar":["competitive","",""],"145:galar":["defiant","",""],"146:galar":["berserk","",""],"618:galar":["mimicry","",""],"58:hisui":["intimidate","flash_fire","rock_head"],"59:hisui":["intimidate","flash_fire","rock_head"],"100:hisui":["soundproof","static","aftermath"],"101:hisui":["soundproof","static","aftermath"],"157:hisui":["blaze","","frisk"],"211:hisui":["poison_point","swift_swim","intimidate"],"215:hisui":["inner_focus","keen_eye","pickpocket"],"503:hisui":["torrent","","sharpness"],"570:hisui":["illusion","",""],"571:hisui":["illusion","",""],"628:hisui":["keen_eye","sheer_force","tinted_lens"],"705:hisui":["sap_sipper","shell_armor","gooey"],"706:hisui":["sap_sipper","shell_armor","gooey"],"713:hisui":["strong_jaw","ice_body","sturdy"],"724:hisui":["overgrow","","scrappy"],"194:paldea":["poison_point","water_absorb","unaware"],"128:paldea_blaze":["intimidate","anger_point","cud_chew"],"128:paldea_aqua":["intimidate","anger_point","cud_chew"],"479:heat":["levitate","",""],"479:wash":["levitate","",""],"479:frost":["levitate","",""],"479:fan":["levitate","",""],"479:mow":["levitate","",""],"741:pompom":["dancer","",""],"741:pau":["dancer","",""],"741:sensu":["dancer","",""],"745:midnight":["keen_eye","vital_spirit","no_guard"],"745:dusk":["tough_claws","",""],"849:low_key":["punk_rock","minus","technician"],"892:rapid_strike":["unseen_fist","",""],"1017:wellspring":["water_absorb","",""],"1017:hearthflame":["mold_breaker","",""],"1017:cornerstone":["sturdy","",""],"550:blue_striped":["rock_head","adaptability","mold_breaker"],"550:white_striped":["rattled","adaptability","mold_breaker"],"902:female":["swift_swim","adaptability","mold_breaker"],"876:female":["own_tempo","synchronize","psychic_surge"],"678:female":["keen_eye","infiltrator","competitive"],"916:female":["aroma_veil","gluttony","thick_fat"],"999:roaming":["run_away","",""]};
  // END ABILITY POOLS

  // Canonical Move-Class Matchers for Specialist Abilities
  const PUNCH_RE = /(?:punch|hammer-arm|sky-uppercut|mega-punch|meteor-mash|mach-punch|bullet-punch|shadow-punch|drain-punch|focus-punch|dynamic-punch|dizzy-punch|comet-punch|fire-punch|ice-punch|thunder-punch|power-up-punch|plasma-fists|double-iron-bash|wicked-blow|surging-strikes|jet-punch|rage-fist|headlong-rush)/i;
  const BITE_RE = /(?:bite|crunch|fang|jaw-lock|fishious-rend|hyper-fang|super-fang|psychic-fangs|poison-fang|fire-fang|ice-fang|thunder-fang)/i;
  const PULSE_RE = /(?:pulse|aura-sphere|origin-pulse|terrain-pulse|heal-pulse|dragon-pulse|dark-pulse|water-pulse)/i;
  const SLASH_RE = /(?:slash|cut|blade|sword|razor|x-scissor|cross-poison|psycho-cut|aerial-ace|aqua-cutter|bitter-blade|kowtow-cleave|stone-axe|ceaseless-edge|population-bomb|tachyon-cutter|mighty-cleave|behemoth-blade|sacred-sword|secret-sword|solar-blade|leaf-blade|night-slash|air-slash)/i;
  const SOUND_RE = /(?:voice|boomburst|bug-buzz|uproar|snarl|screech|^roar$|noble-roar|^sing$|perish-song|relic-song|clanging-scales|clangorous-soul|overdrive|torch-song|alluring-voice|psychic-noise|^round$|echoed-voice|chatter|sparkling-aria|disarming-voice|parting-shot|metal-sound|supersonic|growl|howl|confide|grass-whistle|heal-bell|snore|eerie-spell)/i;
  const BALL_RE = /^(?:acid-spray|aura-sphere|barrage|beak-blast|bullet-seed|egg-bomb|electro-ball|energy-ball|focus-blast|gyro-ball|ice-ball|magnet-bomb|mist-ball|mud-bomb|octazooka|pollen-puff|pyro-ball|rock-blast|rock-wrecker|searing-shot|seed-bomb|shadow-ball|sludge-bomb|syrup-bomb|weather-ball|zap-cannon)$/i;
  const WIND_RE = /(?:wind|gust|hurricane|blizzard|twister|whirlwind|air-cutter|heat-wave|petal-blizzard|sandsear-storm|bleakwind-storm|wildbolt-storm|springtide-storm|tailwind|aeroblast)/i;
  const MULTI_HIT_RE = /(?:fury|double|triple|bullet-seed|icicle-spear|rock-blast|pin-missile|scale-shot|water-shuriken|tail-slap|bonemerang|dual-wingbeat|surging-strikes|population-bomb|arm-thrust|barrage|spike-cannon|comet-punch|bone-rush|gear-grind|dragon-darts)/i;
  const PRIORITY_RE = /(?:quick-attack|aqua-jet|bullet-punch|mach-punch|ice-shard|shadow-sneak|sucker-punch|extreme-speed|fake-out|accelerock|vacuum-wave|water-shuriken|first-impression|jet-punch|zippy-zap|grassy-glide)/i;
  const POWDER_MOVE_RE = /^(?:spore|sleep-powder|poison-powder|stun-spore|cotton-spore|rage-powder|powder|magic-powder|effect-spore)$/i;

  // Đặc tính chính thức của dạng (js/pokemon-form-data.js) khi FORM_ABILITY_MAP chưa có.
  function formDataAbility(k) {
    const fd = (typeof window !== 'undefined' ? window : globalThis).PKM_FORM_DATA;
    const slug = fd?.getAbility ? fd.getAbility(k) : null;
    return slug && ABILITY_DEFS[slug] ? slug : null;
  }

  function normalizeFormKey(dexId, formKey, megaFile) {
    const id = Number(dexId) || 0;
    if (formKey && typeof formKey === 'string') {
      const raw = formKey.trim().toLowerCase();
      const k = raw.includes(':')
        ? raw
        : raw.startsWith(`${id}_`)
          ? `${id}:${raw.slice(String(id).length + 1)}`
          : `${id}:${raw}`;
      if (FORM_ABILITY_MAP[k] || formDataAbility(k)) return k;
    }
    if (megaFile && typeof megaFile === 'string') {
      const s = megaFile.toLowerCase();
      // Tên tệp chuẩn "<dex>-<hậu tố>.png" hoặc khoá "<dex>:<hậu tố>" → khoá dạng chính xác.
      const exact = s.match(/^(\d+)[-_:]([a-z0-9_]+?)(?:\.png)?$/);
      if (exact && Number(exact[1]) === id) {
        const k = `${id}:${exact[2]}`;
        if (FORM_ABILITY_MAP[k] || formDataAbility(k)) return k;
      }
      if (s.includes('mega-x') || s.includes('mega_x')) return `${id}:mega_x`;
      if (s.includes('mega-y') || s.includes('mega_y')) return `${id}:mega_y`;
      if (s.includes('mega-z') || s.includes('mega_z')) return `${id}:mega_z`;
      if (s.includes('primal')) return `${id}:primal`;
      if (s.includes('origin')) return `${id}:origin`;
      if (s.includes('therian')) return `${id}:therian`;
      if (s.includes('galar')) return `${id}:galar`;
      if (s.includes('sky')) return `${id}:sky`;
      if (s.includes('unbound')) return `${id}:unbound`;
      if (s.includes('complete')) return `${id}:complete`;
      if (s.includes('ultra')) return `${id}:ultra`;
      if (s.includes('ice_rider') || s.includes('ice-rider')) return `${id}:ice_rider`;
      if (s.includes('shadow_rider') || s.includes('shadow-rider')) return `${id}:shadow_rider`;
      if (s.includes('shadow')) return `${id}:shadow`;
      if (s.includes('crowned')) return `${id}:crowned`;
      if (s.includes('hero')) return `${id}:hero`;
      if (s.includes('alola')) return `${id}:alola`;
      if (s.includes('hisui')) return `${id}:hisui`;
      if (s.includes('paldea_blaze') || s.includes('paldea-blaze')) return `${id}:paldea_blaze`;
      if (s.includes('midnight')) return `${id}:midnight`;
      if (s.includes('overdrive')) return `${id}:overdrive`;
      if (s.includes('attack')) return `${id}:attack`;
      if (s.includes('defense')) return `${id}:defense`;
      if (s.includes('speed')) return `${id}:speed`;
      if (s.includes('10percent') || s.includes('-10.')) return `${id}:10`;
      if (s.includes('-core') || s.includes('core.')) return `${id}:core`;
      if (s.includes('black')) return `${id}:black`;
      if (s.includes('white')) return `${id}:white`;
      if (s.includes('mega')) return `${id}:mega`;
    }
    return null;
  }

  // Ô đặc tính của TỪNG cá thể (mon.abilitySlot): 0 = ô 1, 1 = ô 2, 'h' = đặc tính ẩn. Mỗi PKM mới bốc ô lúc sinh ra
  // (rollAbilitySlot: ẩn 10%, còn lại chia đều ô 1 / ô 2), giữ ô khi tiến hoá như game chính thức. Loài không có ô 2 / ô ẩn
  // → dùng ô 1. PKM cũ không có ô → đặc tính mặc định của loài (SPECIES_ABILITY_MAP). Mega / biến hình / hợp thể không có
  // bảng ô → luôn dùng đặc tính cố định của dạng.
  const HIDDEN_ABILITY_RATE = 0.1;
  function normAbilitySlot(slot) {
    if (slot === 'h' || slot === 'H') return 'h';
    if (slot === null || slot === undefined || slot === '') return null;
    const n = Number(slot);
    return n === 0 || n === 1 ? n : null;
  }
  function rollAbilitySlot(random = Math.random) {
    if (random() < HIDDEN_ABILITY_RATE) return 'h';
    return random() < 0.5 ? 0 : 1;
  }
  function isCosmeticForm(k) {
    const fd = (typeof window !== 'undefined' ? window : globalThis).PKM_FORM_DATA;
    return Boolean(k && fd?.kindOf && fd.kindOf(k) === 'cosmetic');
  }
  // Bảng ô đặc tính của loài / dạng: [ô 1, ô 2, ô ẩn] ('' = không có). null = dạng có đặc tính cố định.
  function getAbilityPool(dexId, formKey = null, megaFile = null) {
    const id = Number(dexId) || 0;
    if (megaFile) return null;
    const raw = typeof formKey === 'string' ? formKey.trim().toLowerCase() : '';
    const fk = raw ? (raw.includes(':') ? raw : `${id}:${raw}`) : '';
    if (fk && ABILITY_POOLS[fk]) return [...ABILITY_POOLS[fk]];
    if (fk && !isCosmeticForm(fk) && (FORM_ABILITY_MAP[fk] || formDataAbility(fk))) return null;
    return ABILITY_POOLS[String(id)] ? [...ABILITY_POOLS[String(id)]] : null;
  }
  function pickPoolAbility(pool, slot) {
    if (!pool) return null;
    const s = slot === 'h' ? pool[2] : (slot === 1 ? pool[1] : pool[0]);
    return s || pool[0] || null;
  }

  function resolve(dexId, formKey = null, megaFile = null, abilitySlot = null) {
    const id = Number(dexId) || 25;
    const slot = normAbilitySlot(abilitySlot);
    if (slot !== null) {
      const picked = pickPoolAbility(getAbilityPool(id, formKey, megaFile), slot);
      if (picked && ABILITY_DEFS[picked]) return { ...ABILITY_DEFS[picked] };
    }
    const fk = normalizeFormKey(id, formKey, megaFile);
    const slug = (fk && (FORM_ABILITY_MAP[fk] || formDataAbility(fk))) || SPECIES_ABILITY_MAP[String(id)] || 'pressure';
    const def = ABILITY_DEFS[slug] || ABILITY_DEFS.pressure;
    return { ...def };
  }

  function getById(slug) {
    return ABILITY_DEFS[slug] ? { ...ABILITY_DEFS[slug] } : null;
  }

  function getMech(fighter) {
    if (!fighter) return {};
    const m = fighter.passiveAbility?.m;
    if (!m) return {};
    if ((fighter.gastroAcid || fighter.abilitySuppressed) && !m.unbreakable) return {};
    return m;
  }

  function getOppHealMul(engine, fighter) {
    if (!engine || !fighter) return 1.0;
    const foes = typeof engine.getEnemyFighters === 'function'
      ? engine.getEnemyFighters(fighter)
      : Object.values(engine.fighters || {}).filter((x) => x && x !== fighter && x.side !== fighter.side && (!fighter.teamId || x.teamId !== fighter.teamId));
    let mul = 1.0;
    for (const foe of foes) {
      if (!foe || foe.hp <= 0 || foe.state === 'KO') continue;
      const om = getMech(foe);
      if (om.oppHealMul && om.oppHealMul < mul) mul = om.oppHealMul;
    }
    return mul;
  }

  function computeAbilityHeal(engine, fighter, rawHeal) {
    if (!fighter || fighter.hp <= 0 || fighter.state === 'KO') return 0;
    if ((fighter.healBlockTimer || 0) > 0) return 0;
    const oppMul = getOppHealMul(engine, fighter);
    return Math.max(1, Math.round((Number(rawHeal) || 0) * oppMul));
  }

  function markTriggered(engine, fighter, colorHex = '#facc15') {
    if (!fighter || !fighter.passiveAbility) return;
    fighter.abilityFlashTimer = 1.65;
    fighter.abilityFlashColor = colorHex || '#facc15';
    const now = engine?.elapsed || 0;
    if (now - (fighter._lastAbFlashHudAt || -99) > 0.25) {
      fighter._lastAbFlashHudAt = now;
      engine?.callbacks?.onHpUpdate?.(engine.getHudSnapshot());
    }
  }

  function isWeatherSuppressed(engine) {
    if (!engine?.fighters) return false;
    const fighters = typeof engine.getAllFighters === 'function'
      ? engine.getAllFighters()
      : Object.values(engine.fighters);
    return fighters.some((f) => f && f.hp > 0 && f.state !== 'KO' && Boolean(getMech(f).ignoreWeather));
  }

  function getEffectiveWeather(engine) {
    if (!engine?.activeWeather?.kind) return null;
    return isWeatherSuppressed(engine) ? null : engine.activeWeather.kind;
  }

  function getEvasionBonus(engine, fighter) {
    if (!fighter) return 0;
    const fm = getMech(fighter);
    let bonus = 0;
    if (fm.evasionBonus) {
      // Illusion evasion applies while the veil is intact
      if (fighter.passiveAbility?.id !== 'illusion' || !fighter.illusionBroken) {
        bonus += fm.evasionBonus;
      }
    }
    const wk = getEffectiveWeather(engine);
    if (fm.weatherEvasion && wk && wk === fm.weatherEvasion[0]) {
      bonus += fm.weatherEvasion[1];
    }
    return Math.min(0.22, bonus);
  }

  function scaleBuffDelta(engine, fighter, delta) {
    if (!fighter || !delta) return delta;
    if (getMech(fighter).simple) {
      markTriggered(engine, fighter, '#38bdf8');
      return delta > 0 ? delta * 1.35 : delta * 1.20;
    }
    return delta;
  }

  function ignoresDefenderAbility(attacker, defender) {
    const am = getMech(attacker);
    const dm = getMech(defender);
    return Boolean(am.moldBreaker && !dm.unbreakable);
  }

  function isGrounded(fighter, gravityActive) {
    if (!fighter) return true;
    if (gravityActive || (fighter.groundedTimer || 0) > 0) return true;
    if (fighter.isFlyer || (fighter.types || []).includes('flying')) return false;
    if (getMech(fighter).levitate) return false;
    return true;
  }

  function getHighestStatKey(fighter) {
    const st = fighter?.stats || { atk: 80, def: 80, spa: 80, spd: 80, spe: 80 };
    let best = 'atk';
    let bestVal = Number(st.atk) || 0;
    for (const k of ['def', 'spa', 'spd', 'spe']) {
      const v = Number(st[k]) || 0;
      if (v > bestVal) {
        bestVal = v;
        best = k;
      }
    }
    return best;
  }

  function applyStatBoost(fighter, statKey, mul, duration = 12.0, engine = null) {
    if (!fighter) return;
    let effMul = mul;
    if (getMech(fighter).simple && effMul > 1.0) {
      effMul = 1.0 + (effMul - 1.0) * 1.35;
      if (engine) markTriggered(engine, fighter, '#38bdf8');
    }
    if (statKey === 'atk' || statKey === 'both') {
      fighter.atkBuffMul = Math.min(1.85, (fighter.atkBuffMul || 1.0) * effMul);
    }
    if (statKey === 'spa' || statKey === 'both') {
      fighter.spaBuffMul = Math.min(1.85, (fighter.spaBuffMul || 1.0) * effMul);
    }
    if (statKey === 'def') {
      fighter.defBuffMul = Math.min(1.85, (fighter.defBuffMul || 1.0) * effMul);
    }
    if (statKey === 'spd') {
      fighter.spdBuffMul = Math.min(1.85, (fighter.spdBuffMul || 1.0) * effMul);
    }
    if (statKey === 'spe') {
      fighter.speedBuffMul = Math.min(1.95, Math.max(1.0, fighter.speedBuffMul || 1.0) * effMul);
      fighter.speedBuffTimer = Math.max(fighter.speedBuffTimer || 0, duration);
    }
    fighter.buffTimer = Math.max(fighter.buffTimer || 0, duration);
  }

  function applyStatDrop(engine, source, target, statKey, mul, label) {
    if (!target || target.hp <= 0) return false;
    const tm = getMech(target);
    const ignore = source && ignoresDefenderAbility(source, target);

    if (source && source !== target && (target.safeguardTimer || 0) > 0) {
      engine.callbacks?.onFloatingText?.(target.side, '🛡️ KẾT GIỚI KHÁNG GIẢM CHỈ SỐ!', 'dodge', engine.projectWorldToStage(target.pos, 1.20));
      return false;
    }

    if (!ignore && tm.contrary) {
      const invMul = 1.0 + Math.max(0.22, 1.0 - mul);
      applyStatBoost(target, statKey, invMul, 11.0, engine);
      markTriggered(engine, target, '#c084fc');
      engine.callbacks?.onFloatingText?.(target.side, `🔄 NGHỊCH ĐẢO: TĂNG +${Math.round((invMul - 1) * 100)}%!`, 'cheer', engine.projectWorldToStage(target.pos, 1.24));
      return false;
    }
    if (!ignore && tm.mirrorArmor && source && source.hp > 0 && source !== target) {
      markTriggered(engine, target, '#38bdf8');
      applyStatDrop(engine, null, source, statKey, mul, '🪞 GIÁP GƯƠNG PHẢN');
      engine.callbacks?.onFloatingText?.(target.side, '🪞 GIÁP GƯƠNG PHẢN GIẢM CHỈ SỐ!', 'super', engine.projectWorldToStage(target.pos, 1.24));
      return false;
    }
    if (!ignore && tm.immuneStatDrop && source !== target) {
      markTriggered(engine, target, '#94a3b8');
      engine.callbacks?.onFloatingText?.(target.side, `${target.passiveAbility.icon} ${target.passiveAbility.nameVi} KHÁNG GIẢM!`, 'dodge', engine.projectWorldToStage(target.pos, 1.20));
      return false;
    }

    let effDrop = mul;
    if (!ignore && tm.simple && effDrop < 1.0) {
      effDrop = Math.max(0.65, 1.0 - (1.0 - effDrop) * 1.20);
      markTriggered(engine, target, '#f97316');
    }

    if (statKey === 'atk') target.atkBuffMul = Math.max(0.65, (target.atkBuffMul || 1.0) * effDrop);
    else if (statKey === 'spa') target.spaBuffMul = Math.max(0.65, (target.spaBuffMul || 1.0) * effDrop);
    else if (statKey === 'def') target.defBuffMul = Math.max(0.65, (target.defBuffMul || 1.0) * effDrop);
    else if (statKey === 'spd') target.spdBuffMul = Math.max(0.65, (target.spdBuffMul || 1.0) * effDrop);
    else if (statKey === 'spe') {
      target.speedBuffMul = Math.max(0.68, (target.speedBuffMul || 1.0) * effDrop);
      target.speedBuffTimer = Math.max(target.speedBuffTimer || 0, 9.5);
    }
    if (statKey !== 'spe') {
      target.buffTimer = Math.max(target.buffTimer || 0, 10.0);
    }

    if (label && source) {
      engine.callbacks?.onFloatingText?.(source.side, label, 'super', engine.projectWorldToStage(source.pos, 1.22));
    }

    // Defiant / Competitive / Guard Dog counter-boost (triggered by opponent stat drop)!
    if (!ignore && tm.defiant && source !== target) {
      const bKey = tm.defiant;
      applyStatBoost(target, bKey, 1.25, 12.0, engine);
      markTriggered(engine, target, '#f97316');
      engine.spawnSummonBurst?.(target.pos, 0xf97316, 0.85);
      engine.callbacks?.onFloatingText?.(
        target.side,
        `${target.passiveAbility.icon} ${target.passiveAbility.nameVi}: +25% ${bKey === 'spa' ? 'CÔNG PHÉP' : 'CÔNG'}!`,
        'ultimate',
        engine.projectWorldToStage(target.pos, 1.30)
      );
    }
    return true;
  }

  // ---------------------------------------------------------------------------
  // 1. Entry Trigger (on duel start & on switch-in)
  // ---------------------------------------------------------------------------
  function applyEntry(engine, fighter, opp) {
    if (!fighter || fighter.hp <= 0 || !fighter.passiveAbility) return;
    let ab = fighter.passiveAbility;
    let m = ab.m || {};
    const pos = engine.projectWorldToStage(fighter.pos, 1.22);

    // Reset per-switch-in flags
    fighter.disguiseBroken = false;
    fighter.iceFaceBroken = false;
    fighter.illusionActive = false;
    fighter.illusionBroken = false;
    fighter.perishBodyTriggered = false;
    fighter.perishCountdown = 0;
    fighter.perishLastAnnounced = 0;
    fighter.abilityTrappedTimer = 0;
    fighter.abilityFlashTimer = 0;
    fighter.abilityClutchHealUsed = false;
    fighter.abilityBerserkUsed = false;
    fighter.abilityPowerConstructUsed = false;
    fighter.abilityFirstHitUsed = false;
    fighter.abilityChargeNext = 1.0;
    fighter.lastMummyDropAt = -99;
    fighter.slowStartTimer = m.slowStart ? 7.0 : 0;
    fighter.slowStartAwakened = false;
    fighter.enteredAt = engine.elapsed || 0;

    // Trace copies opponent's ability on entry
    if (m.entryTrace && opp?.passiveAbility && !opp.passiveAbility.m?.entryTrace) {
      fighter.passiveAbility = { ...opp.passiveAbility };
      ab = fighter.passiveAbility;
      m = ab.m || {};
      markTriggered(engine, fighter, '#38bdf8');
      engine.callbacks?.onFloatingText?.(fighter.side, `🔍 SAO CHÉP: ${ab.icon} ${ab.nameVi}!`, 'cheer', pos);
    }

    // Imposter (Ditto): true 3D Transform into opponent with balanced HP!
    if (m.imposter && opp && opp.hp > 0 && !fighter.transformed && opp.dexId !== fighter.dexId) {
      markTriggered(engine, fighter, '#c084fc');
      if (typeof engine.triggerImposterTransform === 'function') {
        engine.triggerImposterTransform(fighter, opp);
        return;
      }
    }

    // Illusion (Zoroark): enters veiled as translucent phantom until first hit/attack!
    if (ab.id === 'illusion' && !fighter.illusionBroken) {
      fighter.illusionActive = true;
      engine.setIllusionVisual?.(fighter, true);
      markTriggered(engine, fighter, '#a855f7');
      engine.callbacks?.onFloatingText?.(fighter.side, '🦊 ẢO ẢNH ẨN THÂN!', 'cheer', pos);
    }

    // Air Lock / Cloud Nine suppresses weather effects on entry
    if (m.ignoreWeather) {
      markTriggered(engine, fighter, '#38bdf8');
      engine.spawnSummonBurst?.(fighter.pos, 0x38bdf8, 0.88);
      engine.callbacks?.onFloatingText?.(fighter.side, ab.id === 'delta_stream'
        ? `${ab.icon} ${ab.nameVi}: GIÓ MẠNH, KHÓA THỜI TIẾT!`
        : `${ab.icon} ${ab.nameVi}: KHÓA THỜI TIẾT!`, 'ultimate', pos);
      // Ẩn ngay biểu tượng thời tiết trên HUD (hình ảnh thời tiết tự tắt trong updateArenaWeather).
      if (engine.activeWeather) engine.callbacks?.onFieldUpdate?.(engine.getWeatherSnapshot?.() ?? null);
    }

    // Weather / Terrain setters
    if (m.entryWeather && typeof engine.setArenaWeather === 'function') {
      engine.setArenaWeather(m.entryWeather, fighter.side);
      markTriggered(engine, fighter, '#facc15');
      engine.callbacks?.onFloatingText?.(fighter.side, `${ab.icon} ${ab.nameVi}!`, 'super', pos);
    }

    // Opponent stat drop on entry (Intimidate)
    if (m.entryOppStat && opp && opp.hp > 0) {
      const [sk, mul] = m.entryOppStat;
      const pct = Math.round((1 - mul) * 100);
      const statLbl = sk === 'atk' ? 'CÔNG' : sk === 'spa' ? 'CÔNG PHÉP' : sk === 'def' ? 'THỦ' : 'THỦ PHÉP';
      markTriggered(engine, fighter, '#f97316');
      engine.spawnSummonBurst?.(fighter.pos, 0xf97316, 0.80);
      applyStatDrop(engine, fighter, opp, sk, mul, `${ab.icon} ${ab.nameVi}: -${pct}% ${statLbl} ĐỐI THỦ!`);
    }

    // Permanent Treasures of Ruin Battlefield Aura (±22% direct combat aura)
    if (m.ruinAura) {
      const auraLabels = {
        def: '+22% ST VẬT LÝ!',
        spd: '+22% ST PHÉP!',
        atk: '-22% ST VẬT LÝ NHẬN!',
        spa: '-22% ST PHÉP NHẬN!',
      };
      markTriggered(engine, fighter, '#a855f7');
      engine.spawnSummonBurst?.(fighter.pos, 0xa855f7, 0.92);
      engine.callbacks?.onFloatingText?.(
        fighter.side,
        `${ab.icon} ${ab.nameVi}: ${auraLabels[m.ruinAura] || 'HÀO QUANG DIỆT VONG!'}`,
        'ultimate',
        pos
      );
    }

    // Opponent spatial trap + speed slow on entry (Shadow Tag / Arena Trap / Magnet Pull / Supersweet Syrup)
    if (m.entryOppSlow && opp && opp.hp > 0) {
      const isArenaTrap = ab.id === 'arena_trap';
      const isShadowTag = ab.id === 'shadow_tag';
      const canTrap = isArenaTrap
        ? isGrounded(opp, (engine.gravityTimer || 0) > 0)
        : isShadowTag
          ? !(opp.types || []).includes('ghost')
          : true;
      if (canTrap) {
        const trapDur = ab.id === 'supersweet_syrup' ? 8.0 : 7.5;
        opp.abilitySlowMul = Math.min(opp.abilitySlowMul || 1.0, m.entryOppSlow);
        opp.abilitySlowTimer = Math.max(opp.abilitySlowTimer || 0, trapDur);
        markTriggered(engine, fighter, isShadowTag ? '#a855f7' : '#d97706');
        if (isShadowTag || isArenaTrap) {
          engine.applyAbilityTrapRing?.(fighter, opp, isShadowTag ? 'shadow' : 'earth', trapDur);
        }
        engine.callbacks?.onFloatingText?.(fighter.side, `${ab.icon} ${ab.nameVi}: KHÓA CHÂN ĐỐI THỦ!`, 'super', pos);
      }
    }
    if (ab.id === 'magnet_pull' && opp && opp.hp > 0 && (opp.types || []).includes('steel')) {
      opp.abilitySlowMul = Math.min(opp.abilitySlowMul || 1.0, 0.84);
      opp.abilitySlowTimer = Math.max(opp.abilitySlowTimer || 0, 7.5);
      markTriggered(engine, fighter, '#38bdf8');
      engine.applyAbilityTrapRing?.(fighter, opp, 'magnet', 7.5);
      engine.callbacks?.onFloatingText?.(fighter.side, '🧲 LỰC HÚT TỪ TRƯỜNG KHÓA HỆ THÉP!', 'super', pos);
    }

    // Self entry stat boost (Intrepid Sword, Dauntless Shield, Embody Aspect, Costar)
    if (m.entrySelfStat) {
      const [sk, mul] = m.entrySelfStat;
      applyStatBoost(fighter, sk, mul, 14.0, engine);
      markTriggered(engine, fighter, '#38bdf8');
      engine.spawnSummonBurst?.(fighter.pos, fighter.typeColor || 0x38bdf8, 0.85);
      const statLbl = sk === 'atk' ? 'CÔNG' : sk === 'def' ? 'THỦ' : 'CHỈ SỐ';
      engine.callbacks?.onFloatingText?.(fighter.side, `${ab.icon} ${ab.nameVi} (+${Math.round((mul - 1) * 100)}% ${statLbl})!`, 'cheer', pos);
    }

    // Costar: copy positive stat buffs from opponent on entry (capped at 1.60x)
    if (m.entryCopyOppBuffs && opp && opp.hp > 0) {
      let copiedAny = false;
      for (const bk of ['atkBuffMul', 'spaBuffMul', 'defBuffMul', 'spdBuffMul']) {
        const ov = Number(opp[bk]) || 1.0;
        if (ov > 1.05) {
          fighter[bk] = Math.max(fighter[bk] || 1.0, Math.min(1.60, ov));
          copiedAny = true;
        }
      }
      const oppSpd = Number(opp.speedBuffMul) || 1.0;
      if (oppSpd > 1.05) {
        fighter.speedBuffMul = Math.max(fighter.speedBuffMul || 1.0, Math.min(1.60, oppSpd));
        fighter.speedBuffTimer = Math.max(fighter.speedBuffTimer || 0, 10.0);
        copiedAny = true;
      }
      if (copiedAny) {
        fighter.buffTimer = Math.max(fighter.buffTimer || 0, 11.0);
        markTriggered(engine, fighter, '#f472b6');
        engine.callbacks?.onFloatingText?.(fighter.side, `${ab.icon} ĐỒNG DIỄN SAO CHÉP BUFF!`, 'cheer', pos);
      }
    }

    // Hospitality: heal missing HP on self & living allies upon entry
    if (m.entryHealPct) {
      const healTargets = [fighter, ...(typeof engine.getLivingAllies === 'function' ? engine.getLivingAllies(fighter) : [])];
      let healedAny = false;
      for (const ht of healTargets) {
        if (!ht || ht.hp <= 0 || ht.hp >= ht.maxHp) continue;
        const heal = computeAbilityHeal(engine, ht, Math.max(10, Math.round(ht.maxHp * m.entryHealPct)));
        if (heal <= 0) continue;
        const before = ht.hp;
        ht.hp = Math.min(ht.maxHp, ht.hp + heal);
        if (ht.hp > before) {
          healedAny = true;
          engine.callbacks?.onFloatingText?.(ht.side, `${ab.icon} +${ht.hp - before} HP`, 'cheer', engine.projectWorldToStage(ht.pos, 1.15));
        }
      }
      if (healedAny) {
        markTriggered(engine, fighter, '#4ade80');
        engine.spawnSummonBurst?.(fighter.pos, 0x4ade80, 0.80);
        engine.callbacks?.onHpUpdate?.(engine.getHudSnapshot());
      }
    }

    // Download (boost Atk or SpA based on opponent's lower defense)
    if (m.entryDownload && opp) {
      const oppDef = opp.stats?.def || 80;
      const oppSpd = opp.stats?.spd || 80;
      const pick = oppDef <= oppSpd ? 'atk' : 'spa';
      applyStatBoost(fighter, pick, m.entryDownload, 14.0, engine);
      markTriggered(engine, fighter, '#38bdf8');
      engine.callbacks?.onFloatingText?.(fighter.side, `💾 TẢI DỮ LIỆU (+18% ${pick === 'atk' ? 'CÔNG' : 'CÔNG PHÉP'})!`, 'cheer', pos);
    }

    // Protosynthesis / Quark Drive (boost highest base stat)
    if (m.entryHighestStat) {
      const best = getHighestStatKey(fighter);
      const activeWk = getEffectiveWeather(engine);
      const activeTk = engine.activeTerrain?.kind;
      const mul = (m.weatherBonus && (activeWk === m.weatherBonus || activeTk === m.weatherBonus)) ? m.entryHighestStat + 0.08 : m.entryHighestStat;
      applyStatBoost(fighter, best, mul, 16.0, engine);
      markTriggered(engine, fighter, '#facc15');
      engine.spawnSummonBurst?.(fighter.pos, fighter.typeColor || 0xfacc15, 0.88);
      engine.callbacks?.onFloatingText?.(fighter.side, `${ab.icon} ${ab.nameVi} (+${Math.round((mul - 1) * 100)}% ${best.toUpperCase()})!`, 'cheer', pos);
    }

    // Screen Cleaner
    if (m.entryBreakScreens && opp && (opp.screenTimer || 0) > 0) {
      opp.screenTimer = 0.05;
      markTriggered(engine, fighter, '#38bdf8');
      engine.callbacks?.onFloatingText?.(fighter.side, '🧹 PHÁ KHIÊN TƯỜNG ĐỐI THỦ!', 'super', pos);
    }

    // Curious Medicine
    if (m.entryWipeOppBuffs && opp) {
      opp.atkBuffMul = Math.min(1.0, opp.atkBuffMul || 1.0);
      opp.spaBuffMul = Math.min(1.0, opp.spaBuffMul || 1.0);
      opp.defBuffMul = Math.min(1.0, opp.defBuffMul || 1.0);
      opp.spdBuffMul = Math.min(1.0, opp.spdBuffMul || 1.0);
      opp.speedBuffMul = Math.min(1.0, opp.speedBuffMul || 1.0);
      opp.tailwindTimer = 0;
      opp.critBuffTimer = 0;
      opp.accBuffTimer = 0;
      markTriggered(engine, fighter, '#a855f7');
      engine.callbacks?.onFloatingText?.(fighter.side, '🧪 DƯỢC PHẨM XÓA BUFF ĐỐI THỦ!', 'super', pos);
    }

    // Signature entry announcements (Disguise, Ice Face, Wonder Guard, Slow Start, Delta Stream)
    if (m.disguise) {
      markTriggered(engine, fighter, '#a855f7');
      engine.callbacks?.onFloatingText?.(fighter.side, '👻 LỚP NGỤY TRANG SẴN SÀNG!', 'cheer', pos);
    } else if (m.iceFace) {
      markTriggered(engine, fighter, '#7dd3fc');
      engine.callbacks?.onFloatingText?.(fighter.side, '🧊 MẶT NẠ BĂNG BẢO VỆ!', 'cheer', pos);
    } else if (m.wonderGuard) {
      markTriggered(engine, fighter, '#facc15');
      engine.callbacks?.onFloatingText?.(fighter.side, '👻 KÌ DIỆU THỦ (CHỈ SỢ KHẮC HỆ)!', 'ultimate', pos);
    } else if (m.slowStart) {
      markTriggered(engine, fighter, '#f59e0b');
      engine.callbacks?.onFloatingText?.(fighter.side, '🗿 KHỞI ĐỘNG CHẬM (7s THỨC TỈNH)!', 'dodge', pos);
    } else if (m.removeFlyingWeakness) {
      markTriggered(engine, fighter, '#4ade80');
      engine.callbacks?.onFloatingText?.(fighter.side, '🐉 LUỒNG KHÍ DELTA HỘ THÂN!', 'ultimate', pos);
    }
  }

  // ---------------------------------------------------------------------------
  // 2. Dynamic Move Type Resolution (Protean/Libero, -ate abilities, Normalize)
  // ---------------------------------------------------------------------------
  function resolveMoveType(engine, attacker, moveId, baseType) {
    const am = getMech(attacker);
    let moveType = baseType || 'normal';
    let bonusMul = 1.0;

    if (am.ateType && moveType === 'normal') {
      moveType = am.ateType;
      bonusMul *= am.ateMul || 1.20;
    } else if (am.liquidVoice && SOUND_RE.test(moveId)) {
      moveType = 'water';
      bonusMul *= am.liquidVoice || 1.15;
    } else if (am.normalize) {
      moveType = 'normal';
      bonusMul *= am.normalize || 1.20;
    }

    if (am.protean && moveType && (!attacker.types || attacker.types[0] !== moveType || attacker.types.length !== 1)) {
      attacker.types = [moveType];
      if (engine.elapsed - (attacker.lastProteanMsgAt || -99) > 3.5) {
        attacker.lastProteanMsgAt = engine.elapsed;
        engine.callbacks?.onFloatingText?.(
          attacker.side,
          `${attacker.passiveAbility.icon} ${attacker.passiveAbility.nameVi} → ${moveType.toUpperCase()}!`,
          'cheer',
          engine.projectWorldToStage(attacker.pos, 1.16)
        );
      }
    }

    return { moveType, bonusMul };
  }

  // ---------------------------------------------------------------------------
  // 3. Pre-Hit Immunity / Absorption / Disguise / Ice Face Check
  // Returns true if the incoming hit was completely absorbed/negated!
  // ---------------------------------------------------------------------------
  function checkPreHitImmunity(engine, attacker, defender, ctx) {
    const {
      moveId, moveType, isPhysical, castId, hitId, isBeamClashLoss,
      typeImmune = false, isSelfDestruct = false, piercesSubstitute = false,
    } = ctx;
    if (isBeamClashLoss) return false;
    if (ignoresDefenderAbility(attacker, defender)) return false;

    const dm = getMech(defender);
    const ab = defender.passiveAbility;
    if (!ab) return false;

    // 0. Damp (blocks Self-Destruct / Explosion / Misty Explosion / Final Gambit)
    if (dm.blockSelfDestruct && isSelfDestruct) {
      markTriggered(engine, defender, '#38bdf8');
      engine.vfxAdapter?.emitBattleEvent?.({ castId, attackerSide: attacker.side, targetSide: defender.side, kind: 'immune', hitId });
      engine.spawnSummonBurst?.(defender.pos, 0x38bdf8, 0.92);
      engine.callbacks?.onFloatingText?.(defender.side, `${ab.icon} ${ab.nameVi} CHẶN TỰ NỔ!`, 'ultimate', engine.projectWorldToStage(defender.pos, 1.22));
      engine.callbacks?.onHpUpdate?.(engine.getHudSnapshot());
      return true;
    }

    const subShielded = (defender.substituteHp || 0) > 0 && !piercesSubstitute;

    // 1. Disguise (blocks 1st non-immune hit, takes 8% chip + dramatic micro hit-stop!)
    if (!typeImmune && !subShielded && dm.disguise && !defender.disguiseBroken) {
      defender.disguiseBroken = true;
      const chip = Math.max(1, Math.round(defender.maxHp * 0.08));
      defender.hp = Math.max(1, defender.hp - chip);
      markTriggered(engine, defender, '#a855f7');
      engine.triggerAbilityMicroHitStop?.(0.14, 0.28);
      engine.vfxAdapter?.emitBattleEvent?.({ castId, attackerSide: attacker.side, targetSide: defender.side, kind: 'blocked', hitId });
      engine.spawnSummonBurst?.(defender.pos, 0xa855f7, 1.05);
      engine.callbacks?.onFloatingText?.(defender.side, `👻 VỠ NGỤY TRANG (CHẶN ĐÒN -${chip})!`, 'ultimate', engine.projectWorldToStage(defender.pos, 1.24));
      engine.callbacks?.onHpUpdate?.(engine.getHudSnapshot());
      return true;
    }

    // 2. Ice Face (blocks 1st non-immune physical hit + dramatic micro hit-stop!)
    if (!typeImmune && !subShielded && dm.iceFace && !defender.iceFaceBroken && isPhysical) {
      defender.iceFaceBroken = true;
      markTriggered(engine, defender, '#7dd3fc');
      engine.triggerAbilityMicroHitStop?.(0.14, 0.28);
      engine.vfxAdapter?.emitBattleEvent?.({ castId, attackerSide: attacker.side, targetSide: defender.side, kind: 'blocked', hitId });
      engine.spawnSummonBurst?.(defender.pos, 0x7dd3fc, 1.05);
      engine.callbacks?.onFloatingText?.(defender.side, '🧊 VỠ MẶT NẠ BĂNG (CHẶN ĐÒN VẬT LÝ)!', 'ultimate', engine.projectWorldToStage(defender.pos, 1.24));
      engine.callbacks?.onHpUpdate?.(engine.getHudSnapshot());
      return true;
    }

    // 3. Primal Weather extreme immunity (Desolate Land / Primordial Sea — suppressed by Air Lock / Cloud Nine!)
    if (dm.immuneType && moveType === dm.immuneType && !isWeatherSuppressed(engine)) {
      markTriggered(engine, defender, moveType === 'water' ? '#f97316' : '#38bdf8');
      engine.vfxAdapter?.emitBattleEvent?.({ castId, attackerSide: attacker.side, targetSide: defender.side, kind: 'immune', hitId });
      engine.spawnSummonBurst?.(defender.pos, moveType === 'water' ? 0xf97316 : 0x38bdf8, 0.95);
      engine.callbacks?.onFloatingText?.(defender.side, dm.immuneMsg || `${ab.icon} ${ab.nameVi} MIỄN NHIỄM!`, 'ultimate', engine.projectWorldToStage(defender.pos, 1.22));
      engine.callbacks?.onHpUpdate?.(engine.getHudSnapshot());
      return true;
    }

    // 4. Elemental Absorption (Flash Fire, Well-Baked Body, Water/Volt Absorb, Dry Skin, Storm Drain, Lightning Rod, Motor Drive, Sap Sipper, Earth Eater)
    if (dm.absorbType && moveType === dm.absorbType) {
      const eff = dm.absorbEffect;
      markTriggered(engine, defender, eff === 'heal' ? '#4ade80' : '#facc15');
      if (eff === 'heal') {
        const heal = computeAbilityHeal(engine, defender, Math.max(18, Math.round(defender.maxHp * 0.18)));
        if (heal > 0) {
          defender.hp = Math.min(defender.maxHp, defender.hp + heal);
          engine.vfxAdapter?.emitBattleEvent?.({ castId, attackerSide: attacker.side, targetSide: defender.side, kind: 'heal', hitId, amount: heal });
          engine.spawnSummonBurst?.(defender.pos, 0x38bdf8, 0.92);
          engine.callbacks?.onFloatingText?.(defender.side, `${ab.icon} ${ab.nameVi} (+${heal} HP)!`, 'cheer', engine.projectWorldToStage(defender.pos, 1.20));
        } else {
          engine.vfxAdapter?.emitBattleEvent?.({ castId, attackerSide: attacker.side, targetSide: defender.side, kind: 'immune', hitId });
          engine.callbacks?.onFloatingText?.(defender.side, `${ab.icon} ${ab.nameVi} MIỄN NHIỄM!`, 'dodge', engine.projectWorldToStage(defender.pos, 1.20));
        }
      } else if (eff === 'boost_atk') {
        applyStatBoost(defender, 'atk', 1.22, 11.0, engine);
        if (ab.id === 'flash_fire') applyStatBoost(defender, 'spa', 1.22, 11.0, engine);
        engine.vfxAdapter?.emitBattleEvent?.({ castId, attackerSide: attacker.side, targetSide: defender.side, kind: 'immune', hitId });
        engine.spawnSummonBurst?.(defender.pos, 0xff5a28, 0.92);
        engine.callbacks?.onFloatingText?.(defender.side, `${ab.icon} ${ab.nameVi} (+22% CÔNG)!`, 'cheer', engine.projectWorldToStage(defender.pos, 1.20));
      } else if (eff === 'boost_spa') {
        applyStatBoost(defender, 'spa', 1.22, 11.0, engine);
        engine.vfxAdapter?.emitBattleEvent?.({ castId, attackerSide: attacker.side, targetSide: defender.side, kind: 'immune', hitId });
        engine.spawnSummonBurst?.(defender.pos, 0xfacc15, 0.92);
        engine.callbacks?.onFloatingText?.(defender.side, `${ab.icon} ${ab.nameVi} (+22% CÔNG PHÉP)!`, 'cheer', engine.projectWorldToStage(defender.pos, 1.20));
      } else if (eff === 'boost_def') {
        applyStatBoost(defender, 'def', 1.25, 11.0, engine);
        engine.vfxAdapter?.emitBattleEvent?.({ castId, attackerSide: attacker.side, targetSide: defender.side, kind: 'immune', hitId });
        engine.spawnSummonBurst?.(defender.pos, 0xf59e0b, 0.92);
        engine.callbacks?.onFloatingText?.(defender.side, `${ab.icon} ${ab.nameVi} (+25% THỦ)!`, 'cheer', engine.projectWorldToStage(defender.pos, 1.20));
      } else if (eff === 'boost_spe') {
        applyStatBoost(defender, 'spe', 1.26, 10.0, engine);
        engine.vfxAdapter?.emitBattleEvent?.({ castId, attackerSide: attacker.side, targetSide: defender.side, kind: 'immune', hitId });
        engine.spawnSummonBurst?.(defender.pos, 0xfacc15, 0.92);
        engine.callbacks?.onFloatingText?.(defender.side, `${ab.icon} ${ab.nameVi} (+26% TỐC ĐỘ)!`, 'cheer', engine.projectWorldToStage(defender.pos, 1.20));
      }
      engine.callbacks?.onHpUpdate?.(engine.getHudSnapshot());
      return true;
    }

    // 5. Wind Rider immunity
    if (dm.windImmuneBoost && WIND_RE.test(moveId)) {
      applyStatBoost(defender, 'atk', 1.22, 11.0, engine);
      markTriggered(engine, defender, '#38bdf8');
      engine.vfxAdapter?.emitBattleEvent?.({ castId, attackerSide: attacker.side, targetSide: defender.side, kind: 'immune', hitId });
      engine.callbacks?.onFloatingText?.(defender.side, '🌬️ CƯỠI GIÓ (+22% CÔNG)!', 'cheer', engine.projectWorldToStage(defender.pos, 1.20));
      engine.callbacks?.onHpUpdate?.(engine.getHudSnapshot());
      return true;
    }

    return false;
  }

  // ---------------------------------------------------------------------------
  // 4. Unified Offense + Defense Damage Modifiers
  // ---------------------------------------------------------------------------
  function computeDamageModifiers(engine, attacker, defender, ctx) {
    const {
      moveId, moveType, movePower, isPhysical, isContact, isUltimate, eff, weatherKind
    } = ctx;
    const am = getMech(attacker);
    const dm = ignoresDefenderAbility(attacker, defender) ? {} : getMech(defender);

    let dmgMul = 1.0;
    let stabOverride = null;
    let critChanceBonus = 0;
    let critDmgMul = 1.45;
    let ignoreScreens = Boolean(am.ignoreScreens);
    let ignoreGuard = Boolean(am.ignoreGuard && isContact);
    let ignoreTargetAtkBuff = Boolean(dm.unaware);
    let immuneToCrit = Boolean(dm.immuneCrit);
    let ignoreEvasion = Boolean(am.ignoreEvasion);
    let effAdj = eff;
    let tag = '';

    // --- Type Effectiveness Overrides ---
    if (am.scrappy && (moveType === 'normal' || moveType === 'fighting') && (defender.types || []).includes('ghost') && effAdj === 0) {
      effAdj = 1.0;
    }
    if (am.corrosion && moveType === 'poison' && (defender.types || []).includes('steel') && effAdj === 0) {
      effAdj = 0.85;
    }
    if (dm.removeFlyingWeakness && (defender.types || []).includes('flying') && (moveType === 'electric' || moveType === 'ice' || moveType === 'rock') && effAdj > 1) {
      effAdj = Math.max(1.0, effAdj * 0.55);
      tag = ' · 🐉 DELTA';
    }
    if (am.tintedLens && effAdj > 0 && effAdj < 1) {
      dmgMul *= am.tintedLens;
    }

    // --- Attacker Offensive Abilities ---
    if (am.dmgMul) dmgMul *= am.dmgMul;
    if (am.physDmgMul && isPhysical) dmgMul *= am.physDmgMul;
    if (am.specDmgMul && !isPhysical) dmgMul *= am.specDmgMul;
    if (am.contactDmgMul && isContact) dmgMul *= am.contactDmgMul;
    if (am.technician && movePower <= 65) dmgMul *= am.technician;
    if (am.punchDmgMul && PUNCH_RE.test(moveId)) dmgMul *= am.punchDmgMul;
    if (am.biteDmgMul && BITE_RE.test(moveId)) dmgMul *= am.biteDmgMul;
    if (am.pulseDmgMul && PULSE_RE.test(moveId)) dmgMul *= am.pulseDmgMul;
    if (am.slashDmgMul && SLASH_RE.test(moveId)) dmgMul *= am.slashDmgMul;
    if (am.soundDmgMul && SOUND_RE.test(moveId)) dmgMul *= am.soundDmgMul;
    if (am.multiHitMul && MULTI_HIT_RE.test(moveId)) dmgMul *= am.multiHitMul;
    if (am.recoilDmgMul && ctx.isRecoil) dmgMul *= am.recoilDmgMul;
    if (am.stabOverride) stabOverride = am.stabOverride;
    if (am.critBonus) critChanceBonus += am.critBonus;
    if (am.critDmgMul) critDmgMul = am.critDmgMul;
    if (am.merciless && defender.status === 'poison') critChanceBonus += 0.55;
    if (am.superEffOffMul && effAdj >= 1.5) dmgMul *= am.superEffOffMul;

    if (am.typeBoost && moveType === am.typeBoost[0]) dmgMul *= am.typeBoost[1];
    if (am.typeBoost2 && am.typeBoost2[0].includes(moveType)) dmgMul *= am.typeBoost2[1];
    if (am.vsTypeBoost && (defender.types || []).includes(am.vsTypeBoost[0])) dmgMul *= am.vsTypeBoost[1];

    // Pinch abilities (Overgrow / Blaze / Torrent / Swarm)
    const atkHpRatio = attacker.hp / Math.max(1, attacker.maxHp);
    if (am.pinchType && moveType === am.pinchType && atkHpRatio <= 0.35) {
      dmgMul *= am.pinchMul || 1.32;
    }

    // Guts / Flare Boost / Toxic Boost
    if (am.guts && attacker.status && isPhysical) {
      dmgMul *= am.guts;
    }
    if (am.statusBoost && attacker.status === am.statusBoost[0]) {
      const cat = am.statusBoost[1];
      if ((cat === 'phys' && isPhysical) || (cat === 'spec' && !isPhysical)) dmgMul *= am.statusBoost[2];
    }

    // Weather-based attack boosts (respects Air Lock / Cloud Nine weather suppression!)
    const effWeather = isWeatherSuppressed(engine) ? null : (weatherKind || engine?.activeWeather?.kind || null);
    const terrainKind = ctx.terrainKind || engine.activeTerrain?.kind || null;
    if (am.weatherAtkMul && (effWeather === am.weatherAtkMul[0] || terrainKind === am.weatherAtkMul[0])) {
      const cat = am.weatherAtkMul[1];
      if ((cat === 'phys' && isPhysical) || (cat === 'spec' && !isPhysical)) dmgMul *= am.weatherAtkMul[2];
    }
    if (am.anyWeatherDmgMul && (effWeather || (attacker.passiveAbility?.id === 'mimicry' && terrainKind))) dmgMul *= am.anyWeatherDmgMul;
    if (am.sandForce && effWeather === 'sandstorm' && (moveType === 'rock' || moveType === 'ground' || moveType === 'steel')) {
      dmgMul *= am.sandForce;
    }
    if (am.analyticMul && (attacker.stats?.spe || 80) < (defender.stats?.spe || 80)) {
      dmgMul *= am.analyticMul;
    }
    if (am.stakeoutMul && ((engine.elapsed || 0) - (defender.enteredAt || 0) < 3.5 || defender.state === 'DODGE')) {
      dmgMul *= am.stakeoutMul;
    }
    if (am.opportunist && ((defender.atkBuffMul || 1) > 1.05 || (defender.spaBuffMul || 1) > 1.05)) {
      dmgMul *= 1.14;
    }
    if (am.firstHitBoost && !attacker.abilityFirstHitUsed) {
      attacker.abilityFirstHitUsed = true;
      dmgMul *= am.firstHitBoost;
      markTriggered(engine, attacker, '#a855f7');
      if (attacker.illusionActive && !attacker.illusionBroken) {
        engine.breakIllusion?.(attacker);
      }
    }
    if (am.supremeOverlord) {
      const fallen = Math.max(1, Number(attacker.teamIndex) || 0);
      dmgMul *= 1.0 + Math.min(0.45, fallen * am.supremeOverlord);
    }
    if (am.galeWings && moveType === 'flying' && atkHpRatio >= 0.60) dmgMul *= 1.15;
    if (am.defeatist && atkHpRatio < 0.35) dmgMul *= am.defeatist;
    if (am.stanceChange) {
      dmgMul *= 1.22; // Blade Form on attack!
      engine.flashStanceAura?.(attacker, 'blade');
      markTriggered(engine, attacker, '#ef4444');
    }
    if (am.schooling && atkHpRatio > 0.30) dmgMul *= 1.22;
    if (am.shieldsDown && atkHpRatio <= 0.50) dmgMul *= 1.28;
    if (am.zenMode && atkHpRatio <= 0.50 && !isPhysical) dmgMul *= 1.24;
    if (am.zeroToHero && atkHpRatio <= 0.70) dmgMul *= 1.25;
    if (am.slowStart) {
      dmgMul *= (attacker.slowStartTimer || 0) > 0 ? 0.78 : 1.18;
    }
    if ((attacker.abilityChargeNext || 1.0) > 1.01) {
      dmgMul *= attacker.abilityChargeNext;
      attacker.abilityChargeNext = 1.0;
      markTriggered(engine, attacker, '#facc15');
    }

    // --- Defender Defensive Abilities ---
    if (dm.defDmgMul) dmgMul *= dm.defDmgMul;
    const terrainDefActive = Boolean(dm.terrainDefMul && (effWeather === dm.terrainDefMul[0] || terrainKind === dm.terrainDefMul[0]) && isPhysical);
    if (terrainDefActive) dmgMul *= dm.terrainDefMul[1];
    else if (dm.physTakenMul && isPhysical) dmgMul *= dm.physTakenMul;
    if (dm.specTakenMul && !isPhysical) dmgMul *= dm.specTakenMul;
    if (dm.weatherSpecTakenMul && !isPhysical && effWeather === dm.weatherSpecTakenMul[0]) {
      dmgMul *= dm.weatherSpecTakenMul[1];
    }
    if (dm.contactTakenMul && isContact) dmgMul *= dm.contactTakenMul;
    if (dm.ultTakenMul && isUltimate) dmgMul *= dm.ultTakenMul;
    if (dm.soundTakenMul && SOUND_RE.test(moveId)) dmgMul *= dm.soundTakenMul;
    if (dm.ballDmgMul && BALL_RE.test(moveId)) {
      dmgMul *= dm.ballDmgMul;
      tag = ' · 🦺 CHỐNG ĐẠN';
      markTriggered(engine, defender, '#38bdf8');
    }
    if (dm.resistTypes && dm.resistTypes[0].includes(moveType)) {
      dmgMul *= dm.resistTypes[1];
      if (!tag) tag = ` · ${defender.passiveAbility.icon} KHÁNG`;
      markTriggered(engine, defender, '#38bdf8');
    }
    if (dm.vulnType && moveType === dm.vulnType[0]) dmgMul *= dm.vulnType[1];
    if (dm.superEffMul && effAdj >= 1.5) {
      dmgMul *= dm.superEffMul;
      if (!tag) tag = ` · ${defender.passiveAbility.icon} GIẢM KHẮC`;
      markTriggered(engine, defender, '#38bdf8');
    }
    if (dm.multiscale && defender.hp >= defender.maxHp * 0.98) {
      dmgMul *= dm.multiscale;
      if (!tag) tag = ` · ${defender.passiveAbility.icon} ${defender.passiveAbility.nameVi}`;
      markTriggered(engine, defender, '#38bdf8');
    }
    if (dm.marvelScale && defender.status) {
      dmgMul *= dm.marvelScale;
      if (!tag) tag = ' · 🐉 VẢY HUYỀN ẢO';
      markTriggered(engine, defender, '#38bdf8');
    }
    if (dm.stanceChange && defender.state !== 'BASIC_ATK' && defender.state !== 'SKILL_CAST') {
      dmgMul *= 0.76; // Shield Form!
      if (!tag) tag = ' · 🛡️ THẾ KHIÊN';
      engine.flashStanceAura?.(defender, 'shield');
      markTriggered(engine, defender, '#facc15');
    }
    if (dm.unaware && ((attacker.atkBuffMul || 1) > 1.05 || (attacker.spaBuffMul || 1) > 1.05)) {
      markTriggered(engine, defender, '#38bdf8');
    }
    const defHpRatio = defender.hp / Math.max(1, defender.maxHp);
    if (dm.schooling && defHpRatio > 0.30) dmgMul *= 0.82;
    if (dm.shieldsDown && defHpRatio > 0.50) dmgMul *= 0.80;

    return {
      dmgMul,
      stabOverride,
      critChanceBonus,
      critDmgMul,
      ignoreScreens,
      ignoreGuard,
      ignoreTargetAtkBuff,
      immuneToCrit,
      ignoreEvasion,
      effAdj,
      tag,
    };
  }

  // ---------------------------------------------------------------------------
  // 5. After-Hit Contact Punishers & Reactive Triggers
  // ---------------------------------------------------------------------------
  function onAfterHit(engine, attacker, defender, ctx) {
    const { moveId, moveType, isPhysical, isContact, isCrit, finalDmg, prevDefHp } = ctx;
    const am = getMech(attacker);
    const dm = getMech(defender);
    const atkNoContact = Boolean(am.noContact);
    const realContact = Boolean(isContact && !atkNoContact);
    const abDef = defender.passiveAbility;
    const abAtk = attacker.passiveAbility;

    // Attacker on-hit abilities (Poison Touch / Toxic Chain / Magician)
    if (attacker.hp > 0 && defender.hp > 0) {
      if (am.atkContactStatus && (realContact || abAtk?.id === 'toxic_chain')) {
        const [stId, chance] = am.atkContactStatus;
        if (!defender.status && engine.rng() < chance) {
          engine.applyFighterStatus?.(defender, stId, abAtk?.id === 'toxic_chain', moveId, attacker, true);
        }
      }
      if (am.stealEnergy && engine.elapsed - (attacker.lastStealEnAt || -99) > 2.2) {
        attacker.lastStealEnAt = engine.elapsed;
        if (!dm.immuneKnockOff) {
          const amt = Math.min(am.stealEnergy, defender.energy || 0);
          if (amt > 0) {
            defender.energy = Math.max(0, (defender.energy || 0) - amt);
            if ((attacker.energyRechargeAt ?? -99) <= (engine.elapsed || 0)) {
              attacker.energy = Math.min(100, (attacker.energy || 0) + amt);
            }
          }
        }
      }
    }

    if (!abDef || defender.hp <= 0) return;

    // Illusion shatters on receiving a direct hit!
    if (defender.illusionActive && !defender.illusionBroken) {
      engine.breakIllusion?.(defender);
    }

    // Perish Body (Cursola): melee contact triggers a 6.5s Perish Countdown on BOTH fighters!
    if (realContact && dm.perishBody && !defender.perishBodyTriggered && attacker.hp > 0) {
      defender.perishBodyTriggered = true;
      defender.perishCountdown = 6.5;
      defender.perishLastAnnounced = 6;
      attacker.perishCountdown = 6.5;
      attacker.perishLastAnnounced = 6;
      markTriggered(engine, defender, '#a855f7');
      engine.spawnSummonBurst?.(defender.pos, 0xa855f7, 0.95);
      engine.spawnSummonBurst?.(attacker.pos, 0xa855f7, 0.85);
      engine.callbacks?.onFloatingText?.(defender.side, '💀 THÂN HỦY DIỆT: ĐẾM NGƯỢC 6s!', 'ultimate', engine.projectWorldToStage(defender.pos, 1.28));
      engine.callbacks?.onHpUpdate?.(engine.getHudSnapshot());
    }

    // Contact Thorns (Rough Skin / Iron Barbs / Gulp Missile — Gulp Missile fires on ANY hit!)
    if ((realContact || abDef.id === 'gulp_missile') && dm.contactThorns && attacker.hp > 1 && !am.magicGuard) {
      const thorns = Math.max(6, Math.round(attacker.maxHp * dm.contactThorns));
      attacker.hp = Math.max(1, attacker.hp - thorns);
      markTriggered(engine, defender, '#f97316');
      engine.callbacks?.onFloatingText?.(attacker.side, `${abDef.icon} ${abDef.nameVi} -${thorns}!`, 'super', engine.projectWorldToStage(attacker.pos, 1.05));
    }

    // Contact Status (Static / Flame Body / Poison Point / Effect Spore)
    if (realContact && attacker.hp > 0 && !attacker.status) {
      if (dm.contactStatus && engine.rng() < dm.contactStatus[1]) {
        markTriggered(engine, defender, '#facc15');
        engine.applyFighterStatus?.(attacker, dm.contactStatus[0], false, abDef.id, defender, true);
      } else if (dm.contactEffectSpore && engine.rng() < dm.contactEffectSpore) {
        markTriggered(engine, defender, '#4ade80');
        const pool = ['poison', 'paralyze', 'sleep'];
        engine.applyFighterStatus?.(attacker, pool[Math.floor(engine.rng() * pool.length)], false, 'effect-spore', defender, true);
      }
    }

    // Contact Slow / Hit Slow (Gooey / Tangling Hair / Cute Charm / Cotton Down)
    if ((realContact && dm.contactSlow) || dm.hitSlow) {
      const slowVal = dm.contactSlow || dm.hitSlow;
      attacker.abilitySlowMul = Math.min(attacker.abilitySlowMul || 1.0, slowVal);
      attacker.abilitySlowTimer = Math.max(attacker.abilitySlowTimer || 0, 5.0);
      markTriggered(engine, defender, '#38bdf8');
    }

    // Cursed Body (any hit) / Mummy / Wandering Spirit / Lingering Aroma (contact)
    const cursedTriggerOk = abDef.id === 'cursed_body' ? true : realContact;
    if (cursedTriggerOk && dm.cursedBody && engine.rng() < dm.cursedBody) {
      attacker.cursedBodyDelay = Math.max(attacker.cursedBodyDelay || 0, 0.65);
      attacker.atkCooldown = Math.max(attacker.atkCooldown || 0, 1.65);
      markTriggered(engine, defender, '#a855f7');
      engine.callbacks?.onFloatingText?.(attacker.side, `${abDef.icon} ${abDef.nameVi} LÀM CHẬM CHIÊU!`, 'dodge', engine.projectWorldToStage(attacker.pos, 1.12));
    }
    if (realContact && dm.contactDropAtk && attacker.hp > 0 && (engine.elapsed - (defender.lastMummyDropAt ?? -99) >= 3.0)) {
      defender.lastMummyDropAt = engine.elapsed || 0;
      markTriggered(engine, defender, '#a855f7');
      const dropped = applyStatDrop(engine, defender, attacker, 'atk', dm.contactDropAtk, null);
      if (dropped) {
        engine.callbacks?.onFloatingText?.(attacker.side, `${abDef.icon} ${abDef.nameVi}: -${Math.round((1 - dm.contactDropAtk) * 100)}% CÔNG!`, 'super', engine.projectWorldToStage(attacker.pos, 1.18));
      }
    }

    // Pickpocket
    if (realContact && dm.contactStealEnergy && !am.immuneKnockOff) {
      const amt = Math.min(dm.contactStealEnergy, attacker.energy || 0);
      if (amt > 0) {
        attacker.energy -= amt;
        if ((defender.energyRechargeAt ?? -99) <= (engine.elapsed || 0)) {
          defender.energy = Math.min(100, (defender.energy || 0) + amt);
        }
        markTriggered(engine, defender, '#facc15');
      }
    }

    // Stamina (+12% Def on hit, capped at +60%)
    if (dm.stamina) {
      const stamMul = dm.simple ? (1.0 + dm.stamina * 1.35) : (1.0 + dm.stamina);
      defender.defBuffMul = Math.min(1.60, (defender.defBuffMul || 1.0) * stamMul);
      defender.buffTimer = Math.max(defender.buffTimer || 0, 14.0);
      markTriggered(engine, defender, '#f59e0b');
      if (engine.elapsed - (defender.lastStaminaMsgAt || -99) > 3.0) {
        defender.lastStaminaMsgAt = engine.elapsed;
        engine.callbacks?.onFloatingText?.(defender.side, '🐎 BỀN BỈ (+12% THỦ)!', 'cheer', engine.projectWorldToStage(defender.pos, 1.15));
      }
    }

    // Weak Armor (-10% Def, +28% Speed on physical hit)
    if (dm.weakArmor && isPhysical) {
      defender.defBuffMul = Math.max(0.70, (defender.defBuffMul || 1.0) * 0.90);
      applyStatBoost(defender, 'spe', 1.28, 8.0, engine);
      markTriggered(engine, defender, '#38bdf8');
      engine.callbacks?.onFloatingText?.(defender.side, '💨 GIÁP YẾU BỨT TỐC (+28%)!', 'cheer', engine.projectWorldToStage(defender.pos, 1.15));
    }

    // Type-hit reactive boosts (Justified / Thermal Exchange / Water Compaction / Rattled / Steam Engine)
    if (dm.hitTypeBoost && moveType === dm.hitTypeBoost[0]) {
      applyStatBoost(defender, dm.hitTypeBoost[1], dm.hitTypeBoost[2], 12.0, engine);
      markTriggered(engine, defender, '#facc15');
      engine.callbacks?.onFloatingText?.(defender.side, `${abDef.icon} ${abDef.nameVi} KÍCH HOẠT!`, 'cheer', engine.projectWorldToStage(defender.pos, 1.20));
    }
    if (dm.hitTypeSpeed && dm.hitTypeSpeed[0].includes(moveType)) {
      applyStatBoost(defender, 'spe', 1.0 + dm.hitTypeSpeed[1], 10.0, engine);
      markTriggered(engine, defender, '#38bdf8');
      engine.callbacks?.onFloatingText?.(defender.side, `${abDef.icon} ${abDef.nameVi} BỨT TỐC!`, 'cheer', engine.projectWorldToStage(defender.pos, 1.20));
    }

    // Electromorphosis / Wind Power (Wind Power triggers on Wind moves or strong hits >=16% maxHp!)
    if (dm.chargeNextHit && (abDef.id !== 'wind_power' || WIND_RE.test(moveId || '') || (Number(finalDmg) || 0) >= defender.maxHp * 0.16)) {
      defender.abilityChargeNext = Math.max(defender.abilityChargeNext || 1.0, dm.chargeNextHit);
      markTriggered(engine, defender, '#facc15');
    }

    // Hit weather / hazard (Sand Spit / Seed Sower / Toxic Debris)
    if (dm.hitWeather && (!engine.activeWeather || engine.activeWeather.kind !== dm.hitWeather)) {
      engine.setArenaWeather?.(dm.hitWeather, defender.side);
      markTriggered(engine, defender, '#facc15');
    }
    if (dm.hitHazard && isPhysical && engine.elapsed - (defender.lastHitHazardAt || -99) > 6.0) {
      defender.lastHitHazardAt = engine.elapsed;
      engine.spawnEntryHazard?.(attacker.side, dm.hitHazard);
      markTriggered(engine, defender, '#a855f7');
    }

    // Anger Point (hit by Crit -> +35% Atk!)
    if (dm.angerPoint && isCrit) {
      applyStatBoost(defender, 'atk', dm.angerPoint, 14.0, engine);
      markTriggered(engine, defender, '#ef4444');
      engine.spawnSummonBurst?.(defender.pos, 0xef4444, 0.95);
      engine.callbacks?.onFloatingText?.(defender.side, '💢 ĐIỂM NỔ GIẬN (+35% CÔNG)!', 'ultimate', engine.projectWorldToStage(defender.pos, 1.26));
    }

    // Berserk / Anger Shell / Power Construct / Clutch Berry Heal / Emergency Exit (crossing HP thresholds)
    const hpRatio = defender.hp / Math.max(1, defender.maxHp);
    if (dm.berserk && !defender.abilityBerserkUsed && hpRatio <= 0.50 && prevDefHp > defender.maxHp * 0.50) {
      defender.abilityBerserkUsed = true;
      applyStatBoost(defender, 'spa', dm.berserk, 16.0, engine);
      markTriggered(engine, defender, '#ef4444');
      engine.callbacks?.onFloatingText?.(defender.side, '🐉 CUỒNG NỘ (+25% CÔNG PHÉP)!', 'ultimate', engine.projectWorldToStage(defender.pos, 1.24));
    }
    if (dm.angerShell && !defender.abilityBerserkUsed && hpRatio <= 0.50) {
      defender.abilityBerserkUsed = true;
      applyStatBoost(defender, 'both', 1.22, 16.0, engine);
      applyStatBoost(defender, 'spe', 1.25, 12.0, engine);
      markTriggered(engine, defender, '#f97316');
      engine.callbacks?.onFloatingText?.(defender.side, '🦀 VỎ PHẪN NỘ BÙNG NỔ!', 'ultimate', engine.projectWorldToStage(defender.pos, 1.24));
    }
    if (dm.powerConstruct && !defender.abilityPowerConstructUsed && hpRatio <= 0.50) {
      defender.abilityPowerConstructUsed = true;
      const heal = computeAbilityHeal(engine, defender, Math.round(defender.maxHp * 0.24));
      if (heal > 0) defender.hp = Math.min(defender.maxHp, defender.hp + heal);
      applyStatBoost(defender, 'both', 1.15, 16.0, engine);
      applyStatBoost(defender, 'def', 1.15, 16.0, engine);
      markTriggered(engine, defender, '#22c55e');
      engine.spawnSummonBurst?.(defender.pos, 0x22c55e, 1.15);
      engine.callbacks?.onFloatingText?.(defender.side, heal > 0 ? `⬢ TẬP HỢP TẾ BÀO (+${heal} HP)!` : '⬢ TẬP HỢP TẾ BÀO!', 'ultimate', engine.projectWorldToStage(defender.pos, 1.28));
    }
    if (dm.battleBondClutch && !defender.abilityBerserkUsed && hpRatio <= 0.45) {
      defender.abilityBerserkUsed = true;
      applyStatBoost(defender, 'both', 1.20, 14.0, engine);
      applyStatBoost(defender, 'spe', 1.18, 12.0, engine);
      markTriggered(engine, defender, '#38bdf8');
      engine.spawnSummonBurst?.(defender.pos, 0x38bdf8, 0.95);
      engine.callbacks?.onFloatingText?.(defender.side, '🌊 ĐỒNG TÂM THỨC TỈNH (+20% CÔNG/PHÉP, +18% TỐC)!', 'ultimate', engine.projectWorldToStage(defender.pos, 1.26));
    }
    if (dm.clutchHealPct && !defender.abilityClutchHealUsed && hpRatio <= (dm.clutchThresh || 0.45)) {
      defender.abilityClutchHealUsed = true;
      const healPct = (dm.sunClutchHealPct && getEffectiveWeather(engine) === 'sun') ? dm.sunClutchHealPct : dm.clutchHealPct;
      const heal = computeAbilityHeal(engine, defender, Math.max(16, Math.round(defender.maxHp * healPct)));
      if (heal > 0) {
        defender.hp = Math.min(defender.maxHp, defender.hp + heal);
        markTriggered(engine, defender, '#4ade80');
        engine.spawnSummonBurst?.(defender.pos, 0x4ade80, 0.88);
        engine.callbacks?.onFloatingText?.(defender.side, `${abDef.icon} ${abDef.nameVi} (+${heal} HP)!`, 'cheer', engine.projectWorldToStage(defender.pos, 1.20));
      }
    }
    if (dm.lowHpSpeed && !defender.abilityBerserkUsed && hpRatio <= 0.50) {
      defender.abilityBerserkUsed = true;
      applyStatBoost(defender, 'spe', 1.0 + dm.lowHpSpeed, 6.0, engine);
      markTriggered(engine, defender, '#38bdf8');
      engine.callbacks?.onFloatingText?.(defender.side, `${abDef.icon} ${abDef.nameVi} BỨT TỐC!`, 'cheer', engine.projectWorldToStage(defender.pos, 1.20));
    }
    if (dm.colorChange && moveType && moveType !== 'normal') {
      defender.types = [moveType];
      markTriggered(engine, defender, '#38bdf8');
    }
  }

  // ---------------------------------------------------------------------------
  // 6. Status Protection, Magic Bounce & Synchronize
  // Returns true if status should be BLOCKED!
  // ---------------------------------------------------------------------------
  function checkStatusBlock(engine, fighter, statusId, sourceFighter, isSecondary, isToxic = false, sourceMoveId = '') {
    if (!fighter) return true;
    const fm = getMech(fighter);
    const ab = fighter.passiveAbility;
    const wk = getEffectiveWeather(engine);
    const tk = engine.activeTerrain?.kind;

    // Misty Terrain blocks status on grounded Pokémon (field effect, not defender ability)
    if ((wk === 'misty_terrain' || tk === 'misty_terrain') && isGrounded(fighter, engine.gravityTimer > 0)) {
      engine.callbacks?.onFloatingText?.(fighter.side, '🌫️ SƯƠNG TRƯỜNG KHÁNG TRẠNG THÁI!', 'dodge', engine.projectWorldToStage(fighter.pos, 1.18));
      return true;
    }
    if (sourceFighter && ignoresDefenderAbility(sourceFighter, fighter)) {
      return false;
    }
    if (fm.magicGuardDot && sourceMoveId && POWDER_MOVE_RE.test(String(sourceMoveId))) {
      markTriggered(engine, fighter, '#4ade80');
      engine.callbacks?.onFloatingText?.(fighter.side, `${ab.icon} ${ab.nameVi} MIỄN BÀO TỬ!`, 'dodge', engine.projectWorldToStage(fighter.pos, 1.18));
      return true;
    }
    if (fm.immuneAllStatus) {
      markTriggered(engine, fighter, '#facc15');
      engine.callbacks?.onFloatingText?.(fighter.side, `${ab.icon} ${ab.nameVi} MIỄN TRẠNG THÁI!`, 'dodge', engine.projectWorldToStage(fighter.pos, 1.18));
      return true;
    }
    if (fm.shieldsDown && fighter.hp > fighter.maxHp * 0.50) {
      markTriggered(engine, fighter, '#38bdf8');
      return true;
    }
    if (fm.immuneStatus && fm.immuneStatus.includes(statusId)) {
      markTriggered(engine, fighter, '#38bdf8');
      engine.callbacks?.onFloatingText?.(fighter.side, `${ab.icon} ${ab.nameVi} MIỄN NHIỄM!`, 'dodge', engine.projectWorldToStage(fighter.pos, 1.18));
      return true;
    }
    if (fm.weatherImmuneStatus && wk === fm.weatherImmuneStatus) {
      markTriggered(engine, fighter, '#4ade80');
      return true;
    }
    if (isSecondary && fm.shieldDust) {
      markTriggered(engine, fighter, '#38bdf8');
      return true;
    }
    if (fm.statusResistChance && engine.rng() < fm.statusResistChance) {
      markTriggered(engine, fighter, '#38bdf8');
      return true;
    }
    if (!isSecondary && fm.magicBounce && sourceFighter && sourceFighter !== fighter) {
      markTriggered(engine, fighter, '#c084fc');
      engine.callbacks?.onFloatingText?.(fighter.side, '🔮 PHẢN CHIẾU MA THUẬT!', 'ultimate', engine.projectWorldToStage(fighter.pos, 1.24));
      if (!sourceFighter.status) {
        engine.applyFighterStatus?.(sourceFighter, statusId, Boolean(isToxic), 'magic-bounce', null, true);
      }
      return true;
    }
    return false;
  }

  function onStatusApplied(engine, fighter, statusId, sourceFighter) {
    const fm = getMech(fighter);
    if (fm.synchronize && sourceFighter && sourceFighter !== fighter && !sourceFighter.status && ['burn', 'poison', 'paralyze'].includes(statusId)) {
      markTriggered(engine, fighter, '#c084fc');
      engine.callbacks?.onFloatingText?.(fighter.side, '🔗 ĐỒNG BỘ TRUYỀN TRẠNG THÁI!', 'super', engine.projectWorldToStage(fighter.pos, 1.22));
      engine.applyFighterStatus?.(sourceFighter, statusId, false, 'synchronize', null, true);
    }
  }

  // ---------------------------------------------------------------------------
  // 7. Speed & Cooldown Modifiers
  // ---------------------------------------------------------------------------
  function getSpeedMods(engine, fighter) {
    const fm = getMech(fighter);
    const wk = getEffectiveWeather(engine);
    const tk = engine.activeTerrain?.kind;
    let moveMul = fm.speedMul || 1.0;
    let cdRateMul = fm.cdRateMul || 1.0;
    let ignoreParaSlow = false;

    if (fm.weatherSpeed && (wk === fm.weatherSpeed[0] || tk === fm.weatherSpeed[0])) {
      moveMul *= fm.weatherSpeed[1];
    }
    if (fm.quickFeet && fighter.status) {
      moveMul *= fm.quickFeet;
      ignoreParaSlow = true;
    }
    if (fm.unburden && fighter.hp < fighter.maxHp * 0.65) {
      moveMul *= fm.unburden;
    }
    if (fm.galeWings && fighter.hp >= fighter.maxHp * 0.60) {
      cdRateMul *= 1.22;
    }
    if (fm.slowStart) {
      if ((fighter.slowStartTimer || 0) > 0) {
        moveMul *= 0.74;
        cdRateMul *= 0.80;
      } else {
        moveMul *= 1.15;
      }
    }
    if (fm.shieldsDown && fighter.hp <= fighter.maxHp * 0.50) moveMul *= 1.28;
    if (fm.zenMode && fighter.hp <= fighter.maxHp * 0.50) moveMul *= 1.20;
    if (fm.zeroToHero && fighter.hp <= fighter.maxHp * 0.70) moveMul *= 1.15;

    if ((fighter.abilitySlowTimer || 0) > 0 && (fighter.abilitySlowMul || 1.0) < 1.0) {
      moveMul *= fighter.abilitySlowMul;
    }
    return { moveMul, cdRateMul, ignoreParaSlow };
  }

  // ---------------------------------------------------------------------------
  // 8. Periodic Tick (called every frame in combat for each living fighter)
  // ---------------------------------------------------------------------------
  function tickPeriodic(engine, f, opp, dt) {
    if (!f || f.hp <= 0 || engine.phase !== 'combat') return;
    const fm = getMech(f);
    const ab = f.passiveAbility;
    const wk = getEffectiveWeather(engine);

    if ((f.abilityFlashTimer || 0) > 0) {
      f.abilityFlashTimer = Math.max(0, f.abilityFlashTimer - dt);
      if (f.abilityFlashTimer <= 0) {
        engine.callbacks?.onHpUpdate?.(engine.getHudSnapshot());
      }
    }

    if ((f.abilitySlowTimer || 0) > 0) {
      f.abilitySlowTimer = Math.max(0, f.abilitySlowTimer - dt);
      if (f.abilitySlowTimer <= 0) f.abilitySlowMul = 1.0;
    }

    if ((f.abilityTrappedTimer || 0) > 0) {
      f.abilityTrappedTimer = Math.max(0, f.abilityTrappedTimer - dt);
      if (f.abilityTrapRingMesh) {
        f.abilityTrapRingMesh.rotation.y += dt * 2.4;
      }
      if (f.abilityTrappedTimer <= 0) {
        engine.clearAbilityTrapRing?.(f);
      }
    }

    // Perish Body balanced 6.5s countdown detonation (heavy 32% maxHP curse — avoids unfair auto-draw!)
    if ((f.perishCountdown || 0) > 0) {
      f.perishCountdown = Math.max(0, f.perishCountdown - dt);
      const secLeft = Math.ceil(f.perishCountdown);
      if (secLeft > 0 && secLeft <= 3 && secLeft < (f.perishLastAnnounced || 99)) {
        f.perishLastAnnounced = secLeft;
        engine.callbacks?.onFloatingText?.(f.side, `💀 DIỆT VONG: ${secLeft}...`, 'super', engine.projectWorldToStage(f.pos, 1.22));
        engine.callbacks?.onHpUpdate?.(engine.getHudSnapshot());
      } else if (f.perishCountdown <= 0) {
        f.perishLastAnnounced = 0;
        if (!fm.magicGuard) {
          const curseDmg = Math.max(24, Math.round(f.maxHp * 0.32));
          // Prevent simultaneous 0-HP tie glitch: if opponent already fell to <= 1 HP this tick, leave 1 HP
          const minFloor = (opp && opp.hp <= 1) ? 1 : 0;
          f.hp = Math.max(minFloor, f.hp - curseDmg);
          const hitPos = f.pos.clone();
          hitPos.y += 0.55;
          engine.spawnImpactBurst?.(hitPos, 0xa855f7, true);
          engine.callbacks?.onFloatingText?.(f.side, `💀 LỜI NGUYỀN DIỆT VONG -${curseDmg}!`, 'ultimate', engine.projectWorldToStage(f.pos, 1.28));
          engine.callbacks?.onHpUpdate?.(engine.getHudSnapshot());
          if (f.hp <= 0 && opp) {
            engine.handleFighterKO?.(f, opp);
            return;
          }
        }
      }
    }

    // Slow Start awakening countdown
    if (fm.slowStart && (f.slowStartTimer || 0) > 0) {
      f.slowStartTimer = Math.max(0, f.slowStartTimer - dt);
      if (f.slowStartTimer <= 0 && !f.slowStartAwakened) {
        f.slowStartAwakened = true;
        markTriggered(engine, f, '#facc15');
        engine.spawnSummonBurst?.(f.pos, 0xfacc15, 1.1);
        engine.callbacks?.onFloatingText?.(f.side, '🗿 REGIGIGAS THỨC TỈNH TOÀN LỰC (+18%)!', 'ultimate', engine.projectWorldToStage(f.pos, 1.28));
      }
    }

    // Speed Boost stacks (+22% per stack up to x3; no redundant tailwindTimer double-dip!)
    if (fm.speedBoost && (f.speedBoostStacks || 0) < 3) {
      f.speedBoostTimer = (f.speedBoostTimer || 0) + dt;
      if (f.speedBoostTimer >= 5.5) {
        f.speedBoostTimer = 0;
        f.speedBoostStacks = (f.speedBoostStacks || 0) + 1;
        markTriggered(engine, f, '#38bdf8');
        engine.spawnSummonBurst?.(f.pos, 0x38bdf8, 0.72);
        engine.callbacks?.onFloatingText?.(f.side, `💨 TĂNG TỐC (×${f.speedBoostStacks})!`, 'cheer', engine.projectWorldToStage(f.pos, 1.15));
        engine.callbacks?.onHpUpdate?.(engine.getHudSnapshot());
      }
    }

    // Weather periodic heals / drains (Rain Dish, Dry Skin, Ice Body, Solar Power)
    f.abilityTickSec = (f.abilityTickSec || 0) + dt;
    if (f.abilityTickSec >= 2.5) {
      f.abilityTickSec = 0;
      if (fm.rainHeal && wk === 'rain' && f.hp < f.maxHp) {
        const heal = computeAbilityHeal(engine, f, Math.max(6, Math.round(f.maxHp * fm.rainHeal)));
        if (heal > 0) {
          f.hp = Math.min(f.maxHp, f.hp + heal);
          markTriggered(engine, f, '#38bdf8');
          engine.callbacks?.onFloatingText?.(f.side, `${ab.icon} +${heal} HP`, 'cheer', engine.projectWorldToStage(f.pos, 0.96));
          engine.callbacks?.onHpUpdate?.(engine.getHudSnapshot());
        }
      }
      if (fm.snowHeal && wk === 'snow' && f.hp < f.maxHp) {
        const heal = computeAbilityHeal(engine, f, Math.max(6, Math.round(f.maxHp * fm.snowHeal)));
        if (heal > 0) {
          f.hp = Math.min(f.maxHp, f.hp + heal);
          markTriggered(engine, f, '#7dd3fc');
          engine.callbacks?.onFloatingText?.(f.side, `❄️ +${heal} HP`, 'cheer', engine.projectWorldToStage(f.pos, 0.96));
          engine.callbacks?.onHpUpdate?.(engine.getHudSnapshot());
        }
      }
      if (fm.sunDrain && wk === 'sun' && f.hp > 10 && !fm.magicGuard) {
        const cost = Math.max(4, Math.round(f.maxHp * fm.sunDrain));
        f.hp = Math.max(1, f.hp - cost);
      }
      // Bad Dreams drains sleeping opponent!
      if (fm.badDreams && opp && opp.hp > 1 && opp.status === 'sleep' && !getMech(opp).magicGuard) {
        const drain = Math.max(10, Math.round(opp.maxHp * fm.badDreams));
        opp.hp = Math.max(1, opp.hp - drain);
        markTriggered(engine, f, '#6366f1');
        engine.spawnSummonBurst?.(opp.pos, 0x6366f1, 0.72);
        engine.callbacks?.onFloatingText?.(opp.side, `🌑 ÁC MỘNG -${drain} HP!`, 'super', engine.projectWorldToStage(opp.pos, 1.15));
        engine.callbacks?.onHpUpdate?.(engine.getHudSnapshot());
      }
    }

    // Passive auto-cleanse (Shed Skin, Natural Cure, Healer, Hydration)
    if (f.status) {
      if (fm.weatherCleanse && wk === fm.weatherCleanse) {
        markTriggered(engine, f, '#4ade80');
        engine.clearFighterStatus?.(f);
        engine.callbacks?.onFloatingText?.(f.side, `${ab.icon} ${ab.nameVi} GIẢI TRẠNG THÁI!`, 'cheer', engine.projectWorldToStage(f.pos, 1.14));
      } else if (fm.autoCleanseSec) {
        f.abilityCleanseTimer = (f.abilityCleanseTimer || 0) + dt;
        if (f.abilityCleanseTimer >= fm.autoCleanseSec) {
          f.abilityCleanseTimer = 0;
          markTriggered(engine, f, '#4ade80');
          engine.clearFighterStatus?.(f);
          engine.callbacks?.onFloatingText?.(f.side, `${ab.icon} ${ab.nameVi} GIẢI TRẠNG THÁI!`, 'cheer', engine.projectWorldToStage(f.pos, 1.14));
        }
      }
    } else {
      f.abilityCleanseTimer = 0;
    }

    // Periodic gentle regen (Healer / Symbiosis)
    if (fm.regenTick && f.hp < f.maxHp) {
      f.abilityRegenTimer = (f.abilityRegenTimer || 0) + dt;
      if (f.abilityRegenTimer >= fm.regenTick[0]) {
        f.abilityRegenTimer = 0;
        const heal = computeAbilityHeal(engine, f, Math.max(5, Math.round(f.maxHp * fm.regenTick[1])));
        if (heal > 0) f.hp = Math.min(f.maxHp, f.hp + heal);
      }
    }

    // Moody random periodic stat surge every 6s
    if (fm.moody) {
      f.abilityMoodyTimer = (f.abilityMoodyTimer || 0) + dt;
      if (f.abilityMoodyTimer >= 6.0) {
        f.abilityMoodyTimer = 0;
        const stats = ['atk', 'spa', 'def', 'spe'];
        const pick = stats[Math.floor(engine.rng() * stats.length)];
        applyStatBoost(f, pick, 1.22, 7.0, engine);
        markTriggered(engine, f, '#facc15');
        engine.callbacks?.onFloatingText?.(f.side, `🎲 THẤT THƯỜNG: +22% ${pick.toUpperCase()}!`, 'cheer', engine.projectWorldToStage(f.pos, 1.16));
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 9. Beam Clash Tug-of-War Ability Power Multiplier (strictly capped [0.88..1.28])
  // ---------------------------------------------------------------------------
  function computeBeamClashBonus(engine, fighter, opp, myMoveType, oppMoveType) {
    if (!fighter) return { mul: 1.0, label: '', isAbsorb: false };
    const am = getMech(fighter);
    const ab = fighter.passiveAbility;
    const wk = getEffectiveWeather(engine);
    const tk = engine.activeTerrain?.kind || null;
    const mv = fighter.bestMove || {};
    const mvId = String(mv.id || '');
    const isPhys = mv.category === 'physical';
    const hpRatio = fighter.hp / Math.max(1, fighter.maxHp);

    let mul = 1.0;
    let label = '';
    let isAbsorb = false;

    // 1. Elemental Absorption / Primal Weather Dominance in Beam Clash!
    const ignored = opp && ignoresDefenderAbility(opp, fighter);
    if (!ignored && oppMoveType) {
      if (am.absorbType && oppMoveType === am.absorbType) {
        mul *= 1.24;
        isAbsorb = true;
        label = `${ab.icon} ${ab.nameVi} HẤP THỤ CHƯỞNG!`;
      } else if (am.immuneType && oppMoveType === am.immuneType && !isWeatherSuppressed(engine)) {
        mul *= 1.24;
        isAbsorb = true;
        label = `${ab.icon} ${ab.nameVi} ÁP ĐẢO CHƯỞNG!`;
      }
    }

    // 2. Signature Offense & Weather Synergies (scaled gently for balance)
    if (am.physDmgMul && isPhys) mul *= 1.0 + (am.physDmgMul - 1.0) * 0.55;
    if (am.specDmgMul && !isPhys) mul *= 1.0 + (am.specDmgMul - 1.0) * 0.55;
    if (am.dmgMul) mul *= 1.0 + (am.dmgMul - 1.0) * 0.55;
    if (am.stabOverride && (fighter.types || []).includes(myMoveType)) mul *= 1.12;
    if (am.typeBoost && myMoveType === am.typeBoost[0]) mul *= 1.0 + (am.typeBoost[1] - 1.0) * 0.65;
    if (am.typeBoost2 && am.typeBoost2[0].includes(myMoveType)) mul *= 1.10;
    if (am.pulseDmgMul && PULSE_RE.test(mvId)) mul *= 1.16;
    if (am.soundDmgMul && SOUND_RE.test(mvId)) mul *= 1.14;
    if (am.pinchType && myMoveType === am.pinchType && hpRatio <= 0.35) {
      mul *= 1.18;
      if (!label) label = `${ab.icon} ${ab.nameVi} BÙNG CHÁY!`;
    }
    if (am.guts && fighter.status && isPhys) mul *= 1.16;
    if (am.weatherAtkMul && (wk === am.weatherAtkMul[0] || tk === am.weatherAtkMul[0])) mul *= 1.14;
    if (am.slowStart) mul *= (fighter.slowStartTimer || 0) > 0 ? 0.88 : 1.12;
    if (am.defeatist && hpRatio < 0.35) mul *= 0.90;

    // 3. Natural Weather / Terrain matching clash beam (when not suppressed by Air Lock)
    if (wk === 'sun' && myMoveType === 'fire') mul *= 1.08;
    else if (wk === 'sun' && myMoveType === 'water') mul *= 0.92;
    else if (wk === 'rain' && myMoveType === 'water') mul *= 1.08;
    else if (wk === 'rain' && myMoveType === 'fire') mul *= 0.92;
    if (tk === 'electric_terrain' && myMoveType === 'electric') mul *= 1.08;
    else if (tk === 'grassy_terrain' && myMoveType === 'grass') mul *= 1.08;
    else if (tk === 'psychic_terrain' && myMoveType === 'psychic') mul *= 1.08;

    const clamped = Math.max(0.88, Math.min(1.28, mul));
    if (!label && clamped >= 1.14 && ab) {
      label = `${ab.icon} ${ab.nameVi} CƯỜNG HÓA CHƯỞNG!`;
    }
    return { mul: clamped, label, isAbsorb };
  }

  // ---------------------------------------------------------------------------
  // 10. On Fighter KO (Moxie / Beast Boost / Soul-Heart / Battle Bond / Aftermath / Perish Body)
  // ---------------------------------------------------------------------------
  function onFighterKO(engine, loser, winner) {
    if (winner && winner.hp > 0) {
      const wm = getMech(winner);
      const wab = winner.passiveAbility;
      if (wm.koBoost) {
        const [sk, mul] = wm.koBoost;
        applyStatBoost(winner, sk, mul, 18.0, engine);
        if (wm.battleBondClutch) {
          applyStatBoost(winner, 'spe', 1.18, 14.0, engine);
        }
        markTriggered(engine, winner, '#f97316');
        engine.spawnSummonBurst?.(winner.pos, 0xf97316, 0.95);
        engine.callbacks?.onFloatingText?.(winner.side, `${wab.icon} ${wab.nameVi} (+${Math.round((mul - 1) * 100)}%)!`, 'ultimate', engine.projectWorldToStage(winner.pos, 1.28));
      } else if (wm.koHighest) {
        const best = getHighestStatKey(winner);
        applyStatBoost(winner, best, wm.koHighest, 18.0, engine);
        markTriggered(engine, winner, '#a855f7');
        engine.spawnSummonBurst?.(winner.pos, 0xa855f7, 0.95);
        engine.callbacks?.onFloatingText?.(winner.side, `🌌 DỊ THÚ CƯỜNG HÓA (+22% ${best.toUpperCase()})!`, 'ultimate', engine.projectWorldToStage(winner.pos, 1.28));
      }
    }
    if (loser && winner && winner.hp > 1) {
      const lm = getMech(loser);
      const lab = loser.passiveAbility;
      if (lm.koRevenge && !getMech(winner).magicGuard) {
        const dmg = Math.max(12, Math.round(winner.maxHp * lm.koRevenge));
        winner.hp = Math.max(1, winner.hp - dmg);
        const hitPos = winner.pos.clone();
        hitPos.y += 0.5;
        engine.spawnImpactBurst?.(hitPos, 0xef4444, true);
        engine.callbacks?.onFloatingText?.(winner.side, `${lab.icon} ${lab.nameVi} -${dmg} HP!`, 'ultimate', engine.projectWorldToStage(winner.pos, 1.22));
      } else if (lm.perishBody && loser.perishBodyTriggered && (winner.perishCountdown || 0) > 0 && !getMech(winner).magicGuard) {
        // Cursola fell while Perish countdown was active -> unleash 20% parting curse and clear timer!
        winner.perishCountdown = 0;
        const dmg = Math.max(16, Math.round(winner.maxHp * 0.20));
        winner.hp = Math.max(1, winner.hp - dmg);
        const hitPos = winner.pos.clone();
        hitPos.y += 0.5;
        engine.spawnImpactBurst?.(hitPos, 0xa855f7, true);
        engine.callbacks?.onFloatingText?.(winner.side, `💀 DƯ ÂM DIỆT VONG -${dmg} HP!`, 'ultimate', engine.projectWorldToStage(winner.pos, 1.22));
      }
    }
  }

  global.PvpAbilities = {
    ABILITY_DEFS,
    ABILITY_POOLS,
    HIDDEN_ABILITY_RATE,
    normAbilitySlot,
    rollAbilitySlot,
    getAbilityPool,
    SPECIES_ABILITY_MAP,
    FORM_ABILITY_MAP,
    resolve,
    getById,
    getMech,
    getOppHealMul,
    markTriggered,
    isWeatherSuppressed,
    getEffectiveWeather,
    getEvasionBonus,
    scaleBuffDelta,
    ignoresDefenderAbility,
    isGrounded,
    applyEntry,
    applyStatDrop,
    resolveMoveType,
    checkPreHitImmunity,
    computeDamageModifiers,
    onAfterHit,
    checkStatusBlock,
    onStatusApplied,
    getSpeedMods,
    tickPeriodic,
    computeBeamClashBonus,
    onFighterKO,
    matchers: { PUNCH_RE, BITE_RE, PULSE_RE, SLASH_RE, SOUND_RE, BALL_RE, WIND_RE, MULTI_HIT_RE, PRIORITY_RE, POWDER_MOVE_RE },
  };
})(typeof window !== 'undefined' ? window : globalThis);
