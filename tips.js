// =============================================================================
// "Có thể bạn chưa biết": kho mẹo hiện ở chuông thông báo trên web, cứ 5 giờ đổi sang mẹo kế tiếp (app.js, mục Thông báo).
// Ai mở web cùng lúc cũng thấy cùng một mẹo. Hết danh sách thì quay lại từ đầu.
//
// Thêm / sửa mẹo: chép một dòng bên dưới. Mỗi mẹo gồm
//   id    mã riêng, không trùng
//   title tiêu đề ngắn
//   text  nội dung, 2–4 câu, viết cho người chơi đọc
//   và (không bắt buộc) MỘT nút dẫn đường: link = tên mục trong NOTICE_LINKS (app.js) · guide = id bài trong game-guide.js
//   · cx = mục trong Tra cứu (moves, abilities, types, pokedex)
// Chỉ ghi điều đúng với luật trong game. Đổi luật thì sửa mẹo: tests/portal-tips.test.mjs giữ vài con số quan trọng khớp với code.
// =============================================================================
(function (global) {
  'use strict';

  const tips = [
    // ── Rồng trời: Rayquaza & Ultra Necrozma
    { id: 'ray-ban-roi', cx: 'moves', title: 'Đánh cận chiến Rayquaza bằng cách nào?',
      text: 'Trong PvP, Rayquaza bay rất cao nên Pokémon đi bộ không đánh gần tới được. Cách trị là bắn rơi nó: Smack Down trúng là rơi, Rock Slide và Stone Edge có 55% cơ hội. Nó nằm đất 6 giây, lúc đó con cận chiến đánh thoải mái.' },
    { id: 'ne-gan-xa', guide: 'nature-moves-types', title: 'Đòn cận chiến khó né hơn đòn xa',
      text: 'Pokémon có tốc độ gốc 100 né được khoảng 22% đòn xa, nhưng chỉ khoảng 13% đòn cận chiến. Gặp con nhanh, hay né thì đổi con đánh gần ra sẽ dễ trúng hơn.' },
    { id: 'khien-vua', cx: 'moves', title: 'Đừng đánh gần Aegislash đang giơ khiên',
      text: 'King\'s Shield giảm 70% sát thương, và ai đánh cận chiến trúng khiên còn bị trừ 28% Công. Đổi sang con đánh xa thì không bị phạt.' },
    { id: 'khac-he', cx: 'types', title: 'Khắc hệ lợi tới đâu?',
      text: 'Trong PvP, chiêu khắc hệ mạnh thêm 40%, khắc cả hai hệ của đối thủ thì thêm 72%. Đánh Boss cũng được thêm 35% tới 65%. Nhìn hệ đối thủ rồi hãy chat "doi".' },
    { id: 'hyper-beam', cx: 'moves', title: 'Đối thủ vừa bắn Hyper Beam?',
      text: 'Bắn xong nó phải nghỉ 3 giây, và Pokémon của bạn sẽ tự lao vào chớp thời cơ. Ngược lại, con của bạn dùng Hyper Beam cũng hở y như vậy.' },
    { id: 'mimikyu', cx: 'abilities', title: 'Mimikyu đỡ trọn đòn đầu tiên',
      text: 'Lớp ngụy trang chặn hết đòn đầu, Mimikyu chỉ mất 8% máu. Đừng để Bí kíp rơi đúng vào cú đó: cho con khác đánh vỡ lớp ngụy trang trước.' },

    { id: 'ray-bang', cx: 'types', title: 'Rayquaza sợ nhất là chiêu Băng',
      text: 'Rayquaza mang hệ Rồng và Bay nên chiêu Băng khắc nó tới hai lần. Icicle Crash còn có 55% bắn rơi nó xuống đất: Weavile, Mamoswine, Baxcalibur đều học được. Lưu ý Mega Rayquaza chỉ còn bị khắc một lần.' },
    { id: 'te-liet', cx: 'moves', title: 'Tê liệt là khắc tinh của con nhanh',
      text: 'Pokémon bị tê liệt chạy chậm hẳn và khả năng né giảm hơn một nửa. Thunder Wave rất hợp để trị mấy con tốc độ cao. Nhớ là hệ Điện và hệ Đất không dính chiêu này.' },
    { id: 'doi-8-giay', guide: 'chat-commands', title: 'Đổi Pokémon trong PvP: 8 giây một lần',
      text: 'Trong trận 1 đấu 1, chat "doi" xong phải chờ 8 giây mới đổi tiếp được. Riêng khi Pokémon trên sân vừa bị hạ, bạn chọn con thay ngay, không phải chờ.' },
    { id: 'da-nhon-ep-doi', cx: 'moves', title: 'Bẫy Đá Nhọn đi cùng chiêu ép đổi',
      text: 'Stealth Rock làm con vừa vào sân mất khoảng 10% máu, hệ yếu với Đá mất tới 18%. Dùng thêm Dragon Tail hoặc Whirlwind ép đối thủ đổi con thì bẫy ăn hết con này tới con khác.' },
    { id: 'chon-bong', link: 'bag', title: 'Muốn giữ Master Ball thì chọn bóng trước',
      text: 'Nếu bạn chưa chọn loại bóng nào, game tự ném quả mạnh nhất bạn đang có. Vào Túi đồ → Bóng, chọn Bóng thường để khỏi ném nhầm quả quý.' },
    { id: 'phan-don', guide: 'nature-moves-types', title: 'Coi chừng thế Phản Đòn',
      text: 'Wobbuffet rất hay vào thế Phản Đòn: giảm 70% sát thương rồi đánh trả ngay. Lucario, Metagross, Snorlax, Mewtwo cũng làm được nhưng ít hơn. Đứng xa bắn vào vẫn bị phản, còn Brick Break hay Psychic Fangs thì phá được.' },

    { id: 'ray-ru-ngu', cx: 'moves', title: 'Ru ngủ cũng kéo được rồng xuống đất',
      text: 'Rayquaza hay Ultra Necrozma bị ngủ hoặc đóng băng sẽ rơi xuống đất cho tới khi tỉnh, con đi bộ cũng đánh gần được. Breloom, Amoonguss học được Spore, Gengar học được Hypnosis.' },
    { id: 'mua-thunder', cx: 'moves', title: 'Trời mưa thì Thunder không né được',
      text: 'Khi sân đang mưa, Thunder và Hurricane thành đòn chắc trúng. Trong đội có con biết Rain Dance như Pelipper thì cho nó ra trước.' },
    { id: 'do-chuong', guide: 'nature-moves-types', title: 'Đọ chưởng thắng nhờ gì?',
      text: 'Hai chiêu chạm nhau sẽ so sức đánh, uy lực chiêu và hệ của hai chiêu: chưởng Nước gặp chưởng Lửa là có lợi. Dùng chiêu cùng hệ với Pokémon cũng mạnh thêm 15%. Thua sát nút mất khoảng 24% máu, bị áp đảo mất tới 42%.' },
    { id: 'taunt', cx: 'moves', title: 'Taunt trị con chuyên hồi máu',
      text: 'Trúng Taunt, đối thủ không dùng được chiêu hỗ trợ trong tối đa 9 giây: không hồi máu, không tăng công, không giơ Protect.' },
    { id: 'boss-ngat-60s', guide: 'boss-raid', title: 'Pokémon ngất ở trận Boss hồi lại sau 60 giây',
      text: 'Con bị ngất về túi nghỉ 60 giây, game tự gọi con kế tiếp trong đội ra thay. Đội đủ 6 con thì gần như lúc nào cũng có người đánh Boss.' },
    { id: 'shedinja', cx: 'types', title: 'Shedinja chỉ có 1 máu mà rất khó hạ',
      text: 'Nó chỉ trúng đòn khắc hệ: Lửa, Bay, Đá, Ma và Bóng Tối. Không có mấy hệ đó thì làm nó bỏng hoặc trúng độc, mất 1 máu là gục.' },

    { id: 'ray-toan-can-chien', cx: 'moves', title: 'Đội toàn cận chiến gặp Rayquaza là bó tay',
      text: 'Con đi bộ chỉ có chiêu đánh gần sẽ phải đứng chờ khi Rayquaza đang bay. Mỗi con nên có ít nhất một chiêu đánh xa, thiếu thì dùng Thẻ Đổi Chiêu Thức.' },
    { id: 'bong-cong', cx: 'moves', title: 'Làm bỏng con đánh vật lý',
      text: 'Pokémon bị bỏng mất máu dần và giảm 20% Công vật lý. Chiêu hệ Lửa có 22% gây bỏng, Scald tuy hệ Nước nhưng tới 34%. Con đánh đặc biệt thì không bị giảm sức.' },
    { id: 'tinh-cach', guide: 'nature-moves-types', title: 'Chọn tính cách theo loại chiêu',
      text: 'Con đánh vật lý hợp Cứng Cỏi (+Công) hoặc Vui Vẻ (+Tốc độ). Con đánh đặc biệt hợp Khiêm Tốn (+Công Phép) hoặc Nhút Nhát (+Tốc độ). Chọn ngược là mất 10% đúng chỉ số cần nhất.' },
    { id: 'pha-khien', cx: 'moves', title: 'Đối thủ hay giơ khiên, dựng tường?',
      text: 'Brick Break, Psychic Fangs phá luôn Protect, Reflect và Light Screen. Vào Tra cứu → Chiêu thức, chọn lọc "Phá khiên / Tường" để xem đủ danh sách.' },
    { id: 'levitate', cx: 'abilities', title: 'Chiêu Đất đánh trượt con lơ lửng, trừ khi…',
      text: 'Đặc tính Levitate miễn nhiễm chiêu hệ Đất. Bắn nó rơi xuống trước bằng Smack Down hoặc Rock Slide, trong 6 giây sau đó Earthquake đánh trúng bình thường.' },
    { id: 'rank-lv50', guide: 'pvp-rank', title: 'Vào Rank, ai cũng là Lv.50',
      text: 'Con mới bắt không hề thiệt về cấp so với con Lv.100 của người khác. Thứ tạo khác biệt là loài, bộ chiêu, tính cách, Đặc tính và số sao trùng sinh.' },

    { id: 'ray-bay-ap-sat', cx: 'pokedex', title: 'Pokémon bay vẫn áp sát được Rayquaza',
      text: 'Con đi bộ không với tới, nhưng con bay như Dragonite, Salamence đánh gần Rayquaza bình thường. Đội không có chiêu bắn rơi thì nhớ mang theo một con bay.' },
    { id: 'dong-bang-lua', cx: 'moves', title: 'Đừng đánh Lửa vào con đang đóng băng',
      text: 'Đòn Lửa đau hơn 35% nhưng làm tan băng ngay, đối thủ cử động lại được. Muốn giữ nó đóng băng lâu hơn thì đánh tiếp bằng chiêu Băng.' },
    { id: 'khong-che-nhon', cx: 'moves', title: 'Thôi miên hoài thì đối thủ sẽ nhờn',
      text: 'Hypnosis, Confuse Ray, Taunt dùng lần đầu rất dễ trúng, nhưng tới lần thứ ba chỉ còn khoảng một nửa. Hệ Bóng Tối và hệ Tâm Linh còn chống giỏi hơn nữa.' },
    { id: 'dragonite-day-mau', cx: 'abilities', title: 'Dragonite còn đầy máu thì rất lì',
      text: 'Dragonite và Lugia có thể mang Đặc tính Multiscale: giảm 38% sát thương khi đang đầy máu. Đánh mẻ một ít trước, rồi hãy tung đòn mạnh.' },
    { id: 'hoi-mau-giam', cx: 'moves', title: 'Hồi máu nhiều lần thì yếu dần',
      text: 'Trong một trận, chiêu hồi máu dùng lần đầu được 100%, lần hai còn 60%, lần ba 35%, sau đó chỉ 20%. Gặp con hay hồi máu, cứ kiên nhẫn đánh tiếp là hạ được.' },
    { id: 'boss-mega', guide: 'boss-raid', title: 'Boss có thể hóa Mega khi còn nửa máu',
      text: 'Boss có dạng Mega thì lúc tụt xuống 50% máu có thể biến hình, và hệ của nó cũng có thể đổi theo. Để sẵn trong đội một con khắc hệ mới.' },

    { id: 'ultra-necrozma', cx: 'types', title: 'Ultra Necrozma cũng là rồng trời',
      text: 'Nó bay cao như Rayquaza, con đi bộ không đánh gần tới. Cách trị giống nhau: bắn rơi, ru ngủ, đóng băng, hoặc đưa con bay ra. Chiêu Ma và Bóng Tối khắc được nó.' },
    { id: 'the-than', cx: 'moves', title: 'Tiếng hét đánh xuyên Búp Bê Thế Thân',
      text: 'Đối thủ núp sau Substitute thì dùng chiêu âm thanh như Hyper Voice, Bug Buzz, Boomburst: đòn đi thẳng vào nó, không vướng búp bê.' },
    { id: 'tick-suc', cx: 'moves', title: 'Đối thủ đang cộng dồn sức mạnh?',
      text: 'Knock Off và Thief xóa phần Công, Công Phép nó vừa tăng, còn cướp thêm 15% Nộ. Haze thì đưa mọi chỉ số tăng giảm của cả hai bên về ban đầu.' },
    { id: 'thu-tu-doi', guide: 'chat-commands', title: 'Tự chọn con nào ra trước ở Rank',
      text: 'Lúc đăng ký Rank, chat "chon 2 3 1" để chọn đúng ba con theo ô túi và thứ tự ra sân. Nên cho con đặt bẫy hoặc gọi thời tiết ra đầu tiên. Mỗi đội chỉ được một Huyền thoại.' },
    { id: 'solar-beam', cx: 'moves', title: 'Trời nắng, Solar Beam bắn ngay không cần gồng',
      text: 'Bình thường chiêu này phải gồng một lúc và rất dễ bị đối thủ lao vào đánh. Có nắng là bắn liền. Gặp mưa, tuyết hoặc bão cát thì yếu đi 25%.' },
    { id: 'dac-tinh-an', guide: 'nature-moves-types', title: 'Đặc tính ẩn: khoảng 10 con mới có 1',
      text: 'Con nào có Đặc tính ẩn sẽ hiện nhãn tím "Ẩn" trong chi tiết Pokémon, và tiến hóa lên vẫn giữ. Bắt được con như vậy thì đừng vội thả.' },

    { id: 'dragon-ascent', cx: 'moves', title: 'Rayquaza yếu nhất ngay sau Dragon Ascent',
      text: 'Đánh xong Bí kíp này, nó tự giảm 28% Thủ và Thủ Phép trong 10 giây. Đó là lúc đưa con mạnh nhất của bạn ra.' },
    { id: 'gravity', cx: 'moves', title: 'Gravity: cả sân không ai bay được',
      text: 'Trong 10,5 giây, mọi Pokémon đang bay bị kéo xuống đất và khả năng né giảm khoảng một nửa. Metagross, Bronzong, Starmie học được chiêu này.' },
    { id: 'hap-thu', cx: 'abilities', title: 'Đánh nhầm hệ là hồi máu cho đối thủ',
      text: 'Volt Absorb ăn chiêu Điện, Water Absorb ăn chiêu Nước, mỗi lần hồi 18% máu. Lightning Rod và Flash Fire thì ăn chiêu rồi mạnh lên 22%. Tra Đặc tính trước khi chọn con ra sân.' },
    { id: 'huc-vang', cx: 'pokedex', title: 'Con nhỏ rất dễ bị húc văng',
      text: 'Tauros, Rhyperior, Mamoswine, Aggron lấy đà húc trúng con nhỏ, nhẹ là hất văng, phải một lúc mới đứng dậy đánh tiếp. Gặp mấy con này thì đưa con nặng ra đỡ.' },
    { id: 'thoi-tiet', cx: 'moves', title: 'Mưa và nắng đổi hẳn trận đấu',
      text: 'Trời mưa: chiêu Nước mạnh thêm 25%, chiêu Lửa yếu đi 20%. Trời nắng thì ngược lại. Bão cát giúp hệ Đá, Đất, Thép cứng hơn 20%, tuyết giúp hệ Băng cứng hơn 25%.' },
    { id: 'trung-sinh', guide: 'rebirth', title: 'Lv.100 chưa phải là hết',
      text: 'Pokémon tiến hóa cuối đạt Lv.100 có thể trùng sinh: về Lv.1, đổi lại mọi chỉ số tăng 5% mỗi sao, tối đa 5 sao. Sao vẫn có tác dụng trong Rank.' },

    { id: 'ray-danh-xa', cx: 'moves', title: 'Rayquaza chỉ biết đánh xa',
      text: 'Trừ Bí kíp Dragon Ascent, Rayquaza không có đòn cận chiến nào. Vì vậy mấy loại khiên phạt người đánh gần không làm gì được nó. Light Screen thì giảm 38% sát thương chiêu đặc biệt.' },
    { id: 'air-lock', cx: 'abilities', title: 'Rayquaza tắt luôn thời tiết',
      text: 'Khi Rayquaza còn trên sân, mưa, nắng, bão cát và tuyết mất tác dụng với cả hai bên. Đội bạn dựa vào thời tiết thì lo hạ nó trước. Nó gục mà thời tiết chưa hết giờ thì có tác dụng trở lại.' },
    { id: 'foul-play', cx: 'moves', title: 'Đối thủ càng khỏe, Foul Play càng đau',
      text: 'Foul Play lấy Công của chính đối thủ để tính sát thương, hợp để trị con Công cao. Body Press thì lấy Thủ của mình làm Công, hợp với con trâu bò.' },
    { id: 'trick-room', cx: 'moves', title: 'Trick Room: chậm lại thành nhanh',
      text: 'Trong 11,5 giây, con có tốc độ thấp hơn được ra đòn nhanh hơn. Bronzong, Gengar học được chiêu này, rất hợp đi cùng mấy con chậm mà khỏe như Snorlax, Rhyperior.' },
    { id: 'destiny-bond', cx: 'moves', title: 'Cẩn thận khi kết liễu Gengar',
      text: 'Gengar có thể dùng Destiny Bond: trong 9 giây, ai hạ nó sẽ mất 38% máu tối đa. Con của bạn yếu máu thì đổi con khác vào kết liễu.' },
    { id: 'tiem-huyet-thanh', guide: 'serum-machine', title: 'Trùng sinh trước, tiêm huyết thanh sau',
      text: 'Pokémon đã thành Rocket Shadow thì không trùng sinh thêm được, nhưng vẫn giữ số sao đang có. Lên đủ sao rồi hãy dùng Cỗ máy huyết thanh.' },

    { id: 'mat-san', cx: 'pokedex', title: 'Mặt sân cũng ảnh hưởng trận đấu',
      text: 'Sân cát làm Pokémon đi bộ chậm lại 5 tới 12%, càng nặng càng lún; hệ Đất, Đá, Thép đi như thường. Sân băng thì trơn, khó dừng và khó đổi hướng, trừ hệ Băng.' },
    { id: 'mien-trang-thai', cx: 'types', title: 'Hệ nào miễn trạng thái nào?',
      text: 'Lửa không bị bỏng, Điện không bị tê liệt, Băng không bị đóng băng, Độc và Thép không bị trúng độc. Hệ Cỏ không dính các chiêu phấn như Spore, Sleep Powder.' },
    { id: 'danh-thuc', cx: 'moves', title: 'Đối thủ đang ngủ thì đánh gì?',
      text: 'Đòn càng mạnh càng dễ làm nó tỉnh. Dream Eater thì không đánh thức mà còn hồi máu cho bạn, bằng 35% sát thương gây ra.' },
    { id: 'it-mau-cang-manh', cx: 'moves', title: 'Càng ít máu càng nguy hiểm',
      text: 'Khi Pokémon còn dưới 40% máu, Flail và Reversal mạnh thêm từ 25% tới 75%. Gặp con có chiêu này thì đừng để nó sống dai lúc gần cạn máu.' },
    { id: 'can-nang', cx: 'moves', title: 'Đối thủ nặng cũng là điểm yếu',
      text: 'Low Kick và Grass Knot mạnh thêm tới 55% khi đánh con nặng. Heavy Slam và Heat Crash thì ngược lại: mình nặng hơn đối thủ càng nhiều, đòn càng đau.' },
    { id: 'thach-dau', link: 'challenge', title: 'Muốn đấu riêng với bạn bè?',
      text: 'Vào Thách đấu để tự mở phòng 1 đấu 1: chọn số Pokémon, số lần Mega, Lv.50 hay cấp thật. Hết giờ thì bên còn nhiều Pokémon hơn thắng, bằng nhau thì so phần trăm máu.' },

    { id: 'chum-bay', cx: 'moves', title: 'Dọn bẫy trên sân bằng Rapid Spin',
      text: 'Rapid Spin quét sạch Đá Nhọn, Chông Đất, Gai Độc bên mình và tăng 32% Tốc độ. Blastoise, Excadrill học được. Pokémon bay thì vốn không dính Chông Đất và Gai Độc.' },
    { id: 'tat-trung', cx: 'moves', title: 'Mệt vì đối thủ né hoài?',
      text: 'Aura Sphere, Swift, Aerial Ace là đòn tự tìm mục tiêu, đối thủ không né được. Uy lực không cao nhất nhưng chắc trúng, rất hợp để trị con nhanh.' },
    { id: 'don-duoi-dat', cx: 'moves', title: 'Trốn dưới đất vẫn trúng Earthquake',
      text: 'Con đang dùng Dig chui xuống đất né được hầu hết đòn, nhưng Earthquake và Bulldoze vẫn trúng, lại còn mạnh gấp rưỡi.' },
    { id: 'bikip-50', guide: 'bikip-system', title: 'Bí kíp không hạ được con đầy máu',
      text: 'Trong PvP, mỗi lần tung Bí kíp lấy nhiều nhất 50% máu tối đa của đối thủ. Vì vậy đội mạnh cần cả con bào máu lẫn con kết liễu, đừng trông vào một đòn.' },
    { id: 'chi-mang', cx: 'moves', title: 'Có những chiêu chí mạng tới 40%',
      text: 'Đòn thường chỉ có 8% chí mạng, còn Stone Edge, Night Slash, Leaf Blade, Shadow Claw thì tới 40%. Trúng chí mạng là đau hơn 45%.' },
    { id: 'day-tui', link: 'team', title: 'Túi đầy thì không ném bóng được',
      text: 'Khi Đội hình và mọi Box đều đầy, bạn sẽ không ném được bóng bắt Boss. Bóng không mất, nhưng lỡ con ngon thì tiếc. Nhớ dọn bớt chỗ trước khi vào trận.' },

    { id: 'cho-lich-su', link: 'market', title: 'Xem giá thật trước khi mua bán ở Chợ',
      text: 'Vào Cửa hàng → Chợ → Lịch sử trao đổi để xem món đó đã bán giá bao nhiêu. Đăng bán tốn 5 xu mỗi lần và không hoàn lại, nên định giá cho chắc rồi hãy đăng.' },
    { id: 'manh-bikip', link: 'bikip', title: 'Mảnh Bí kíp thừa đừng bỏ phí',
      text: 'Đủ 10 mảnh cùng loại là mở khóa Bí kíp đó vĩnh viễn. Mảnh không dùng tới có thể đăng bán ở Chợ cho người đang thiếu.' },
    { id: 'im-lang', guide: 'chat-commands', title: 'Im lặng lâu là Pokémon về túi',
      text: 'Không tương tác 3 phút, hoặc 5 phút không chat và không tặng quà, game sẽ tự thu Pokémon của bạn về. Chỉ cần chat "vao" là ra sân lại.' },
  ];

  global.PKM_TIPS = Object.freeze(tips.map(Object.freeze));
})(typeof window !== 'undefined' ? window : globalThis);
