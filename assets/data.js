/* Dữ liệu trang TkTool: 15 tab đúng như thanh tab của bảng công cụ (MainPaletteControl.xaml) */
window.TK = window.TK || {};

TK.tabs = [
  {
    id: 'caidat', label: 'Cài đặt', color: '#5F6B7A', name: 'Cài đặt',
    icon: 'M1.5,3.5 L14.5,3.5 M1.5,8 L14.5,8 M1.5,12.5 L14.5,12.5 M5,1.5 L5,5.5 M11,6 L11,10 M7,10.5 L7,14.5',
    desc: 'Menu dạng cây tìm được mọi nút trong 15 tab, gõ không dấu. Phím tắt mở nhanh từng tab, kiểm tra và cập nhật phiên bản.',
    subs: ['Thông tin', 'Menu', 'Phím tắt', 'Cài đặt'], sub: 1,
    groups: [['Menu chức năng', ['Tìm chức năng', 'Mở rộng tất cả']], ['Phím tắt mở tab', ['Bật phím tắt', 'Tự đặt tên']], ['Phiên bản', ['Kiểm tra cập nhật']]],
    steps: ['Gõ vài chữ đầu, không cần dấu', 'Menu lọc ra nút đúng tên', 'Bấm: bảng tự mở đúng tab, nháy sáng nút'],
    chips: ['Tìm không dấu', 'Phím tắt mở tab', 'Tự cập nhật'],
    tip: 'Người mới chưa thuộc vị trí nút: vào Cài đặt > Menu, gõ "sieu cao" hay "khoi luong" là tới.'
  },
  {
    id: 'ggmap', label: 'GGMap', color: '#0288D1', name: 'Google Maps, Earth',
    icon: 'M1.5,8 A6.5,6.5 0 0 1 14.5,8 A6.5,6.5 0 0 1 1.5,8 Z M1.5,8 L14.5,8 M8,1.5 C5,4.5 5,11.5 8,14.5 M8,1.5 C11,4.5 11,11.5 8,14.5',
    desc: 'Hệ tọa độ VN-2000 theo tỉnh, tải ảnh vệ tinh đúng vị trí vào bản vẽ, xuất nhập KML / KMZ, xem Google Street View ngay tại điểm chọn trên bình đồ.',
    subs: ['Tải ảnh', 'Xuất KML', 'Nhập KML', 'Street View'], sub: 0,
    groups: [['Hệ tọa độ VN-2000', ['Chọn tỉnh']], ['Tải ảnh vệ tinh vào bản vẽ', ['Chọn vùng tải', 'Nơi lưu ảnh']], ['Google Street View', ['Chọn điểm đứng', 'Vẽ vào CAD']]],
    steps: ['Chọn tỉnh, kinh tuyến trục VN-2000', 'Quét vùng cần tải ảnh vệ tinh', 'Đặt điểm đứng, xem Street View cùng tuyến thiết kế'],
    chips: ['VN-2000', 'Ảnh vệ tinh', 'KML / KMZ', 'Street View', 'Ảnh GPS'],
    tip: 'Street View vẽ luôn đường thiết kế lên ảnh thật, Ctrl + bấm trên ảnh để vẽ ngược về bản vẽ.'
  },
  {
    id: 'dlbd', label: 'DLBĐ', color: '#3949AB', name: 'Dữ liệu bình đồ',
    icon: 'M1,14 L5.5,6 L8.5,10 L11,6.5 L15,14 Z M11,1.5 L11,3.5 M10,2.5 L12,2.5',
    desc: 'Nhận điểm cao độ (text, block, point, file NTD), dựng lưới tam giác, vẽ đường đồng mức, đường bao địa hình. Bộ công cụ biên tập: rải cao độ, 3D Pline, lòng sông, mặt cắt nhanh.',
    subs: ['Mô hình', 'Đồng mức', 'Công cụ', 'Địa chất'], sub: 0,
    groups: [['Mô hình bình đồ', ['Chọn dữ liệu cao độ', 'Thêm địa vật']], ['Lưới tam giác', ['Tạo lưới tam giác', 'Đường bao']], ['Đường đồng mức', ['Vẽ đồng mức']]],
    steps: ['Chọn điểm cao độ trên bản vẽ', 'Dựng lưới tam giác', 'Vẽ đường đồng mức và đường bao'],
    chips: ['Lưới tam giác', 'Đồng mức', 'Biên tập NTD', 'Rải cao độ', 'Lòng sông'],
    tip: 'Lưới tam giác là nền của cả bộ: cao độ cọc, trắc dọc, mặt cắt, san nền, thoát nước đều lấy từ đây.'
  },
  {
    id: 'tuyen', label: 'Tuyến', color: '#2E7D32', name: 'Tuyến',
    icon: 'M2,14 C6,14 5,3 9,3 C12,3 11.5,8.5 14.5,8.5 M1,13 L3,15 M1,15 L3,13 M13.5,7.5 L15.5,9.5 M13.5,9.5 L15.5,7.5',
    desc: 'Tạo tuyến từ Pline, từ file TDTN, bố trí đường cong tròn và cong chuyển tiếp Clothoid. Kéo đỉnh để sửa tim tuyến, bảng thông số và cọc tự cập nhật. Thiết kế siêu cao ngay tại đường cong.',
    subs: [], sub: -1,
    groups: [['Danh sách tuyến', ['Tạo tuyến mới', 'Chọn tim tuyến từ CAD']], ['Sửa tim tuyến', ['Sửa tim tuyến', 'Bảng thông số']], ['Công cụ tuyến', ['Thiết kế siêu cao', 'Tạo tuyến từ ADS, TDT', 'Xuất .ntd / .tdtn']]],
    steps: ['Pick các đỉnh tuyến', 'Bố trí cong tròn, cong chuyển tiếp', 'Kéo đỉnh: cong, bảng, cọc cập nhật theo'],
    chips: ['Clothoid', 'Siêu cao', 'Từ bản vẽ ADS, TDT', 'TDTN'],
    tip: 'Tuyến có nhiều đoạn? Mỗi tuyến một tên, chọn tuyến hiện hành ở đầu bảng là các tab sau làm việc theo tuyến đó.'
  },
  {
    id: 'coc', label: 'Cọc', color: '#7B46C6', name: 'Cọc',
    icon: 'M4,15 L4,1.5 L13,5 L4,8.5 M2,15 L7,15',
    desc: 'Phát sinh cọc tự động theo khoảng cách, cọc đặc biệt TĐ, P, TC, cọc Km, cọc H. Ghi tên cọc, lý trình, nội suy cao độ từ lưới tam giác, xuất bảng tọa độ, nhóm cọc.',
    subs: ['Phát sinh', 'Tên cọc', 'Cao độ', 'Tọa độ', 'Nhóm'], sub: 0,
    groups: [['Phát sinh tự động', ['Phát sinh cọc', 'Cọc đặc biệt']], ['Nội suy cao độ', ['Nội suy cao độ']], ['Xem trước và xuất bảng', ['Xuất bảng tọa độ']]],
    steps: ['Đặt khoảng cách, bấm Phát sinh cọc', 'Cọc đặc biệt TĐ, P, TC tự chèn', 'Nội suy cao độ, xuất bảng tọa độ'],
    chips: ['Cọc H, Km', 'TĐ - P - TC', 'Nội suy cao độ', 'Bảng tọa độ', 'Nhóm cọc'],
    tip: 'Sửa tim tuyến xong không cần phát sinh lại: cọc trượt theo tuyến và giữ nguyên tên.'
  },
  {
    id: 'tracdoc', label: 'Tr.Dọc', color: '#C26A00', name: 'Trắc dọc',
    icon: 'M1.5,1.5 L1.5,14.5 L14.5,14.5 M3.5,11 L7,7 L10,9 L14,4',
    desc: 'Vẽ trắc dọc tự nhiên kèm bảng dưới theo mẫu, kẻ đường đỏ, bố trí cong đứng, điền thiết kế, khai báo địa chất. Sửa cao độ bằng grip, cập nhật thẳng sang mặt cắt.',
    subs: ['Thể hiện', 'Thiết kế'], sub: 1,
    groups: [['Vẽ trắc dọc', ['Vẽ trắc dọc', 'Đầu bảng']], ['Đường đỏ thiết kế', ['Kẻ đường đỏ', 'Cân bằng đào đắp', 'Cong đứng']], ['Điền thiết kế và cong đứng', ['Điền thiết kế', 'Địa chất tuyến']]],
    steps: ['Vẽ trắc dọc tự nhiên và bảng dưới', 'Kẻ đường đỏ, bố trí cong đứng', 'Điền cao độ thiết kế, độ dốc, địa chất'],
    chips: ['Đường đỏ cân bằng', 'Cong đứng', 'Phương án', 'Địa chất'],
    tip: 'Kéo đỉnh đường đỏ là cao độ thiết kế ở mọi mặt cắt đổi theo, không phải điền lại.'
  },
  {
    id: 'matcat', label: 'M.Cắt', color: '#C62828', name: 'Mặt cắt ngang',
    icon: 'M0.5,10.5 L4.5,10.5 L6.5,5.5 L9.5,5.5 L11.5,10.5 L15.5,10.5 M0.5,13.5 L15.5,13.5 M8,2 L8,4',
    desc: 'Vẽ mặt cắt tự nhiên, sắp xếp tự xuống hàng khi đè nhau, định nghĩa thiết kế theo mặt cắt điển hình, khai báo và áp khuôn đường, taluy giật cấp, rãnh, vét hữu cơ, khuôn đường cũ.',
    subs: ['Thể hiện', 'Thiết kế', 'Khuôn đường'], sub: 1,
    groups: [['Vẽ mặt cắt', ['Vẽ mặt cắt', 'Sắp xếp']], ['Mặt cắt điển hình', ['Tạo mặt cắt điển hình']], ['Thiết kế Taluy', ['Taluy, rãnh', 'Vét hữu cơ']]],
    steps: ['Vẽ mặt cắt tự nhiên các cọc', 'Áp mặt cắt điển hình, khuôn áo đường', 'Taluy, rãnh, vét hữu cơ tự tìm giao'],
    chips: ['Mặt cắt điển hình', 'Áp khuôn', 'Taluy giật cấp', 'Rãnh', 'Vét hữu cơ', 'Kiểm toán áo đường'],
    tip: 'Thiết kế một mặt cắt mẫu rồi áp cho cả tuyến; đoạn nào khác thì copy thiết kế theo phạm vi cọc.'
  },
  {
    id: 'kluong', label: 'KLượng', color: '#00838F', name: 'Khối lượng',
    icon: 'M1.5,2.5 L14.5,2.5 L14.5,13.5 L1.5,13.5 Z M1.5,6.5 L14.5,6.5 M1.5,10 L14.5,10 M6,2.5 L6,13.5',
    desc: 'Lập mã diện tích bằng công thức (đào, đắp, kết cấu, vét, chiếm dụng), thể hiện diện tích lên mặt cắt, tính khối lượng trung bình mặt cắt, xuất bảng AutoCAD và Excel.',
    subs: ['Diện tích', 'Khối lượng', 'Bảng KL'], sub: 0,
    groups: [['Danh sách mã diện tích', ['Lập mã diện tích', 'Hatch preview']], ['Danh sách khối lượng', ['Tính khối lượng']], ['Cài đặt bảng', ['Xuất Excel', 'Chèn bảng CAD']]],
    steps: ['Lập mã diện tích theo đối tượng', 'Tính diện tích trên từng mặt cắt', 'Cộng khối lượng, xuất bảng Excel'],
    chips: ['Mã diện tích', 'Hatch preview', 'Bảng AutoCAD', 'Excel'],
    tip: 'Mã diện tích có hướng dẫn hoạt ảnh chạy thử từng bước, xem trước vùng sẽ tính trước khi chạy cả tuyến.'
  },
  {
    id: 'matbang', label: '3D View', color: '#5D4037', name: '3D View',
    icon: 'M8,1.5 L14.5,5 L8,8.5 L1.5,5 Z M1.5,5 L1.5,11 L8,14.5 L14.5,11 L14.5,5 M8,8.5 L8,14.5',
    desc: 'Dựng 3D tuyến lên bình đồ từ mặt cắt thiết kế. Mô phỏng 3D ra trang HTML: địa hình, ảnh vệ tinh, mặt nước, nhà, cây, xe chạy theo tuyến, mở bằng trình duyệt.',
    subs: ['Mô phỏng 3D', 'Mặt bằng tuyến'], sub: 0,
    groups: [['Mặt bằng tuyến', ['Dựng 3D tuyến', 'Tra cao độ']], ['Mô phỏng 3D', ['Xuất mô phỏng', 'Thư viện model']], ['Mặt nước', ['Ao hồ, sông suối']]],
    steps: ['Dựng mặt đường, taluy thành 3D', 'Phủ địa hình, ảnh vệ tinh, cây, nhà', 'Xe chạy theo tuyến, xem trên trình duyệt'],
    chips: ['3D tuyến', 'Tra cao độ', 'Mặt nước', 'Xe chạy'],
    tip: 'Tệp mô phỏng là trang HTML, gửi cho chủ đầu tư mở bằng trình duyệt, không cần AutoCAD.'
  },
  {
    id: 'atgt', label: 'ATGT', color: '#B7791F', name: 'An toàn giao thông',
    icon: 'M8,1.5 L15,14 L1,14 Z M8,6 L8,9.5 M8,11.5 L8,12',
    desc: 'Vẽ vạch sơn theo tuyến hoặc Pline, có hình xem trước; vẽ trụ và chèn biển báo; ghi chú, tra cứu vạch sơn; thống kê vạch sơn, biển báo và xuất Excel.',
    subs: ['Vạch sơn', 'Biển báo'], sub: 0,
    groups: [['Danh mục vạch sơn', ['Vẽ vạch theo tuyến', 'Tra vạch sơn']], ['Bước 1 - Trụ biển báo', ['Vẽ trụ biển báo']], ['Thống kê', ['Thống kê vạch sơn', 'Xuất bảng ra Excel']]],
    steps: ['Chọn mã vạch, vẽ dọc tuyến', 'Vẽ trụ, chèn biển báo', 'Thống kê, xuất bảng Excel'],
    chips: ['Vạch sơn', 'Biển báo', 'Thư viện tải về', 'Thống kê'],
    tip: 'Bấm "Tải toàn bộ thư viện" lần đầu để có đủ hình vạch sơn và biển báo.'
  },
  {
    id: 'sannen', label: 'S.Nền', color: '#558B2F', name: 'San nền',
    icon: 'M1,11.5 L8,8 L15,11.5 L8,15 Z M1,7.5 L8,4 L15,7.5 M8,1 L8,4',
    desc: 'Chia lô, lưới ô vuông, mặt thiết kế phẳng, dốc, theo pline, cân bằng đào đắp. Ba cách tính khối lượng, đồng mức thiết kế, mũi tên dốc, taluy san nền, mô hình 3D.',
    subs: ['Thiết kế', 'Trình bày'], sub: 0,
    groups: [['Lô san nền', ['Tạo lô', 'Thêm vùng bỏ qua']], ['Mặt thiết kế', ['Mặt phẳng dốc', 'Cân bằng đào đắp']], ['Tính và vẽ', ['Tính và vẽ san nền', 'Vẽ đồng mức thiết kế']]],
    steps: ['Tạo lô, chọn ranh giới', 'Đặt mặt thiết kế, kích thước ô', 'Tính đào đắp, vẽ đồng mức thiết kế'],
    chips: ['Lưới ô vuông', 'Cân bằng đào đắp', '3 cách tính', 'Taluy san nền', 'Lưới trục'],
    tip: 'Bấm "Giải thích" cạnh Cách tính để xem hình minh họa ba cách tính, chọn cách phù hợp hồ sơ.'
  },
  {
    id: 'thoatnuoc', label: 'Th.Nước', color: '#0277BD', name: 'Thoát nước mưa',
    icon: 'M8,1.5 C8,1.5 3,7.5 3,10.5 A5,5 0 0 0 13,10.5 C13,7.5 8,1.5 8,1.5 Z M5.5,10.5 A2.5,2.5 0 0 0 8,13',
    desc: 'Thiết kế theo TCVN 7957:2023 trong 9 bước có hình minh họa: vẽ mạng cống, cao độ hố, lưu vực, hệ số C, tính thủy lực tự chọn D và i, hố ga, trắc dọc cống, khối lượng đào đắp.',
    subs: ['Cống đô thị', 'Rãnh xây'], sub: 0,
    groups: [['3. Vẽ mạng cống', ['Vẽ tuyến chính', 'Thêm nhánh']], ['5. Lưu vực, hệ số C', ['Chia lưu vực']], ['6. Tính thủy lực', ['Tính thủy lực', 'Xuất Excel']]],
    steps: ['Vẽ mạng cống, hố ga', 'Chia lưu vực, gán hệ số C', 'Tính thủy lực: tự chọn D, độ dốc'],
    chips: ['TCVN 7957:2023', 'Thủy lực', 'Hố ga', 'Cống tự do', 'Rãnh xây'],
    tip: 'Đoạn cống tô đỏ là chưa đạt: đọc ghi chú cạnh đoạn đó, sửa rồi tính lại.'
  },
  {
    id: 'nutgiao', label: 'N.Giao', color: '#7C3AED', name: 'Nút giao',
    icon: 'M1,9 L5,9 A3,3 0 0 0 8,6 L8,1 M15,9 L11,9 A3,3 0 0 1 8,6 M1,13 L15,13',
    desc: 'Vuốt nối hẻm, đường hiện hữu vào tuyến thiết kế: bó vỉa cong, cao độ vuốt theo cao độ trung bình, khuôn vuốt nối riêng, bảng khối lượng riêng.',
    subs: [], sub: -1,
    groups: [['Nút vuốt nối', ['Thêm nút', 'Khai báo khuôn']], ['Kết quả', ['Tính và vẽ lại tất cả', 'Chèn bảng khối lượng']]],
    steps: ['Chọn tim hẻm, mép đường hiện hữu', 'Bó vỉa cong, vuốt cao độ', 'Tính khối lượng nút, chèn bảng'],
    chips: ['Vuốt nối', 'Bó vỉa', 'Vỉa hè', 'Bảng riêng'],
    tip: 'Sửa một nút rồi bấm "Tính và vẽ lại tất cả" là mọi nút trên tuyến cập nhật.'
  },
  {
    id: 'inan', label: 'In Ấn', color: '#475569', name: 'In ấn',
    icon: 'M4,6 L4,1.5 L12,1.5 L12,6 M2,6 L14,6 L14,12 L12,12 M4,12 L2,12 L2,6 M4,9.5 L12,9.5 L12,14.5 L4,14.5 Z M11.5,8 L12.5,8',
    desc: 'Ghép khung bình đồ xoay theo tuyến, trắc dọc, bình đồ kèm trắc dọc, mặt cắt vào khung tên trên Layout. Dùng khung tên của đơn vị, xuất danh mục PDF tự động.',
    subs: ['Khung tên', 'Bình đồ', 'Trắc dọc', 'BĐ + TD', 'Mặt cắt', 'Khác', 'Th.Nước', 'Danh sách'], sub: 1,
    groups: [['Mẫu khung tên', ['Thêm mẫu', 'Tờ thử']], ['Ghép khung bình đồ', ['Ghép khung']], ['Danh sách tờ', ['Xuất PDF']]],
    steps: ['Chọn mẫu khung tên của đơn vị', 'Khung tự rải dọc tuyến, xoay theo hướng', 'Tạo Layout, xuất danh mục PDF'],
    chips: ['Khung tên đơn vị', 'Xoay theo tuyến', 'Layout', 'Danh mục PDF'],
    tip: 'Thêm khung tên của công ty một lần, các tờ sau tự điền số tờ và tên bản vẽ.'
  },
  {
    id: 'ai', label: 'AI', color: '#7C3AED', name: 'Trợ lý AI',
    icon: 'M2,2.5 L14,2.5 L14,11 L8,11 L4.5,14 L4.5,11 L2,11 Z M5.5,6.8 L6.5,6.8 M9.5,6.8 L10.5,6.8',
    desc: 'Hỏi bản vẽ bằng tiếng Việt: tìm lỗi, giải thích, tạo mã diện tích, đề xuất thiết kế. AI chỉ là trợ lý, bạn duyệt rồi mới ghi vào bản vẽ.',
    subs: ['Soạn', 'Hoạt động', 'Kết nối'], sub: 0,
    groups: [],
    steps: ['Hỏi ngay trên bảng công cụ', 'Nhờ AI đề xuất thiết kế', 'Xem hình, duyệt rồi mới áp dụng'],
    chips: ['Hỏi đáp', 'Tìm lỗi', 'Mã diện tích', 'Mặt cắt điển hình', 'Duyệt đề xuất'],
    tip: 'Chọn đối tượng trên bản vẽ rồi hỏi "Đối tượng này là gì?".'
  }
];

/* Quy trình thiết kế một tuyến đường: thứ tự dùng tab */
TK.flow = [
  ['dlbd', 'Khảo sát', 'Điểm cao độ, lưới tam giác, đồng mức'],
  ['tuyen', 'Tim tuyến', 'Đỉnh, cong tròn, Clothoid, siêu cao'],
  ['coc', 'Cọc', 'Phát sinh cọc, nội suy cao độ'],
  ['tracdoc', 'Trắc dọc', 'Đường đỏ, cong đứng, địa chất'],
  ['matcat', 'Mặt cắt', 'Mặt cắt điển hình, khuôn, taluy'],
  ['kluong', 'Khối lượng', 'Mã diện tích, bảng Excel'],
  ['inan', 'In ấn', 'Ghép khung, xuất PDF']
];
TK.flowMore = ['ggmap', 'matbang', 'atgt', 'sannen', 'thoatnuoc', 'nutgiao', 'ai', 'caidat'];

/* Chỉ mục chức năng cho ô tìm kiếm (giống Menu dạng cây trong tab Cài đặt) */
TK.features = [
  ['ai', 'Soạn', 'Trò chuyện với AI', 'Hỏi bản vẽ bằng tiếng Việt, ngay trên bảng công cụ.'],
  ['ai', 'Soạn', 'Tìm lỗi thiết kế bằng AI', 'Kiểm tra cọc, thiết kế trắc ngang cả tuyến.'],
  ['ai', 'Soạn', 'Tạo mã diện tích, khối lượng bằng AI', 'Mô tả bằng lời, xem công thức rồi cho phép.'],
  ['ai', 'Hoạt động', 'Duyệt đề xuất của AI', 'Xem hình cũ, mới từng cọc rồi áp dụng.'],
  ['ai', 'Kết nối', 'Kết nối Claude, Gemini', 'Cài từng bước, bước xong tự đánh dấu.'],
  ['tuyen', 'Công cụ tuyến', 'Tạo tuyến từ bản vẽ ADS, TDT', 'Chuyển bản vẽ thiết kế của phần mềm khác về TkTool để sửa tiếp. Thử nghiệm.'],
  ['matbang', 'Mặt bằng tuyến', 'Tra cao độ', 'Bấm điểm trên bình đồ: cao độ thiết kế, tự nhiên, chênh cao.'],
  ['tracdoc', 'Thiết kế', 'Đường đỏ cân bằng đào đắp', 'Tự tìm đỉnh đổi dốc theo giới hạn đã đặt.'],
  ['matcat', 'Thiết kế', 'Taluy theo địa chất', 'Mỗi lớp đất một độ dốc mái.'],
  ['dlbd', 'Địa chất', 'Hố khoan địa chất', 'Nhập hố khoan, địa tầng dùng chung cho mọi tuyến.'],
  ['thoatnuoc', 'Cống đô thị', 'Cống không tiêu chuẩn', 'Cống tự do, nhiều độ dốc trên một tuyến.'],
  ['thoatnuoc', 'Rãnh xây', 'Thiết kế rãnh xây', 'Rãnh tự do, không bắt buộc hố ga, cửa xả.'],
  ['dlbd', 'Mô hình', 'Chọn dữ liệu cao độ', 'Nhận text, block, point cao độ hoặc file NTD, TXT làm mô hình bình đồ.'],
  ['dlbd', 'Mô hình', 'Tạo lưới tam giác', 'Dựng lưới tam giác (TIN) từ điểm cao độ, có đường bao địa hình.'],
  ['dlbd', 'Mô hình', 'Đường bao địa hình', 'Tạo đường bao giới hạn mô hình địa hình.'],
  ['dlbd', 'Đồng mức', 'Vẽ đường đồng mức', 'Chênh cao, đường cái, làm trơn, nhãn đồng mức.'],
  ['dlbd', 'Công cụ', 'Rải cao độ', 'Rải điểm cao độ dọc đường, theo vùng.'],
  ['dlbd', 'Công cụ', 'Đường 3D Pline', 'Tạo 3D Pline lấy cao độ từ lưới tam giác.'],
  ['dlbd', 'Công cụ', '3D Pline lòng sông', 'Dựng lòng sông, ao mương thành mô hình.'],
  ['dlbd', 'Công cụ', 'Mặt cắt nhanh', 'Cắt nhanh địa hình theo đoạn thẳng bất kỳ.'],
  ['dlbd', 'Công cụ', 'Biên tập file NTD', 'Sửa file NTD, phun điểm từ file TXT lên bình đồ.'],
  ['dlbd', 'Công cụ', 'Chuyển đổi TDTN thành NTD', 'Đổi file TDTN sang định dạng NTD.'],
  ['dlbd', 'Công cụ', 'Chọn text theo vùng', 'Lọc text cao độ theo điều kiện, theo vùng.'],
  ['ggmap', 'Tải ảnh', 'Hệ tọa độ VN-2000', 'Chọn tỉnh, kinh tuyến trục, múi chiếu.'],
  ['ggmap', 'Tải ảnh', 'Tải ảnh vệ tinh vào bản vẽ', 'Quét vùng, ảnh vệ tinh chèn đúng tọa độ.'],
  ['ggmap', 'Tải ảnh', 'Ảnh có tọa độ GPS', 'Chèn ảnh chụp hiện trường theo tọa độ GPS trong ảnh.'],
  ['ggmap', 'Xuất KML', 'Xuất bản vẽ sang KML / KMZ', 'Đưa tuyến, đối tượng lên Google Earth.'],
  ['ggmap', 'Nhập KML', 'Nhập KML / KMZ vào bản vẽ', 'Nạp ranh, tuyến từ Google Earth vào bản vẽ.'],
  ['ggmap', 'Street View', 'Google Street View', 'Đặt điểm đứng và hướng nhìn trên bản vẽ, mở ảnh đường phố.'],
  ['ggmap', 'Street View', 'Đường thiết kế trên Street View', 'Vẽ tuyến thiết kế chồng lên ảnh Street View.'],
  ['ggmap', 'Street View', 'Vẽ trên Street View vào bản vẽ', 'Ctrl + bấm trên ảnh để vẽ Pline vào bản vẽ.'],
  ['tuyen', '', 'Tạo tuyến mới', 'Tạo tuyến từ Pline hoặc pick đỉnh.'],
  ['tuyen', '', 'Tạo tuyến từ file TDTN', 'Nhận tuyến từ file TDTN của phần mềm khác.'],
  ['tuyen', '', 'Sửa tim tuyến', 'Kéo đỉnh, đổi bán kính, cong chuyển tiếp Clothoid.'],
  ['tuyen', '', 'Thiết kế siêu cao', 'Siêu cao, mở rộng theo TCVN 4054:2005, TCVN 13592:2022, có xem 3D.'],
  ['tuyen', '', 'Lý trình gốc', 'Đặt lý trình bắt đầu khác Km0+000.'],
  ['tuyen', '', 'Xuất số liệu tuyến (.ntd, .tdtn)', 'Xuất số liệu cho phần mềm khác.'],
  ['tuyen', '', 'Tạo NTD từ bản vẽ', 'Đọc trắc dọc, trắc ngang đã vẽ thành file NTD.'],
  ['coc', 'Phát sinh', 'Phát sinh cọc tự động', 'Theo khoảng cách, cọc Km, cọc H, cọc đặc biệt.'],
  ['coc', 'Phát sinh', 'Phát sinh thủ công', 'Chèn cọc trên bình đồ hoặc trên trắc dọc.'],
  ['coc', 'Phát sinh', 'Kiểm tra cọc', 'Tìm cọc lệch, trùng tên.'],
  ['coc', 'Tên cọc', 'Sửa tên cọc', 'Đổi tên, xóa cọc, xem cọc trên bình đồ, trắc dọc, mặt cắt.'],
  ['coc', 'Tên cọc', 'Bề rộng mặt cắt trên bình đồ', 'Vẽ đường dóng, giới hạn bề rộng mặt cắt.'],
  ['coc', 'Cao độ', 'Nội suy cao độ', 'Cao độ cọc, điểm mia từ lưới tam giác.'],
  ['coc', 'Cao độ', 'Hiển thị điểm mia', 'Cài đặt thể hiện điểm mia trên bình đồ.'],
  ['coc', 'Tọa độ', 'Xuất bảng tọa độ cọc', 'Bảng tọa độ ra AutoCAD hoặc Excel.'],
  ['coc', 'Nhóm', 'Nhóm cọc', 'Danh sách cọc tùy chọn cho nội suy, mặt cắt, xuất bảng.'],
  ['tracdoc', 'Thể hiện', 'Vẽ trắc dọc', 'Tỉ lệ, MSS, kiểu chữ, đầu bảng theo mẫu.'],
  ['tracdoc', 'Thể hiện', 'Sửa cao độ trắc dọc (BIM)', 'Kéo grip đổi cao độ tự nhiên.'],
  ['tracdoc', 'Thể hiện', 'Vẽ trắc dọc nhanh', 'Trắc dọc xem nhanh không cần bảng.'],
  ['tracdoc', 'Thể hiện', 'Địa chất tuyến', 'Khai báo lớp địa chất, thể hiện trên trắc dọc.'],
  ['tracdoc', 'Thiết kế', 'Phương án trắc dọc', 'Lưu nhiều phương án đường đỏ, so sánh.'],
  ['tracdoc', 'Thiết kế', 'Đường đỏ thiết kế', 'Kẻ đường đỏ, khống chế cao độ.'],
  ['tracdoc', 'Thiết kế', 'Điền thiết kế và cong đứng', 'Điền cao độ, độ dốc, bố trí đường cong đứng.'],
  ['matcat', 'Thể hiện', 'Vẽ mặt cắt', 'Vẽ mặt cắt tự nhiên các cọc.'],
  ['matcat', 'Thể hiện', 'Sắp xếp mặt cắt', 'Tự xuống hàng, dời cột khi mặt cắt đè nhau.'],
  ['matcat', 'Thể hiện', 'Điều chỉnh MSS và bề rộng mặt cắt', 'Đổi mức so sánh, bề rộng theo đường giới hạn.'],
  ['matcat', 'Thể hiện', 'Thể hiện địa vật lên mặt cắt', 'Nhà, cột điện, mương lên mặt cắt.'],
  ['matcat', 'Thể hiện', 'Khuôn đường cũ và lớp kết cấu', 'Xác định mép khuôn đường hiện trạng.'],
  ['matcat', 'Thiết kế', 'Mặt cắt điển hình', 'Tạo mặt cắt điển hình, áp cho cả tuyến.'],
  ['matcat', 'Thiết kế', 'Thiết kế Taluy', 'Taluy giật cấp, rãnh đỉnh, rãnh cơ, rãnh chân.'],
  ['matcat', 'Thiết kế', 'Copy thiết kế trắc ngang', 'Copy thiết kế theo phạm vi cọc.'],
  ['matcat', 'Thiết kế', 'Vét hữu cơ, vét bùn', 'Đánh cấp nền đắp, hố vét vách đứng.'],
  ['matcat', 'Thiết kế', 'Vải địa kỹ thuật', 'Lớp đáy bọc vải, thông số bọc.'],
  ['matcat', 'Khuôn đường', 'Khai báo khuôn đường', 'Lớp kết cấu áo đường, mở rộng khuôn.'],
  ['matcat', 'Khuôn đường', 'Áp khuôn theo hiện trạng', 'Bù vênh, chia đoạn theo chênh cao.'],
  ['matcat', 'Khuôn đường', 'Kiểm toán kết cấu áo đường', 'Áo đường mềm TCCS 38:2022, BTXM TCCS 39:2022, xuất Excel / PDF.'],
  ['kluong', 'Diện tích', 'Lập mã diện tích', 'Công thức mã diện tích, chạy thử từng bước.'],
  ['kluong', 'Diện tích', 'Thể hiện diện tích', 'Hatch xem trước, ghi diện tích lên mặt cắt.'],
  ['kluong', 'Khối lượng', 'Tính khối lượng', 'Khối lượng theo trung bình mặt cắt.'],
  ['kluong', 'Bảng KL', 'Xuất bảng khối lượng', 'Bảng AutoCAD và Excel, chọn phạm vi cọc.'],
  ['matbang', 'Mặt bằng tuyến', 'Dựng 3D tuyến', 'Dựng mặt đường, taluy 3D lên bình đồ.'],
  ['matbang', 'Mô phỏng 3D', 'Mô phỏng 3D', 'Xuất trang HTML: địa hình, ảnh vệ tinh, xe chạy.'],
  ['matbang', 'Mô phỏng 3D', 'Mặt nước, ao hồ, sông suối', 'Thêm mặt nước vào mô phỏng.'],
  ['atgt', 'Vạch sơn', 'Vẽ vạch sơn', 'Theo tuyến, theo Pline hoặc vẽ tự do.'],
  ['atgt', 'Vạch sơn', 'Ghi chú và tra cứu vạch sơn', 'Ghi chú, tra ý nghĩa vạch sơn.'],
  ['atgt', 'Vạch sơn', 'Thống kê vạch sơn', 'Thống kê chiều dài, diện tích vạch sơn.'],
  ['atgt', 'Biển báo', 'Vẽ trụ biển báo', 'Trụ đơn, trụ nhiều biển.'],
  ['atgt', 'Biển báo', 'Chèn biển báo', 'Chọn biển từ thư viện, chèn vào trụ.'],
  ['atgt', 'Biển báo', 'Thống kê biển báo', 'Bảng thống kê biển báo, xuất Excel.'],
  ['sannen', 'Thiết kế', 'Tạo lô san nền', 'Ranh giới lô, vùng bỏ qua.'],
  ['sannen', 'Thiết kế', 'Mặt thiết kế san nền', 'Phẳng, dốc, theo pline, cân bằng đào đắp.'],
  ['sannen', 'Thiết kế', 'Tính và vẽ san nền', 'Lưới ô vuông, 3 cách tính khối lượng.'],
  ['sannen', 'Trình bày', 'Vẽ đồng mức thiết kế', 'Đồng mức, chữ cao độ, mũi tên dốc.'],
  ['sannen', 'Trình bày', 'Vẽ mặt cắt taluy san nền', 'Mặt cắt taluy quanh lô.'],
  ['sannen', 'Trình bày', 'Tạo lưới trục', 'Lưới trục san nền theo ô lưới.'],
  ['sannen', 'Trình bày', 'Xuất bảng khối lượng san nền', 'Tổng hợp tất cả các lô.'],
  ['thoatnuoc', 'Cống đô thị', 'Vẽ mạng cống', 'Tuyến chính, tuyến nhánh, hố ga.'],
  ['thoatnuoc', 'Cống đô thị', 'Lưu vực, hệ số C', 'Chia lưu vực cho từng hố, hệ số dòng chảy.'],
  ['thoatnuoc', 'Cống đô thị', 'Tính thủy lực cống', 'Tự chọn D, i theo TCVN 7957:2023.'],
  ['thoatnuoc', 'Cống đô thị', 'Kích thước hố ga', 'Tối thiểu theo Mục 6.3.2, gom loại.'],
  ['thoatnuoc', 'Cống đô thị', 'Trắc dọc cống', 'Vẽ trắc dọc cống, thể hiện lên mặt cắt ngang.'],
  ['thoatnuoc', 'Cống đô thị', 'Khối lượng đào đắp cống', 'Đào hào, hố ga theo TCVN 4447:2012.'],
  ['thoatnuoc', 'Cống đô thị', 'Mô hình 3D thoát nước', 'Dựng cống, hố ga 3D.'],
  ['nutgiao', '', 'Vuốt nối hẻm, đường hiện hữu', 'Nối hẻm vào tuyến thiết kế.'],
  ['nutgiao', '', 'Khai báo khuôn vuốt nối', 'Khuôn riêng cho phần vuốt nối.'],
  ['nutgiao', '', 'Bảng khối lượng nút giao', 'Bảng riêng cho các nút.'],
  ['inan', 'Khung tên', 'Mẫu khung tên', 'Thêm khung tên của đơn vị, tờ thử.'],
  ['inan', 'Bình đồ', 'Ghép khung bình đồ', 'Khung xoay theo tuyến, rải liên tục.'],
  ['inan', 'Trắc dọc', 'Ghép khung trắc dọc', 'Chia trắc dọc vào các tờ.'],
  ['inan', 'BĐ + TD', 'Ghép bình đồ và trắc dọc', 'Bình đồ trên, trắc dọc dưới cùng một tờ.'],
  ['inan', 'Mặt cắt', 'Ghép khung mặt cắt', 'Xếp mặt cắt vào tờ.'],
  ['inan', 'Danh sách', 'Xuất danh mục PDF', 'Xuất toàn bộ tờ ra PDF tự động.'],
  ['caidat', 'Menu', 'Menu dạng cây', 'Tìm mọi nút trong bảng, gõ không dấu.'],
  ['caidat', 'Phím tắt', 'Phím tắt mở tab', 'Tự đặt lệnh tắt mở từng tab.'],
  ['caidat', 'Thông tin', 'Kiểm tra cập nhật', 'Xem phiên bản mới, tải bộ cài.']
];

/* Clip trên kênh youtube.com/@thinhba. chap: [giây bắt đầu, tên phần] */
/* Danh sách dự phòng. Trang tự lấy clip mới của kênh qua api/clips.js, clip có sẵn ở đây giữ tên ngắn và thời lượng ghi tay */
TK.clips = [
  { id: 'L0YVVaAvpDw', pub: '2026-12-24', len: 684, short: 'Đường đô thị, cải tạo, thoát nước', title: 'Thiết kế đường đô thị (Cải tạo / Thoát nước) bằng phần mềm TkTool', chap: [[0, 'Con đường cũ, mặt cắt mới'], [33, 'Ra hiện trường bằng Street View'], [88, 'Tuyến, cọc, sửa mặt cắt'], [130, 'Khai mặt đường cũ'], [184, 'Nâng bao nhiêu là đủ'], [252, 'Mở rộng và bù vênh'], [350, 'Thoát nước'], [462, 'Vuốt nối hẻm'], [509, 'An toàn giao thông'], [552, 'AI lập công thức, sửa bản vẽ'], [640, 'Sáu câu hỏi']] },
  { id: 'Re6J1ytXhXo', pub: '2026-12-17', len: 2164, short: 'Thiết kế đường từ A đến Z', title: 'Hướng dẫn thiết kế tuyến đường bằng TkTool', chap: [[0, 'Nhận việc'], [119, 'Dựng địa hình từ điểm đo'], [253, 'Nhìn thực địa mà không rời bàn'], [330, 'Vạch tim tuyến'], [437, 'Cắm cọc và lấy cao độ'], [539, 'Trắc dọc và đường đỏ'], [684, 'Trắc ngang tự nhiên'], [783, 'Thiết kế trắc ngang'], [945, 'Kiểm toán áo đường'], [1004, 'Diện tích và khối lượng'], [1148, 'Thoát nước mưa'], [1432, 'Chủ đầu tư đổi ý'], [1589, 'Vạch sơn, biển báo, nút giao, san nền'], [1758, 'In cả tập hồ sơ'], [1920, 'Con đường hiện ra'], [2111, 'Kết']] },
  { id: '2v8mXdbWpw4', pub: '2026-12-23', len: 421, short: 'AI hỗ trợ thiết kế', title: 'Tích hợp AI hỗ trợ thiết kế trong phần mềm TkTool', chap: [[0, 'Hỏi bản vẽ bằng tiếng Việt'], [30, 'Chọn cách nối'], [62, 'Cài cách Chạy ngầm'], [121, 'Cài với Claude'], [183, 'Cài với Antigravity'], [207, 'Hỏi thế nào cho trúng'], [286, 'Nhờ AI làm, bạn duyệt'], [381, 'Kiểm soát và khi trục trặc']] },
  { id: 'gr17fc6COBg', pub: '2026-12-23', len: 548, short: 'Đường miền núi', title: 'Hướng dẫn chi tiết thiết kế đường miền núi bằng TkTool', chap: [[0, 'Một bên núi, một bên vực'], [29, 'Tuyến và siêu cao'], [84, 'Dưới đất là gì'], [136, 'Mặt cắt điển hình'], [171, 'Cân bằng đào đắp'], [232, 'Áp lên mặt cắt'], [264, 'Phía núi: giật cấp, rãnh'], [317, 'Phía vực: tường chắn'], [460, 'Khối lượng, đối chiếu'], [508, 'Năm câu hỏi']] },
  { id: '4XejtWDWEaI', pub: '2026-12-19', len: 522, short: 'Thoát nước, thủy lực', title: 'Hướng dẫn chi tiết thoát nước mưa và tính toán thủy lực bằng phần mềm TkTool', chap: [[0, 'Số liệu mưa và cài đặt tuyến'], [75, 'Vẽ mạng cống'], [114, 'Chỉnh sửa tuyến cống'], [182, 'Cống hiện trạng và cây tuyến'], [235, 'Lưu vực và thủy lực'], [295, 'Trắc dọc và giao cắt'], [327, 'Hào đào và khối lượng'], [361, 'Mô hình 3D kiểm tra'], [389, 'Rãnh xây: tuyến và hố ga'], [472, 'Rãnh xây: trắc dọc, mặt cắt, 3D'], [509, 'Kết']] }
];

/* Dự phòng khi không đọc được file Version trên GitHub */
TK.versionFallback = `[ver]1.0.21[/ver]
[date]24.12.2026[/date]
[info]
24.12.2026: v1.0.21
- Tính năng mới:
+ Thiết kế cống tự do không áp tiêu chuẩn, nhiều độ dốc trên cùng 1 tuyến
+ Thiết kế rãnh tự do không cần hố ga, cửa xả
+ Tích hợp AI hỗ trợ tìm lỗi, tạo mặt cắt điển hình, sửa mặt cắt địa hình, tạo mã diện tích, khối lượng, rà soát lỗi thiết kế... Đừng bắt nó làm hết, nó chỉ là trợ lý hỗ trợ kỹ sư làm tốt hơn thôi nhé!
+ Pick kiểm tra CĐTK/CĐTN (3D View > Mặt bằng tuyến > nhóm Tra cao độ)
+ Chuyển bản vẽ Ads/TDT về TkTool để xử lý tiếp (Tuyến -> Tạo tuyến từ bản vẽ Ads/TDT). Tính năng đang thử nghiệm, chỉ chạy chuẩn nếu đối tượng thiết kế chuẩn, còn những thiết kế phức tạp, mượn đối tượng nhiều lúc không nhận ra được.
- Cải tiến:
+ Nâng cấp áp taluy theo địa chất có thêm điều kiện bỏ qua khi địa tầng mỏng
+ Mở rộng cho khuôn áp theo hiện trạng
+ Cho phép chọn nhiều trụ để áp biển báo
- Sửa lỗi:
+ Bấm U rồi REDO không làm lại được khi đang mở TkTool
+ Quét chọn bị vướng chuột khi thêm, loại bỏ dữ liệu bình đồ
+ Cập nhật khuôn đường phải gõ REGEN mới thấy hình mới
+ An toàn dữ liệu hơn khi đổi tuyến, đổi bản vẽ, đổi tên cọc và xóa thiết kế
+ Các lỗi lặt vặt nhỏ nhặt do mọi người góp ý.
18.12.2026: v1.0.20
- Tính năng mới:
+ Áp taluy theo địa chất
+ Nút "Áp theo" dùng để sao chép nhanh khuôn đường
+ Ghép trắc dọc in theo MSS linh hoạt
+ Cập nhật vài tính năng nhỏ của thoát nước
- Sửa lỗi:
+ Đánh cấp pick thủ công không hoạt động
+ Sửa một số lỗi cảnh báo công thức diện tích
+ Sửa vài lỗi nhỏ
11.12.2026: v1.0.19
- Tính năng mới: 
+ Thiết kế rãnh xây (tab Th.Nước)
+ Đường đỏ trắc dọc cân bằng đào đắp
+ Cập nhật tính năng tính toán KCAĐ mềm, vẽ và tính Ech từng lớp.
+ Mã địa vật và đường cũ vẽ từ file NTD, TDTN. Xuất số liệu tuyến, chuyển đổi file cũng nhận mã địa vật.
+ Sửa số liệu tuyến trực tiếp bằng biên tập và cập nhật tuyến theo file NTD.
+ Cập nhật giao diện Tính diện tích và Khối lượng để dễ thao tác hơn
+ Tách riêng tab Địa chất để khai báo riêng và chỉnh sửa để nhập nhanh hơn, thuận tiện hơn.
- Sửa lỗi:
+ Lỗi cộng dồn lý trình
+ Lỗi đứt thước lý trình
+ Lỗi Street View không khởi động được
+ Sửa một số lỗi do anh em báo cáo mà mình không nhớ hết được ^_^
07.12.2026: v1.0.18
- Tính năng mới: 
+ Copy thiết kế ra bản vẽ khác (M.Cắt->Thiết kế->N.Cao)
+ Google street view trực tiếp từ bản vẽ (tab GGMap)
+ Đảo chiều tuyến file NTD (DLBD->Công cụ) bổ sung thao tác hàng loạt trong bảng
+ Làm lại toàn bộ tính năng Thoát nước theo hướng dễ thao tác hơn
+ Bổ sung mã đối tượng mới để tính toàn bộ TKTN (thay vì phải chọn từng đối tượng)
+ Bổ sung Đứt thước lý trình theo cọc Km (Trắc dọc)
+ Bổ sung Vẽ mặt bằng taluy (3DView->Mặt bằng tuyến)
- Sửa lỗi:
+ Lỗi mã đối tượng đường địa chất, lỗi tính diện tích
+ Lỗi không cho nhập độ dốc = 0 của San nền
+ Lỗi không mở rộng trắc ngang khi chưa có số liệu
03.12.2026: v1.0.17
- Thêm nút tạo Đường bao địa hình (tab DLBĐ)
- Cập nhật tính năng bố trí Đường cong đứng linh hoạt hơn
- Thêm tính năng Khai báo Địa chất (tab Tr.Dọc)
- Taluy: tách riêng đối tượng rãnh, cho phép tùy chọn tách riêng đối tượng Taluy đào và Taluy đắp
- Đánh cấp giờ cho phép tính riêng
- Khối lượng: bổ sung mã tính tổng bề rộng thiết kế (chiếm dụng)
- Sửa lỗi Không vẽ đầu bảng từ cột thứ 2
- Sửa lỗi cập nhật đường đỏ làm khuôn đường cũ di chuyển theo
28.11.2026: v1.0.16
- Cập nhật tính năng:
+ DLBĐ: pick cao độ từ LTG, sửa lỗi LTG, tăng Lmin lên 3000 (3km).
+ Tuyến: tạo tuyến từ file TDTN của TDT, chuyển file TDTN thành NTD. Thiết kế siêu cao ngay tại đường cong. Bổ sung cong Clothoid (Cong chuyển tiếp).
+ Trắc dọc: sửa lỗi cong đứng, bổ sung điền L chuyển tiếp và W mở rộng vào Sơ họa tuyến
+ Mặt cắt: bổ sung điền thiết kế chênh cao tim
+ 3D View: bổ sung thêm model, tạo mặt nước, ao hồ, sông suối...
28.11.2026: v1.0.15
- Tính năng mới: Ghép khung in, xuất danh mục PDF tự động và Mô phỏng tuyến 3D
- Cập nhật: Tạo mái taluy vét hữu cơ, vét bùn. Mở rộng khuôn. Bổ sung nhận diện các phiên bản Civil 3D. Bổ sung mã địa vật vào file NTD. Bổ sung thêm tùy chọn nội suy điểm mia. 
- Sửa lỗi: Lỗi thể hiện diện tích.
24.11.2026: v1.0.14
- Bổ sung thu phong giao diện dành cho các loại màn hình khác nhau
24.11.2026: v1.0.13
- Sửa lỗi khởi động bằng icon
24.11.2026: v1.0.12
- Tính năng mới: Thay đổi MSS và Bề rộng trắc ngang. Sắp xếp thông minh, tự xuống hàng, dời cột khi trắc ngang đè nhau. Bề rộng trắc ngang theo đường giới hạn. Mở rộng khuôn đường. Cài đặt khuôn đường theo đối tượng.
- Giao diện: Chạy tool bằng icon. Giao diện Noel.
- Sửa lỗi một số tính năng.
23.11.2026: v1.0.11
- Sửa lỗi: Lỗi tính diện tích VHC khi điểm mia thẳng đứng. Lỗi cập nhật taluy khi dịch đường đỏ.
22.11.2026: v1.0.10
- Tính năng mới: Thiết kế Vuốt nối hiện trạng. 
- San nền:  Vẽ lưới trục san nền. Vẽ mặt cắt taluy san nền
- Thiết kế taluy: Thiết kế taluy giật cấp, tạo rãnh thu.
- Khảo sát: sửa đường tự nhiên theo Pline, vẽ ao mương
- Sửa một số lỗi cũ còn tồn đọng.
20.11.2026: v1.0.9
- Cập nhật: Tính năng siêu cao giờ cho phép lựa chọn vị trí đạt đỉnh siêu cao. Chỉnh sửa tính năng VHC-VB.
- Sửa lỗi: Phát sinh cọc bị lỗi trùng tên.
19.11.2026: v1.0.8
- Tính năng mới: cập nhật bộ tiêu chuẩn áp siêu cao, kèm điều chỉnh nội suy siêu cao, có Xem 3D để dễ hiểu.
- Cải tiến: tính năng vét bùn - vét hữu cơ được cập nhật thông minh hơn, cho phép pick thủ công, kèm bổ sung hướng dẫn dễ hiểu.
- Sửa lỗi: Văng Cad khi tính san nền. Sửa lỗi vạch 2.1 tỉ lệ 1:3
18.11.2026: v1.0.7
- Tính năng mới: kiểm toán kết cấu áo đường mềm theo TCCS 38:2022/TCĐBVN và mặt đường BTXM theo TCCS 39:2022/TCĐBVN, xuất thuyết minh ra Excel hoặc PDF; Tạo mặt cắt điển hình 3D của tuyến.
- Hướng dẫn: thêm hướng dẫn bằng hoạt ảnh cho lập mã diện tích và áp khuôn theo hiện trạng.
- Cải tiến: cấu hình bảng dưới mặt cắt, áp khuôn theo hiện trạng, đường hiện trạng, tạo tuyến và phát sinh cọc.
16.11.2026: v1.0.6
- Tính năng mới: cập nhật tính năng Thoát nước mưa, bổ sung hướng dẫn thiết kế trắc ngang bằng hoạt ảnh, cập nhật biên tập NTD. Thêm Menu dạng sơ đồ cây (tab Cài đặt), cho phép đóng mở tool khi khởi động.
- Giao diện: làm mới thanh tab chính: biểu tượng, nhãn dễ đọc, màu riêng cho từng phân hệ, rê chuột xem tên đầy đủ
- Sửa lỗi: tắt “Mở TkTool khi khởi động” nhưng bảng vẫn tự mở, lỗi chết cad khi khởi động lần đầu.
13.11.2026: thêm tính năng biên tập file NTD và phun điểm từ file TXT lên bình đồ. Sửa lỗi nhận sai định dạng file NTD. Chỉnh sửa tính năng MSS và điền độ dốc trắc dọc.
13.11.2026: sửa lỗi xuất NTD phần mềm khác không đọc được, sửa lỗi xuất KMZ bị lỗi font chữ.
12.11.2026: thêm tính năng San nền, chỉnh sửa lỗi tính năng tạo file NTD từ bản vẽ trắc dọc - trắc ngang
08.11.2026: phát hành phiên bản đầu tiên của TKTool, tool đã hỗ trợ đầy đủ các tính năng cần thiết và nâng cao để thiết kế tuyến đường hoàn chỉnh. Thử nghiệm, chưa thu phí
[/info]
[url]https://raw.githubusercontent.com/thinhba/TKTool/main/Releases/TkTool_V1.0.21.exe[/url]`;
