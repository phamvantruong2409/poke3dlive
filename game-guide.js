// =============================================================================
// Cẩm nang Hướng dẫn & Giải thích cơ chế game — PKM Live Web Portal
// Dùng trong Tra cứu → Hướng dẫn (#codex/guide), hoạt động cho cả khách và người chơi.
// Dữ liệu dạng cấu trúc thuần (app.js tự escapeHtml khi render).
// =============================================================================
(function (global) {
  'use strict';

  const categories = Object.freeze([
    { id: 'start', name: 'Bắt đầu & Lệnh chat', tone: 'cyan' },
    { id: 'modes', name: 'Chế độ & Sự kiện', tone: 'rocket' },
    { id: 'items', name: 'Vật phẩm & Bóng', tone: 'gold' },
    { id: 'power', name: 'Tăng sức mạnh', tone: 'emerald' },
    { id: 'web', name: 'Web Portal & Chợ', tone: 'indigo' },
  ]);

  const entries = Object.freeze([
    // ── BẮT ĐẦU & LỆNH CHAT ───────────────────────────────────────────────────
    {
      id: 'quick-start',
      cat: 'start',
      icon: '🚀',
      title: 'Hướng dẫn tân thủ',
      short: '3 bước cơ bản để tham gia đánh Boss, bắt Pokémon và đồng bộ tài khoản lên web.',
      tags: ['tân thủ', 'bắt đầu', 'vào sân', 'liên kết'],
      intro: 'Bạn chỉ cần xem buổi live TikTok và bình luận trực tiếp — mọi Pokémon, cấp độ, xu và vật phẩm đều tự động lưu theo tài khoản TikTok của bạn.',
      sections: [
        {
          heading: '3 bước chơi ngay',
          steps: [
            { label: 'Ra sân đánh Boss', text: 'Khi đang ở pha Boss Raid, chat "vao" (hoặc "thamgia") trên live để đưa Pokémon đầu tiên trong đội hình vào chiến đấu.' },
            { label: 'Bắt Pokémon sau trận', text: 'Khi Boss bị hạ và chuyển sang pha thu phục, chat "bat", "nem" hoặc "quang" để ném bóng. Mỗi người có 1 lần bắt thường miễn phí mỗi Boss.' },
            { label: 'Liên kết Web Portal', text: 'Đăng ký/đăng nhập trên web bằng đúng ID TikTok, lấy mã xác minh rồi chat mã đó lên live để quản lý Đội hình, Box, Túi đồ, Bí kíp, Điểm danh và Chợ trao đổi.' },
          ],
        },
        {
          heading: 'Mẹo cho người mới',
          bullets: [
            'Mọi lệnh chat đều không phân biệt chữ hoa/thường và không cần dấu.',
            'Đội hình chính gồm 6 ô (#1–#6); bạn có thể sắp xếp lại thứ tự trên web hoặc chat "xep [ô1] [ô2]" trên live.',
            'Vào web điểm danh hằng ngày để nhận thêm Bóng, Kẹo EXP, Đá Đổi Tính Cách, Thẻ Đổi Chiêu và Rương Bí Kíp.',
          ],
        },
      ],
      actions: [
        { label: 'Xem Bảng lệnh chat', guide: 'chat-commands' },
        { label: 'Liên kết & đồng bộ', guide: 'account-sync' },
      ],
    },
    {
      id: 'chat-commands',
      cat: 'start',
      icon: '💬',
      title: 'Bảng lệnh chat trên live',
      short: 'Tổng hợp đầy đủ các lệnh chat điều khiển Pokémon, xem túi, trùng sinh, vote và PvP.',
      tags: ['lệnh', 'chat', 'vao', 'bat', 'doi', 'balo', 'xep', 'bo', 'trungsinh'],
      intro: 'Các lệnh chat hoạt động trực tiếp trên bình luận TikTok LIVE. Có thể gõ không dấu (ví dụ "doi 2", "xep 1 8").',
      sections: [
        {
          heading: 'Chiến đấu & Thu phục',
          table: {
            head: ['Lệnh', 'Tác dụng', 'Ví dụ'],
            rows: [
              ['vao / thamgia', 'Đưa Pokémon vào sân đánh Boss Raid hoặc đăng ký vòng PvP đang mở', 'vao'],
              ['bat / nem / quang', 'Ném bóng bắt Boss ở pha thu phục (mỗi người 1 lần bắt thường miễn phí)', 'bat'],
              ['doi [1-6]', 'Đổi sang Pokémon ở ô 1–6 trong Đội hình chính (trong PvP có thể gõ nhanh 1–6)', 'doi 2'],
              ['[số]', 'Chọn vùng trên bản đồ hành trình (1 đến 9) hoặc chế độ PvP đang mở', '4'],
            ],
          },
        },
        {
          heading: 'Quản lý túi, Bí kíp & Trùng sinh',
          table: {
            head: ['Lệnh', 'Tác dụng', 'Ví dụ'],
            rows: [
              ['balo / tui / box', 'Hiển thị nhanh Đội hình chính (#1–#6) hoặc Box trên màn hình live (không hiện lúc bản đồ chọn vùng đang mở)', 'balo'],
              ['xep [ô1] [ô2]', 'Đổi chỗ 2 Pokémon giữa Đội hình (#1–#6) và Box', 'xep 3 1'],
              ['bikip / bk / manh', 'Mở bảng xem nhanh mảnh Bí kíp đang sở hữu', 'bikip'],
              ['trungsinh [1-6]', 'Trùng sinh Pokémon tiến hóa cuối Lv.100 (cần chat xác nhận lại trong 30 giây)', 'trungsinh 3 ok'],
              ['bo [ô]', 'Thả bỏ vĩnh viễn Pokémon ở ô chỉ định (cẩn thận trước khi dùng)', 'bo 7'],
            ],
          },
        },
        {
          heading: 'PvP & Giải Champions Cup',
          table: {
            head: ['Lệnh', 'Tác dụng', 'Ví dụ'],
            rows: [
              ['chon [ô...]', 'Chọn danh sách và thứ tự Pokémon ra sân khi đăng ký / ghép trận PvP', 'chon 2 3 1'],
              ['dau [ô]', 'Chọn Pokémon ra sân đầu tiên (lead)', 'dau 2'],
              ['ghep / ok / dongy', 'Mời hoặc chấp nhận ghép đội ở chế độ PvP 2v2 có đồng đội', 'ok'],
              ['mega', 'Tiến hóa Mega trong trận Champions Cup (mỗi trận 1 con, giữ tới khi ngất/đổi ra)', 'mega'],
            ],
          },
        },
      ],
      note: 'Vì TikTok đôi khi ẩn 2 bình luận giống hệt nhau, ở bước xác nhận (như Trùng sinh) hãy thêm chữ ở cuối, ví dụ "trungsinh 3 ok".',
    },
    {
      id: 'tiktok-gifts',
      cat: 'start',
      icon: '🎁',
      title: 'Quà tặng TikTok trên live',
      short: 'Tác dụng chính xác của Bắn tim, Bánh vòng, Súng bắn tiền, Logo TikTok và Hoa hồng.',
      tags: ['quà', 'gift', 'bắn tim', 'bánh vòng', 'súng bắn tiền', 'tiktok', 'hoa hồng'],
      intro: 'Quà tặng hỗ trợ ném bóng tỉ lệ cao hơn khi bắt Boss, hoặc kích hoạt tiến hóa / hóa Mega ngay trên sân.',
      sections: [
        {
          heading: 'Bảng quy đổi quà tặng',
          table: {
            head: ['Quà TikTok', 'Hiệu ứng trong game'],
            rows: [
              ['Bắn tim (Finger Heart / Hand Heart / Heart Me)', 'Tặng Ultra Ball (tỉ lệ bắt cao hơn bóng thường).'],
              ['Bánh vòng (Doughnut)', 'Tặng Premier / Premium Ball (tỉ lệ bắt rất cao).'],
              ['Súng bắn tiền (Money Gun)', 'Tặng Master Ball (bắt chắc chắn 100%).'],
              ['Logo TikTok', 'Nếu Pokémon còn bậc tiến hóa thì tiến hóa 1 bậc/quà; nếu đã bậc cuối (hoặc có dạng Mega) thì hóa Mega hoặc Phóng to 30 giây/quà.'],
              ['Hoa hồng (Rose)', 'Quà cổ vũ (không hồi HP).'],
            ],
          },
        },
        {
          heading: 'Khi tặng bóng lúc ngoài pha bắt',
          bullets: [
            'Nếu tặng Ultra / Premier / Master Ball đúng lúc Boss đang ở pha thu phục (chưa ai bắt), hệ thống tự ném ngay lập tức.',
            'Nếu Boss đã bị bắt xong, hết giờ bắt, hoặc tặng ngoài pha thu phục, quả bóng dư sẽ tự động cất an toàn vào Túi đồ của bạn để dùng lần sau.',
          ],
        },
      ],
      note: 'Pokémon dạng Rocket Shadow không thể tiến hóa Mega khi nhận quà Logo TikTok.',
    },

    // ── CHẾ ĐỘ & SỰ KIỆN ──────────────────────────────────────────────────────
    {
      id: 'boss-raid',
      cat: 'modes',
      icon: '⚔️',
      title: 'Đánh Boss Raid & Tỉ lệ bắt',
      short: 'Cơ chế cả phòng cùng hạ Boss, bảng sát thương và thứ tự tỉ lệ bắt các loại bóng.',
      tags: ['boss', 'raid', 'bắt', 'tỉ lệ', 'sát thương'],
      intro: 'Boss Raid là chế độ chính trên live: nhiều người chơi cùng tung Pokémon ra sân để hạ gục Boss và nhận EXP, sau đó tranh thủ bắt Boss.',
      sections: [
        {
          heading: 'Cách diễn ra 1 lượt Boss',
          steps: [
            { label: 'Xuất hiện Boss', text: 'Hệ thống hiển thị cấp độ, hệ, HP và mức giảm sát thương của Boss cùng bảng Top sát thương bên trái.' },
            { label: 'Tham chiến', text: 'Chat "vao" để đưa Pokémon ra sân. Khi Pokémon của bạn ngất hoặc muốn đổi hệ khắc chế, chat "doi [1-6]".' },
            { label: 'Pha thu phục', text: 'Boss gục sẽ mở pha "CHAT BẮT". Chat "bat" / "nem" / "quang" để ném 1 lần miễn phí (hoặc tặng quà bóng để ném thêm). Ai bắt trúng trước sẽ sở hữu Boss.' },
          ],
        },
        {
          heading: 'Thứ tự tỉ lệ bắt',
          bullets: [
            'Bóng thường < Ultra Ball < Premier (Premium) Ball < Master Ball (luôn 100%).',
            'Tỉ lệ thực tế thay đổi theo độ hiếm của Boss (thường, mạnh, Huyền thoại) và luôn hiển thị rõ ngay trên thanh "CHAT BẮT" lúc thu phục.',
            'Nếu đang có sẵn bóng hiếm trong túi, vào Web Portal → Túi đồ → Bóng để chọn loại bóng muốn ưu tiên ném (mặc định hệ thống tự ưu tiên bóng mạnh hơn, hết thì quay về bóng thường).',
          ],
        },
      ],
      actions: [
        { label: 'Mở Túi đồ (chọn bóng)', tab: 'bag' },
        { label: 'Xem Bảng khắc hệ', cx: 'types' },
      ],
    },
    {
      id: 'boss-journey',
      cat: 'modes',
      icon: '🗺️',
      title: 'Hành trình thu phục',
      short: 'Cả phòng chọn vùng trên bản đồ Việt Nam để săn Boss hiếm, Huyền thoại và mảnh Bí kíp.',
      tags: ['hành trình', 'journey', 'vote', 'ải', 'vùng', 'bản đồ', 'việt nam'],
      intro: 'Trước mỗi hành trình, khán giả cùng chọn 1 trong 9 vùng trên bản đồ Việt Nam. Mỗi vùng có 5 Boss ở 5 địa danh, con cuối là trùm vùng (loài mạnh, Nghịch lý, Siêu thú, Huyền thoại hoặc Huyền ảo).',
      sections: [
        {
          heading: 'Cách tham gia',
          bullets: [
            'Khi bản đồ hiện lên, chat số từ 1 đến 9 trước khi hết giờ. Muốn đổi thì gõ lại số khác.',
            'Vùng có nhiều phiếu nhất sẽ được đi, đánh lần lượt từng địa danh cho tới trùm vùng.',
            'Vùng đi rồi sẽ khoá tới hết vòng. Đi đủ 9 vùng thì bản đồ mở lại với Boss mới.',
            'Khoảng một nửa số vùng mang Bí kíp (tên ghi trên thẻ của vùng). Các vùng còn lại để săn Pokémon hiếm.',
            'Cứ 3 hành trình, cả đoàn ghé Đấu trường PvP một lần.',
            'Nếu Radar Đội Rocket đạt đủ mốc tim giữa chừng, trận Boss Rocket sẽ chen vào trước ải kế tiếp rồi tự quay lại đúng vùng và đúng ải đang đi dở.',
          ],
        },
      ],
    },
    {
      id: 'rocket-shadow',
      cat: 'modes',
      img: 'assets/rocket-shadow/serum-vial.png',
      title: 'Sự kiện Đội Rocket (Project RX)',
      short: 'Tích đủ 3.000 tim để gọi Boss Rocket siêu khủng (HP ×4, +25% ST), săn 10 loại huyết thanh.',
      tags: ['rocket', 'shadow', 'project rx', 'radar', '3000', 'tim', 'huyết thanh', 'cỗ máy', 'hạ gục cuối'],
      intro: 'Khi cả phòng live tích đủ 3.000 tim trên Radar Rocket, Đội Rocket sẽ khóa mục tiêu và đột kích bằng 1 trong 10 Pokémon dạng Rocket Shadow siêu mạnh.',
      sections: [
        {
          heading: 'Cơ chế Radar & Thời điểm xuất hiện',
          bullets: [
            'Radar Rocket đếm tổng tim live của cả server (mặc định 0 / 3.000 tim). Khi chạm mốc sẽ khóa lại (không cộng dồn tim dư) và reset về 0 sau khi trận Rocket kết thúc.',
            'Nếu đang ở pha bắt Boss thường → chờ bắt xong mới ra. Nếu đang PvP hoặc giải Champions Cup → chờ hết lượt PvP/giải mới ra.',
            'Nếu đang trong Hành trình thu phục → chèn trước ải kế tiếp, đánh xong Rocket sẽ quay lại đúng vùng và ải đó.',
          ],
        },
        {
          heading: 'Luật trận Boss Rocket',
          bullets: [
            'Mở màn bằng ảnh cut-in 5 giây của thành viên Đội Rocket triệu hồi Boss.',
            'Boss Rocket có HP cố định 200.000 HP (riêng Tyranitar Rocket 300.000 HP), sát thương tăng +25%, kích cỡ to gấp đôi (+100%).',
            'Thời gian tối đa: 4 phút. Hết 4 phút Boss sẽ rút lui và không có pha bắt bóng.',
            'Chỉ duy nhất người hạ gục boss cuối cùng (tính người chơi thật, bỏ qua bot) nhận +1 ống huyết thanh đúng loài đó.',
            'Nếu hết 4 phút hoặc chỉ có bot gây sát thương, sẽ không ai nhận huyết thanh.',
          ],
        },
        {
          heading: 'Chỉ số & Cơ chế Cuồng loạn khi sở hữu',
          bullets: [
            'Chỉ số cơ bản được cường hóa mạnh và trâu hơn bản thường ở mọi chế độ (kể cả PvP Rank & Champions Cup): HP +28%, Công / Công ĐB +25%, Thủ / Thủ ĐB +20%, Tốc độ +12%.',
            'Đánh Boss Raid (PvE): chiến đấu bình thường, không bị cuồng loạn.',
            'PvP đánh đơn (hoặc khi đồng đội đã ngất): mỗi đòn tấn công có 20% cuồng loạn tự gây sát thương bản thân (80% đánh địch bình thường).',
            'PvP đánh đồng đội (2v2 còn đồng đội trên sân): mỗi đòn tấn công có 20% đánh đồng đội, 20% tự đánh bản thân (60% đánh địch bình thường).',
            'Sát thương cuồng loạn bằng 10% HP tối đa mục tiêu (đòn thường) hoặc 15% (tuyệt kỹ, tiêu hao thanh Nộ) — có thể đánh gục luôn (về 0 HP) cả bản thân lẫn đồng đội.',
            'Pokémon dạng Rocket Shadow không thể tiến hóa Mega và không thể trùng sinh thêm (nếu con thường đã có sao ★ trước khi tiêm thì vẫn giữ nguyên số sao đó, nhưng không lên thêm được nữa).',
          ],
        },
        {
          heading: 'Danh sách 10 Pokémon Đội Rocket',
          dynamic: 'rocket',
        },
      ],
      actions: [
        { label: 'Xem Ống & Cỗ máy huyết thanh', guide: 'serum-machine' },
        { label: 'Mở Túi đồ → Huyết thanh', tab: 'bag' },
      ],
    },
    {
      id: 'pvp-rank',
      cat: 'modes',
      icon: '🏆',
      title: 'PvP, Rank tuần & Champions Cup',
      short: 'Thể thức đấu 1v1/2v2, cách tính điểm, 6 bậc hạng tuần và luật giải Champions Cup.',
      tags: ['pvp', 'rank', 'xếp hạng', 'tuần', 'champions', 'cup', 'giải đấu', 'bá chủ'],
      intro: 'Sau mỗi chu kỳ Boss, game mở vòng PvP/Rank để người chơi so tài đội hình. Mọi Pokémon trong Rank và Champions Cup đều được chuẩn hóa về Lv.50 để thi đấu công bằng.',
      sections: [
        {
          heading: 'Tính điểm & Reset Rank tuần',
          bullets: [
            'Thắng: +2 điểm · Hòa: +1 điểm · Thua: -1 điểm (tối thiểu 0 điểm).',
            'Rank tuần tự reset vào 0h00 Chủ nhật (hết thứ Bảy) theo giờ Việt Nam.',
            'Cuối tuần, Top 1 / Top 2 / Top 3 trên bảng xếp hạng nhận thưởng Bí kíp tuần.',
          ],
        },
        {
          heading: '6 bậc hạng',
          table: {
            head: ['Bậc hạng', 'Mốc điểm tối thiểu'],
            rows: [
              ['Tập Sự', '0 điểm'],
              ['Chiến Binh', '10 điểm'],
              ['Tinh Anh', '30 điểm'],
              ['Bậc Thầy', '60 điểm'],
              ['Chiến Thần', '100 điểm'],
              ['Bá Chủ', '300 điểm'],
            ],
          },
        },
        {
          heading: 'Giải đấu Pokémon Champions Cup',
          bullets: [
            'Cần sở hữu ít nhất 10 Pokémon (Túi + Box) để đăng ký. Chọn 6 con khác loài, tối đa 1 Huyền thoại hoặc Huyền ảo.',
            'Loại trực tiếp 1 trận/cặp, mọi Pokémon về Lv.50, không tiến hóa trong giải (vẫn tính sao trùng sinh và Bí kíp).',
            'Trong trận có thể chat "mega" để tiến hóa Mega (mỗi trận 1 con, giữ tới khi ngất hoặc đổi ra) và chat "doi [ô]" để đổi Pokémon.',
            'Top 1: 1 Master Ball, 1 Premier Ball, 5 Đá Đổi Tính Cách, 2 Kẹo EXP Lớn.',
            'Top 2: 2 Premier Ball, 3 Đá Đổi Tính Cách, 1 Kẹo EXP Lớn.',
            'Top 3, 4: 1 Premier Ball, 1 Ultra Ball, 2 Đá Đổi Tính Cách, 1 Kẹo EXP Vừa.',
            'Top 8: 1 Premier Ball, 1 Đá Đổi Tính Cách.',
            'Tham gia (các tuyển thủ còn lại): 1 Premier Ball sau khi giải kết thúc.',
          ],
        },
      ],
      actions: [
        { label: 'Xem Bảng xếp hạng', tab: 'board' },
      ],
    },

    // ── VẬT PHẨM & BÓNG ───────────────────────────────────────────────────────
    {
      id: 'shop-items',
      cat: 'items',
      img: 'assets/shop/exp-candy-l.webp',
      title: 'Vật phẩm Cửa hàng & Giá xu',
      short: 'Công dụng và giá xu chi tiết của từng vật phẩm đang bán trên Web Portal.',
      tags: ['cửa hàng', 'shop', 'vật phẩm', 'kẹo exp', 'đá tính cách', 'thẻ đổi chiêu', 'rương bí kíp', 'box', 'xu'],
      intro: 'Vật phẩm mua trong Cửa hàng sẽ vào thẳng Túi đồ và có thể sử dụng ngay trên web (kể cả khi máy live đang tắt).',
      sections: [
        {
          heading: 'Danh sách vật phẩm hiện có',
          dynamic: 'shop',
        },
        {
          heading: 'Lưu ý khi sử dụng',
          bullets: [
            'Kẹo EXP & Đá Đổi Tính Cách dùng trong Túi đồ → Vật phẩm → chọn Pokémon đích.',
            'Thẻ Đổi Chiêu Thức dùng trong chi tiết từng Pokémon → Đổi chiêu (chiêu công đổi công, chiêu hỗ trợ đổi hỗ trợ; đổi lỗi không mất thẻ; đổi lại chiêu gốc hoặc chiêu đã từng mở khóa trên cùng Pokémon miễn phí 0 thẻ).',
            'Rương Mảnh Bí Kíp mở ra ngẫu nhiên 3 mảnh bí kíp bất kỳ.',
            'Gói 10 Thẻ Đổi Chiêu và Gói 10 Đá Đổi Tính Cách có giá 50 xu (tiết kiệm 50% so với mua lẻ).',
          ],
        },
      ],
      actions: [
        { label: 'Mở Cửa hàng', tab: 'shop' },
        { label: 'Mở Túi đồ', tab: 'bag' },
      ],
    },
    {
      id: 'pokeballs',
      cat: 'items',
      img: 'assets/shop/master-ball.svg',
      title: 'Các loại Bóng bắt Pokémon',
      short: 'Phân biệt Bóng thường, Ultra Ball, Premier Ball, Master Ball và cách chọn bóng ném.',
      tags: ['bóng', 'ball', 'master ball', 'premier ball', 'premium ball', 'ultra ball', 'poke ball'],
      intro: 'Có 4 loại bóng dùng ở pha thu phục Boss. Bạn có thể xem số lượng và chọn loại bóng ưu tiên ném trong mục Túi đồ → Bóng.',
      sections: [
        {
          heading: 'So sánh 4 loại bóng',
          table: {
            head: ['Loại bóng', 'Độ mạnh', 'Cách nhận'],
            rows: [
              ['Bóng thường (Poké Ball)', 'Cơ bản', 'Miễn phí 1 lần mỗi lượt bắt Boss khi chat "bat".'],
              ['Ultra Ball', 'Cao hơn bóng thường', 'Cửa hàng xu (10 bóng = 10 xu), quà Bắn tim trên live, điểm danh, giải thưởng.'],
              ['Premier / Premium Ball', 'Rất cao', 'Cửa hàng xu (5 bóng = 30 xu), quà Bánh vòng trên live, điểm danh, giải thưởng.'],
              ['Master Ball', 'Chắc chắn 100%', 'Cửa hàng xu (1 bóng = 100 xu), quà Súng bắn tiền trên live, Top 1 Champions Cup.'],
            ],
          },
        },
        {
          heading: 'Cơ chế ưu tiên bóng',
          bullets: [
            'Nếu chưa từng chọn, game tự ưu tiên ném loại bóng mạnh nhất bạn đang có trong túi; khi hết sẽ tự chuyển về Bóng thường.',
            'Nếu muốn giữ Master/Premier Ball lại cho Boss Huyền thoại, hãy vào Túi đồ → Bóng và chọn Bóng thường làm mặc định trước.',
          ],
        },
      ],
      actions: [
        { label: 'Mở Túi đồ → Bóng', tab: 'bag' },
      ],
    },
    {
      id: 'serum-machine',
      cat: 'items',
      img: 'assets/rocket-shadow/serum-machine.png',
      title: 'Ống & Cỗ máy huyết thanh',
      short: 'Cách thu thập 10 ống, giữ dư bán chợ, ghép Cỗ máy và biến hóa Pokémon thành dạng Rocket.',
      tags: ['huyết thanh', 'ống', 'cỗ máy', 'ghép máy', 'tiêm', 'biến đổi', 'rocket'],
      intro: 'Mỗi trong 10 Boss Rocket rơi ra 1 loại ống huyết thanh riêng. Gom đủ 10 ống cùng loài để ghép thành 1 Cỗ máy huyết thanh dùng biến đổi Pokémon thường thành dạng Rocket Shadow.',
      sections: [
        {
          heading: 'Quy trình 4 bước',
          steps: [
            { label: 'Săn ống huyết thanh', text: 'Trở thành người hạ gục boss cuối cùng ở trận Boss Rocket để nhận +1 ống (hoặc mua lẻ từ người chơi khác ở Chợ → Huyết Thanh R).' },
            { label: 'Giữ dư hoặc bán lẻ', text: 'Bạn có thể tích trữ dư hơn 10 ống tùy ý — hệ thống không tự ép ghép. Ống lẻ có thể đăng bán trên Sàn trao đổi → Huyết Thanh R.' },
            { label: 'Ghép Cỗ máy (10 → 1)', text: 'Khi đủ 10 ống cùng loài, vào Web Portal → Túi đồ → Huyết thanh rồi bấm "Ghép máy (10)" để tạo 1 Cỗ máy huyết thanh (vật phẩm tiêu hao).' },
            { label: 'Sử dụng lên Pokémon', text: 'Bấm "Sử dụng" trên Cỗ máy → chọn 1 Pokémon đủ điều kiện trong Đội hình hoặc Box → Pokémon lập tức hóa dạng Rocket Shadow vĩnh viễn và tiêu hao 1 Cỗ máy.' },
          ],
        },
        {
          heading: 'Điều kiện & Chỉ số sau khi biến đổi',
          bullets: [
            'Bắt buộc đúng loài tương ứng với Cỗ máy, là dạng thường (chưa có form đặc biệt) và không phải Shiny.',
            'Giữ nguyên: cấp độ (Lv), EXP, số sao trùng sinh (★), tính cách, người bắt, chiêu Bí kíp ưu tiên và chiêu đã đổi.',
            'Gỡ bỏ tùy chọn Mega cũ vì Pokémon Rocket Shadow không thể tiến hóa Mega và không thể trùng sinh thêm sau khi tiêm.',
            'Lưu ý: chỉ ống huyết thanh lẻ mới đăng bán được trên Chợ; Cỗ máy đã ghép không giao dịch.',
          ],
        },
      ],
      note: 'Mẹo: vì Pokémon Rocket Shadow không thể trùng sinh thêm sau khi tiêm — nhưng vẫn giữ nguyên số sao ★ cũ (nhân +5%/sao trực tiếp lên bộ chỉ số Rocket) — hãy cân nhắc trùng sinh con thường lên số sao mong muốn trước khi tiêm!',
      actions: [
        { label: 'Mở Túi đồ → Huyết thanh', tab: 'bag' },
        { label: 'Mở Chợ trao đổi', tab: 'shop' },
      ],
    },
    {
      id: 'bikip-system',
      cat: 'items',
      img: 'assets/shop/bikip-shard.webp',
      title: 'Bí kíp & Mảnh Bí kíp',
      short: 'Gom đủ 5 mảnh (huyền thoại 10 mảnh) để mở khóa chiêu Bí kíp vĩnh viễn, cách gắn và trao đổi mảnh.',
      tags: ['bí kíp', 'bikip', 'mảnh', '5 mảnh', '10 mảnh', 'mảnh thừa', 'chiêu', 'rương'],
      intro: 'Bí kíp là các chiêu thức đặc biệt (có gắn dấu ★) chỉ học được khi bạn mở khóa đủ mảnh cho tài khoản.',
      sections: [
        {
          heading: 'Cách kiếm & mở khóa',
          bullets: [
            'Bí kíp thường cần 5 mảnh cùng loại, Bí kíp huyền thoại cần 10 mảnh. Đủ mảnh là mở khóa vĩnh viễn cho toàn bộ tài khoản.',
            'Kiếm mảnh qua: Hành trình thu phục, mở Rương Mảnh Bí Kíp (30 xu/rương = 3 mảnh ngẫu nhiên), thưởng Top tuần Rank, hoặc mua lại mảnh lẻ ở Chợ → Mảnh Bí Kíp.',
            'Mở khóa rồi mà nhận thêm mảnh thì được tích thành mảnh thừa. Bắt Boss khi đã mở hết Bí kíp của vùng đó vẫn rơi mảnh thừa.',
            'Mảnh đang gom và mảnh thừa đều đăng bán được: Cửa hàng → Chợ → Mảnh Bí Kíp. Bán mảnh thừa không làm mất Bí kíp đã mở.',
          ],
        },
        {
          heading: 'Cách xem & trang bị',
          bullets: [
            'Trên live: chat "bikip" (hoặc "bk") để xem bảng mảnh nhanh.',
            'Trên web: vào mục Bí kíp để xem tiến độ mở khóa và danh sách loài Pokémon phù hợp; chọn chiêu Bí kíp ưu tiên trong chi tiết từng Pokémon.',
            'Mở tab Tra cứu → Chiêu thức → lọc "Có bản Bí kíp" để xem sức mạnh và hiệu ứng từng chiêu.',
          ],
        },
      ],
      actions: [
        { label: 'Mở kho Bí kíp', tab: 'bikip' },
        { label: 'Tra cứu Chiêu thức', cx: 'moves' },
      ],
    },

    // ── TĂNG SỨC MẠNH ─────────────────────────────────────────────────────────
    {
      id: 'evolution-mega',
      cat: 'power',
      img: 'assets/shop/mega-stone.webp',
      title: 'Tiến hóa & Hóa Mega / Phóng to',
      short: 'Cách tiến hóa theo cấp, dùng quà Logo TikTok, chọn dạng Mega và ngoại lệ Rocket.',
      tags: ['tiến hóa', 'mega', 'phóng to', 'gigantamax', 'logo tiktok'],
      intro: 'Tiến hóa giúp tăng mạnh chỉ số và mở khóa dạng mới. Với các loài có dạng Mega (hoặc Gigantamax/đặc biệt), bạn có thể kích hoạt biến hình tạm thời ngay trong trận.',
      sections: [
        {
          heading: 'Cách tiến hóa',
          bullets: [
            'Luyện cấp: cho Pokémon ra sân đánh Boss hoặc ăn Kẹo EXP để đạt mốc tiến hóa tự nhiên.',
            'Quà Logo TikTok: nếu Pokémon còn bậc tiến hóa tiếp theo, mỗi quà giúp tiến hóa ngay 1 bậc.',
          ],
        },
        {
          heading: 'Hóa Mega / Phóng to',
          bullets: [
            'Khi Pokémon đã đạt bậc cuối (hoặc loài hiện tại đã có dạng Mega), tặng Logo TikTok sẽ kích hoạt Hóa Mega (nếu có dạng Mega) hoặc Phóng to trong 30 giây mỗi quà.',
            'Nếu 1 loài có nhiều dạng Mega (như Charizard X/Y, Mewtwo X/Y), vào chi tiết Pokémon trên web để chọn dạng Mega ưu tiên.',
            'Trong giải Champions Cup: chat "mega" trực tiếp (mỗi trận 1 con, giữ tới khi ngất hoặc bị đổi ra).',
            'Ngoại lệ: Pokémon dạng Rocket Shadow không thể tiến hóa Mega.',
          ],
        },
      ],
    },
    {
      id: 'rebirth',
      cat: 'power',
      icon: '★',
      title: 'Trùng sinh (Sao ★)',
      short: 'Đưa Pokémon bậc cuối Lv.100 về Lv.1 để tăng +1★ (+5% tổng chỉ số, tối đa 5★).',
      tags: ['trùng sinh', 'chuyển sinh', 'sao', 'star', 'lv100', '+5%', '5 sao'],
      intro: 'Trùng sinh là cơ chế nâng giới hạn sức mạnh cho Pokémon đã đạt Lv.100, giữ lại hiệu lực cả trong PvP Rank và Champions Cup.',
      sections: [
        {
          heading: 'Điều kiện & Hiệu quả',
          bullets: [
            'Pokémon phải ở bậc tiến hóa cuối, đạt Lv.100 (trên live: nằm trong Đội hình #1–#6; trên web: cả Đội hình & Box).',
            'Không thể trùng sinh trong lúc bạn đang tham gia vòng PvP / Rank, và Pokémon dạng Rocket Shadow không thể trùng sinh.',
            'Mỗi lần trùng sinh: Pokémon quay về Lv.1 và tăng +1★.',
            'Mỗi sao cộng +5% tổng chỉ số — tối đa 5★ (+25% tổng chỉ số).',
            'Màu viền thông báo tăng dần theo bậc sao: đồng (1★), bạc (2★), vàng (3★), ngọc lam (4★), cầu vồng (5★).',
          ],
        },
        {
          heading: 'Cách thực hiện trên live & web',
          steps: [
            { label: 'Trên Web Portal', text: 'Khi Pokémon đạt Lv.100 (bậc cuối, chưa max ★5, không phải Rocket Shadow), thẻ sẽ hiện tag 🔱 Trùng sinh — mở chi tiết và bấm "🔱 Trùng sinh → ★N" để xác nhận.' },
            { label: 'Gửi yêu cầu (live)', text: 'Chat "trungsinh [số ô 1-6]", ví dụ "trungsinh 3".' },
            { label: 'Xác nhận trong 30 giây (live)', text: 'Chat lại kèm chữ khác (để TikTok không ẩn bình luận trùng), ví dụ "trungsinh 3 ok".' },
          ],
        },
      ],
    },
    {
      id: 'fusion',
      cat: 'power',
      icon: '🧬',
      title: 'Dung hợp (Fusion) vĩnh viễn',
      short: 'Danh sách 6 cặp Huyền thoại có thể dung hợp vĩnh viễn ngay trên Web Portal.',
      tags: ['dung hợp', 'fusion', 'hợp thể', 'calyrex', 'necrozma', 'kyurem', 'spectrier', 'glastrier', 'solgaleo', 'lunala', 'zekrom', 'reshiram', 'fusion bolt', 'fusion flare', 'kho chiêu'],
      intro: 'Dung hợp thực hiện trên Web Portal (trong chi tiết Pokémon) để hợp thể 2 Pokémon Huyền thoại thành dạng mạnh hơn vĩnh viễn.',
      sections: [
        {
          heading: '6 cặp dung hợp hỗ trợ',
          table: {
            head: ['Pokémon chính', 'Pokémon ghép', 'Kết quả'],
            rows: [
              ['Calyrex', 'Spectrier', 'Calyrex Shadow Rider'],
              ['Calyrex', 'Glastrier', 'Calyrex Ice Rider'],
              ['Necrozma', 'Solgaleo', 'Dusk Mane Necrozma'],
              ['Necrozma', 'Lunala', 'Dawn Wings Necrozma'],
              ['Kyurem', 'Zekrom', 'Black Kyurem'],
              ['Kyurem', 'Reshiram', 'White Kyurem'],
            ],
          },
        },
        {
          heading: 'Tỉ lệ ra dạng Shiny khi dung hợp',
          bullets: [
            'Cả 2 Pokémon đều Shiny → 100% ra dạng dung hợp Shiny.',
            'Cả 2 Pokémon đều dạng Thường → 100% ra dạng dung hợp Thường.',
            '1 Shiny + 1 Thường → 50% ra dạng Shiny, 50% ra dạng Thường.',
          ],
        },
        {
          heading: 'Bộ chiêu & Bí kíp sau dung hợp',
          bullets: [
            'Mỗi dạng dung hợp có bảng học chiêu riêng theo game chính thức, nên trong Đổi chiêu có đủ kho chiêu để thay qua lại.',
            'Black Kyurem luôn có Fusion Bolt, White Kyurem luôn có Fusion Flare trong 3 chiêu tấn công (thay cho Scary Face của Kyurem thường).',
            'Ice Rider có Close Combat, High Horsepower; Dusk Mane / Ice Rider đổi được chiêu hỗ trợ sang Swords Dance; Black Kyurem đổi được sang Dragon Dance.',
            'Chiêu thứ 5 (Bí kíp): dạng dung hợp dùng được Bí kíp của chính nó và cả Bí kíp của Pokémon ghép. VD Dusk Mane dùng được Sunsteel Strike; Black Kyurem dùng được Bolt Strike, Freeze Shock và Ice Burn.',
            'Đặc tính của dạng dung hợp là cố định: Black Kyurem Teravolt, White Kyurem Turboblaze, Necrozma Prism Armor, Ice Rider Chilling Neigh, Shadow Rider Grim Neigh.',
          ],
        },
      ],
      note: 'Dung hợp là thao tác vĩnh viễn — 2 Pokémon gốc sẽ được thay thế bằng 1 Pokémon dạng dung hợp. Hãy kiểm tra kỹ trước khi xác nhận.',
    },
    {
      id: 'nature-moves-types',
      cat: 'power',
      img: 'assets/shop/nature-stone.webp',
      title: 'Tính cách, Chiêu thức, Khắc hệ & Đặc tính',
      short: 'Cách đọc 25 tính cách (+10%/−10%), đổi chiêu, hệ số khắc hệ, Đặc tính riêng từng con (ẩn 10%) và Đặc tính khóa thời tiết.',
      tags: ['tính cách', 'nature', 'đổi chiêu', 'khắc hệ', 'đặc tính', 'ability', 'đặc tính ẩn', 'hidden ability', 'thời tiết', 'air lock', 'rayquaza', 'x2', 'x0.5', 'x0'],
      intro: 'Để tối ưu sát thương khi đánh Boss và leo Rank PvP, hãy kết hợp đúng Tính cách, bộ 4 chiêu, Đặc tính và lợi thế Khắc hệ.',
      sections: [
        {
          heading: 'Tính cách (Nature)',
          bullets: [
            'Gồm 25 tính cách chuẩn Pokémon: 20 tính cách tăng +10% một chỉ số và giảm −10% một chỉ số khác; 5 tính cách trung tính.',
            'Dùng Đá Đổi Tính Cách (10 xu/viên hoặc gói 10 viên 50 xu) trong Túi đồ để quay lại tính cách ngẫu nhiên.',
          ],
        },
        {
          heading: 'Đổi chiêu thức',
          bullets: [
            'Mỗi Pokémon có tối đa 4 chiêu (cùng chiêu Bí kíp nếu đã mở và gắn).',
            'Dùng Thẻ Đổi Chiêu Thức trong chi tiết Pokémon → Đổi chiêu: chiêu tấn công chỉ đổi sang chiêu tấn công khác, chiêu hỗ trợ chỉ đổi sang chiêu hỗ trợ khác trong bộ skill của loài. Khi đã dùng thẻ đổi chiêu, đổi lại chiêu gốc hoặc các chiêu đã mở khóa trên cùng Pokémon hoàn toàn miễn phí (0 thẻ).',
          ],
        },
        {
          heading: 'Khắc hệ',
          bullets: [
            '×2: rất hiệu quả · ×0.5: giảm sát thương · ×0: vô hiệu (không gây sát thương).',
            'Nếu mục tiêu có 2 hệ, hai hệ số nhân với nhau (có thể lên tới ×4 hoặc giảm còn ×0.25).',
          ],
        },
        {
          heading: 'Đặc tính (Ability): mỗi con một kiểu',
          bullets: [
            'Đặc tính kích hoạt tự động trong trận. Giống game chính thức, cùng một loài nhưng mỗi con có thể có Đặc tính khác nhau.',
            'Mỗi loài có tới 3 Đặc tính: Ô 1, Ô 2 và Đặc tính ẩn. Pokémon mới bắt / nhận được bốc ngẫu nhiên: Ô 1 hoặc Ô 2 (mỗi ô 45%), Đặc tính ẩn hiếm 10%. Loài chỉ có 1 Đặc tính thường thì 90% ra Đặc tính đó.',
            'Ví dụ Lucario: Steadfast hoặc Inner Focus, hiếm hơn là Justified (ẩn).',
            'Con có Đặc tính ẩn hiện nhãn tím "Ẩn" trên thẻ Đặc tính trong chi tiết Pokémon.',
            'Tiến hóa giữ nguyên ô Đặc tính: con có Đặc tính ẩn tiến hóa lên vẫn có Đặc tính ẩn của dạng mới.',
            'Dạng Mega và dạng dung hợp luôn dùng Đặc tính cố định của dạng đó (VD Mega Lucario Z luôn có Aura Guard).',
            'Pokémon bạn đã có từ trước ngày 22/12/2026 giữ nguyên Đặc tính đang có.',
            'Xem mọi Đặc tính của một loài trong Tra cứu → Pokédex, và Pokémon nào có Đặc tính nào trong tab Đặc tính.',
          ],
        },
        {
          heading: 'Đặc tính khóa thời tiết',
          bullets: [
            'Air Lock (Rayquaza), Cloud Nine và Delta Stream (Mega Rayquaza): khi Pokémon này còn trên sân, thời tiết mất hết tác dụng với cả hai phe và tắt luôn hiệu ứng trên màn hình (mưa, nắng, bão cát, tuyết, sương).',
            'Delta Stream còn khóa cả Nắng / Mưa Cực Điểm của Groudon / Kyogre Nguyên Thủy.',
            'Khi Pokémon đó bị hạ, nếu thời tiết chưa hết giờ thì sẽ hiện lại và có tác dụng trở lại.',
          ],
        },
      ],
      actions: [
        { label: 'Mở Bảng khắc hệ', cx: 'types' },
        { label: 'Mở Đặc tính', cx: 'abilities' },
        { label: 'Mở Chiêu thức', cx: 'moves' },
      ],
    },

    // ── WEB PORTAL & CHỢ ──────────────────────────────────────────────────────
    {
      id: 'account-sync',
      cat: 'web',
      icon: '🔗',
      title: 'Liên kết tài khoản & Đồng bộ',
      short: 'Cách xác minh ID TikTok và cách web xử lý thao tác ngay cả khi máy live đang tắt.',
      tags: ['tài khoản', 'đăng ký', 'xác minh', 'mã', 'đồng bộ', 'offline', 'sync'],
      intro: 'Web Portal liên kết trực tiếp với dữ liệu live của bạn theo ID TikTok (bỏ ký tự @).',
      sections: [
        {
          heading: 'Cách liên kết lần đầu',
          steps: [
            { label: 'Tạo tài khoản', text: 'Nhập chính xác ID TikTok của bạn và đặt mật khẩu (chỉ dùng cho web, không phải mật khẩu TikTok).' },
            { label: 'Lấy mã xác minh', text: 'Bấm lấy mã xác minh (nếu mã hết hạn thì bấm "Lấy mã mới").' },
            { label: 'Chat mã lên live', text: 'Dán đúng mã đó vào bình luận trên buổi live TikTok. Hệ thống tự xác minh và mở hồ sơ sau vài giây.' },
          ],
        },
        {
          heading: 'Thao tác khi máy live tắt',
          bullets: [
            'Bạn vẫn có thể đổi ô Box, dùng Kẹo EXP / Đá Tính Cách / Thẻ Đổi Chiêu / Rương Bí Kíp, ghép & dùng Cỗ máy huyết thanh, đăng bán hoặc mua hàng trên Chợ bất kỳ lúc nào.',
            'Kết quả được cập nhật ngay trên web và xếp hàng đồng bộ lại theo đúng thứ tự thời gian khi máy live bật.',
          ],
        },
      ],
    },
    {
      id: 'team-box',
      cat: 'web',
      icon: '📦',
      title: 'Đội hình chính & Hộp chứa (Box)',
      short: 'Giới hạn 6 ô Đội hình, 16 ô mỗi Box, tối đa 8 Box và cách đổi vị trí.',
      tags: ['đội hình', 'team', 'box', 'hộp chứa', 'ô', 'mở rộng', '150 xu'],
      intro: 'Pokémon bắt được sẽ tự động xếp vào Đội hình chính; khi đủ 6 con sẽ tự chuyển sang Hộp chứa (Box).',
      sections: [
        {
          heading: 'Sức chứa',
          bullets: [
            'Đội hình chính: 6 ô (#1–#6) — đây là các Pokémon có thể gọi ra sân bằng lệnh "doi [1-6]" và dùng để Trùng sinh.',
            'Mỗi Box có 16 ô. Mặc định mọi tài khoản được mở sẵn Box 1 và Box 2.',
            'Có thể mở tối đa 8 Box bằng vật phẩm "Mở rộng +1 Box (Vĩnh viễn)" trong Cửa hàng (150 xu/Box).',
            'Khi Đội hình và mọi Box đang mở đều đầy, bạn không ném được bóng bắt Boss (không mất bóng, không mất lượt, không mất Pokémon). Pokémon đang ở giải Champions, rao trên Chợ hoặc đi khảo sát vẫn giữ ô, để lúc về luôn có chỗ. Hãy bỏ bớt hoặc mở thêm Box; đăng bán thì bán xong mới trống ô.',
          ],
        },
        {
          heading: 'Sắp xếp & đổi chỗ',
          bullets: [
            'Trên web: vào mục Đội hình / Box → bấm chọn ô nguồn rồi chọn ô đích để hoán đổi.',
            'Trên live: chat "xep [ô1] [ô2]" (ví dụ "xep 1 8").',
          ],
        },
      ],
      actions: [
        { label: 'Mở Đội hình & Box', tab: 'team' },
      ],
    },
    {
      id: 'market-checkin',
      cat: 'web',
      icon: '🏪',
      title: 'Sàn trao đổi, Điểm danh & Xu',
      short: 'Đăng bán miễn phí, bán được trừ 5 xu, giá tối thiểu 10 xu, hạn 7 ngày, 3 gian hàng Chợ, điểm danh hằng ngày và quy đổi xu.',
      tags: ['chợ', 'sàn trao đổi', 'lịch sử trao đổi', 'market', 'phí', '5 xu', '7 ngày', 'điểm danh', 'xu', 'ủng hộ', 'nạp'],
      intro: 'Sàn trao đổi giúp người chơi mua bán trực tiếp Pokémon, Mảnh Bí Kíp và Ống Huyết Thanh R bằng xu.',
      sections: [
        {
          heading: 'Quy định Sàn trao đổi (Chợ)',
          bullets: [
            'Gồm 3 cửa: Pokémon, Mảnh Bí Kíp và Huyết Thanh R (Cỗ máy huyết thanh đã ghép không đăng bán).',
            'Bấm vào một Pokémon đang bán để xem cấp, tính cách, số sao và đủ 6 chỉ số trước khi mua.',
            'Đăng bán miễn phí, ví 0 xu vẫn đăng được. Bán được mới trừ 5 xu phí vào tiền bán (ví dụ bán 10 xu thì nhận 5 xu). Thu hồi hoặc hết hạn không mất phí; người mua không trả phí.',
            'Giá bán tối thiểu: 10 xu (tối đa 1.000.000 xu).',
            'Mỗi gian hàng treo tối đa 7 ngày; hết hạn mà chưa ai mua sẽ tự động trả đồ về kho người bán.',
            'Mọi giao dịch đã bán đều công khai ở Cửa hàng → Chợ → Lịch sử trao đổi: món đồ, giá, ID người bán, ID người mua, giờ bán. Bấm vào một ID để xem mọi giao dịch của người đó.',
          ],
        },
        {
          heading: 'Xu & Điểm danh hằng ngày',
          bullets: [
            'Quy đổi: 1 xu = 1.000đ.',
            'Nếu chuyển khoản đúng số tiền và nội dung, xu vẫn được cộng tự động khi tiền về.',
            'Bấm nút Thêm ở trang chủ, vào mục Điểm danh mỗi ngày để nhận quà miễn phí (Bóng, Kẹo EXP, Đá Đổi Tính Cách, Thẻ Đổi Chiêu, Rương Bí Kíp).',
          ],
        },
      ],
      actions: [
        { label: 'Mở Cửa hàng & Chợ', tab: 'shop' },
      ],
    },
  ]);

  global.PKM_GAME_GUIDE = Object.freeze({ categories, entries });
})(typeof window !== 'undefined' ? window : globalThis);
