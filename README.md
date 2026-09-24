<div align="center">

<img src="public/logo.png" alt="Chiếu Nẫu Logo" width="140" />

# 🌾 CHIẾU NẪU — GÌN NGHỀ, GIỮ SINH KẾ
### Nền Tảng Thương Mại Điện Tử Chuẩn PWA & Hệ Thống Tem QR Định Danh Nguồn Gốc Sản Phẩm Thủ Công

*A Modern Progressive Web App (PWA) E-Commerce Platform with Real-Time QR Product Traceability, Interactive Leaflet Logistics Map & Cultural Storytelling*

[![React 19](https://img.shields.io/badge/React-19.0.0-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Vite 6](https://img.shields.io/badge/Vite-6.0-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![PWA Ready](https://img.shields.io/badge/PWA-Vite_PWA_Offline_Ready-5A0FC8?style=for-the-badge&logo=pwa&logoColor=white)](https://web.dev/progressive-web-apps/)
[![Leaflet](https://img.shields.io/badge/Leaflet-1.9.4_Interactive_Map-199900?style=for-the-badge&logo=leaflet&logoColor=white)](https://leafletjs.com/)
[![QR Scanner](https://img.shields.io/badge/QR_Scanner-html5--qrcode-E9573F?style=for-the-badge&logo=qr-code&logoColor=white)](https://github.com/mebjas/html5-qrcode)
[![Node.js](https://img.shields.io/badge/Node.js-Express_4-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![SQLite](https://img.shields.io/badge/SQLite-Embedded_Database-003B57?style=for-the-badge&logo=sqlite&logoColor=white)](https://www.sqlite.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-emerald?style=for-the-badge)](LICENSE)

<br />

[🌐 Trải Nghiệm Demo Online](https://cuoc-thi-react.vercel.app) • [📖 Giới Thiệu](#-giới-thiệu--bối-cảnh-dự-án) • [✨ Tính Năng Nổi Bật](#-tính-năng-nổi-bật) • [🏛️ Kiến Trúc Công Nghệ](#-kiến-trúc-công-nghệ) • [📱 Trải Nghiệm PWA](#-trải-nghiệm-pwa--mobile-first) • [🚀 Hướng Dẫn Cài Đặt](#-hướng-dẫn-cài-đặt--khởi-chạy) • [🔑 Tài Khoản Demo](#-tài-khoản-trải-nghiệm-demo) • [👨‍💻 Tác Giả](#-tác-giả--liên-hệ)

---

</div>

## 📖 Giới Thiệu & Bối Cảnh Dự Án

Làng nghề dệt chiếu cói truyền thống miền Trung (đặc biệt là Hoài Nhơn, Bình Định) đang đối mặt với nguy cơ mai một trước sự lấn át của chiếu nhựa công nghiệp giá rẻ. Nghệ nhân lành nghề chủ yếu là người cao tuổi và phụ nữ nông thôn, thiếu kênh phân phối hiện đại và gặp khó khăn trong việc chứng minh giá trị nguyên bản, chống hàng giả.

**Chiếu Nẫu** ra đời như một giải pháp chuyển đổi số toàn diện:
1. **Bảo tồn & Quảng bá Di sản**: Số hóa câu chuyện làm nghề, minh bạch hóa quy trình thủ công từ cánh đồng cói đến chiếc chiếu hoàn thiện.
2. **Minh bạch Nguồn gốc bằng Tem QR**: Tích hợp công nghệ quét mã QR trực tiếp qua camera giúp người tiêu dùng truy xuất nguồn gốc tem OCOP, chứng nhận nghệ nhân và tác động xã hội của từng sản phẩm.
3. **Trải nghiệm Mua sắm Mobile-first mượt mà**: Ứng dụng công nghệ **Progressive Web App (PWA)** cho phép cài đặt trực tiếp lên điện thoại thông minh không cần qua App Store/Google Play, tải trang tức thì và hoạt động mượt cả khi mất kết nối mạng.

---

## ✨ Tính Năng Nổi Bật

### 📱 1. Trải Nghiệm Progressive Web App (PWA) Thuần Mobile
- **Cài đặt Không Cần App Store (Add to Home Screen - A2HS)**: Tự động kích hoạt banner gợi ý người dùng cài app chỉ với 1 click. Giao diện mở ở chế độ `standalone` không thanh địa chỉ trình duyệt, có Splash Screen và biểu tượng ứng dụng riêng biệt.
- **Khả Năng Chạy Offline & Bộ Nhớ Đệm Thông Minh (Workbox)**:
  - Sử dụng chiến lược `NetworkFirst` cho các API dữ liệu với thời gian chờ 3s trước khi trả về dữ liệu lưu trong cache.
  - Chiến lược `CacheFirst` / `StaleWhileRevalidate` cho hình ảnh, font chữ và static assets giúp tải trang cực nhanh.
  - Trang chuyên biệt **`/offline`** hiển thị thân thiện khi người dùng mất hoàn toàn kết nối Internet.
- **Thanh Điều Hướng Ứng Dụng (Bottom Tab Bar)**: Cung cấp trải nghiệm chuẩn app di động với thanh tab dưới cùng: Trang chủ, Khám phá, Quét mã QR, Giỏ hàng, Tài khoản.
- **Cập nhật Phiên Bản Chủ Động (`PWAUpdateToast`)**: Thông báo cập nhật mượt mà khi hệ thống có phiên bản mới mà không ép buộc reload đột ngột.

### 🔍 2. Hệ Thống Tem QR Định Danh & Chống Hàng Giả (Verify Engine)
- **Quét Mã Thời Gian Thực Qua Camera (`html5-qrcode`)**: Mở camera điện thoại trực tiếp trên trình duyệt web để quét tem QR dán trên từng sản phẩm Chiếu Nẫu.
- **Hỗ Trợ Tải Ảnh Tem QR**: Cho phép tải ảnh chụp sẵn từ thư viện ảnh để phân tích và giải mã tem.
- **Hồ Sơ Truy Xuất Chi Tiết (Product Provenance)**:
  - Hiển thị thông tin nguồn gốc cánh đồng cói, nghệ nhân dệt chiếu, ngày hoàn thiện và mã định danh duy nhất.
  - Huy hiệu chứng thực **OCOP** và con dấu cam kết của nghệ nhân làng nghề (`ArtisanSeal`).
  - Đo lường tác động xã hội cụ thể của đơn hàng: Số giờ công đóng góp cho nghệ nhân, lượng rác thải nhựa giảm thiểu.

### 🗺️ 3. Bản Đồ Định Vị Giao Nhận Tương Tác (`AddressMapPicker`)
- Tích hợp bản đồ mã nguồn mở **Leaflet (OpenStreetMap)** trực quan ngay trong bước thanh toán (Checkout).
- Cho phép khách hàng ghim vị trí nhận hàng chính xác trên bản đồ hoặc định vị tự động vị trí hiện tại qua Geolocation API.
- Tự động điền địa chỉ, tính toán cung đường và tối ưu hóa tuyến đường giao nhận cho đơn vị vận chuyển.

### 🎭 4. Trải Nghiệm Văn Hóa Đắm Chìm (Cultural Immersion)
- **Âm Thanh Làng Nghề (`AmbienceAudio`)**: Bật âm thanh mộc mạc của tiếng khung cửi dệt chiếu, tiếng cói xào xạc tạo cảm xúc thư thái và gợi nhớ nét đẹp văn hóa truyền thống.
- **Kính Lúp Kỹ Thuật Số (`CraftMagnifier`)**: Tính năng phóng to vi mô từng sợi cói, mắt dệt thủ công giúp khách hàng cảm nhận độ tinh xảo của sản phẩm.
- **Thanh Trượt So Sánh (`BeforeAfterSlider`)**: So sánh trực quan giữa Chiếu Cói Tự Nhiên và Chiếu Nhựa Công Nghiệp về độ bền, độ thoáng khí và tính thân thiện môi trường.
- **Bento Grid Tác Động Xã Hội (`SocialImpactBento`)**: Trực quan hóa dữ liệu về số hộ gia đình nghệ nhân được hỗ trợ sinh kế và diện tích đất cói được gìn giữ.

### 🛒 5. Hệ Thống Thương Mại Điện Tử & Quản Trị Toàn Diện
- **Danh Mục Sản Phẩm Đa Dạng**: Chiếu nằm truyền thống, chiếu gấp văn phòng, đệm thiền/yoga, túi cói thời trang, gói quà tặng doanh nghiệp B2B (`B2BGiftsPage`).
- **Giỏ Hàng & Thanh Toán Thuận Tiện**: Giỏ hàng trượt nhanh (`CartDrawer`), hỗ trợ nhiều hình thức thanh toán (COD, Chuyển khoản VietQR, VNPAY/MoMo).
- **Hệ Thống Quản Trị Admin**: Phân hệ quản lý đơn hàng, cập nhật danh mục sản phẩm, theo dõi lượt quét mã QR định danh và xuất báo cáo doanh thu.

---

## 🏛️ Kiến Trúc Công Nghệ

```
duAnCuocThiMoi (WebBanHangCoApp-PWA-)
├── public/                            # Static assets, PWA Icons (192x192, 512x512, maskable)
│   ├── favicon.ico
│   ├── logo.png                       # Logo chính của thương hiệu Chiếu Nẫu
│   ├── pwa-192x192.png                # Biểu tượng PWA Android tiêu chuẩn
│   └── pwa-512x512.png                # Biểu tượng PWA độ phân giải cao
├── server/                            # Backend REST API Server (Node.js/Express)
│   ├── data/                          # SQLite Database lưu trữ sản phẩm & đơn hàng
│   └── index.js                       # Điểm khởi chạy API Server Express, JWT Auth & Upload
├── src/                               # Frontend Single Page Application
│   ├── components/
│   │   ├── admin/                     # Bảng điều khiển Quản trị viên
│   │   ├── app/                       # Thành phần Mobile App (BottomTabBar, AppSplash, ExploreSheet)
│   │   ├── layout/                    # Navbar, Footer, PageLoader
│   │   └── ui/                        # UI tương tác (AddressMapPicker, QR Scanner, AmbienceAudio, Bento...)
│   ├── contexts/                      # React Contexts (AuthContext, CartContext, PWAContext)
│   ├── data/                          # Dữ liệu hạt giống (Products, Stories, OCOP Certs)
│   ├── hooks/                         # Custom Hooks (usePWA, useLocalStorage, useDebounce)
│   ├── pages/                         # Các trang giao diện (Home, Products, Verify, Cart, Checkout...)
│   ├── styles/                        # Hệ thống Design Tokens CSS (Warm & Organic Artisan Palette)
│   ├── App.jsx                        # Root Routing & App Layout Shell
│   └── main.jsx                       # Entry Point đăng ký PWA Service Worker
├── vite.config.js                     # Cấu hình Vite 6 & VitePWA Workbox Cache Strategy
├── package.json                       # Dependencies & Scripts
└── README.md                          # Tài liệu dự án
```

### 🛠️ Chi Tiết Công Nghệ Sử Dụng

| Tầng Hệ Thống | Công Nghệ | Vai Trò & Điểm Nổi Bật |
|---|---|---|
| **Core Frontend** | **React 19.0 + Vite 6** | Tốc độ bundle siêu tốc, cơ chế rendering mới nhất của React 19 |
| **Routing** | **React Router DOM v7** | Định tuyến SPA mượt mà, hỗ trợ Deep-linking quét mã QR |
| **PWA & Offline** | **vite-plugin-pwa (Workbox)** | Cài đặt A2HS, Cache chiến lược NetworkFirst & StaleWhileRevalidate |
| **Bản Đồ Logistics** | **Leaflet 1.9.4** | Tích hợp OpenStreetMap trực quan hóa vị trí giao hàng không phụ thuộc Google Maps API |
| **Quét Mã QR** | **html5-qrcode 2.3.8** | Trích xuất dữ liệu tem định danh thời gian thực trực tiếp qua camera trình duyệt |
| **Backend REST API** | **Node.js + Express 4.21** | Xử lý nghiệp vụ đặt hàng, xác thực JWT và quản lý mã tem QR |
| **Cơ Sở Dữ Liệu** | **SQLite (sql.js / better-sqlite3)** | Lưu trữ dữ liệu đơn hàng, người dùng và truy xuất nguồn gốc nhẹ, ổn định |
| **Deployment** | **Vercel + Render** | Frontend CI/CD trên Vercel Edge Network, Backend trên Render Docker/Node |

---

## 📱 Trải Nghiệm PWA & Mobile-First

Chiếu Nẫu được thiết kế theo tư duy **Mobile-First** nhằm giải quyết rào cản người dùng không muốn tải ứng dụng nặng từ kho ứng dụng:

```
[Khách hàng mở trình duyệt] 
       │
       ▼
[Nhận diện PWA Manifest & Service Worker]
       │
       ├─► Bấm "Cài đặt ngay" ➔ Biểu tượng Chiếu Nẫu xuất hiện trên màn hình chính (HomeScreen)
       ├─► Khởi động độc lập (Standalone Mode - Không viền trình duyệt, có Splash Screen)
       ├─► Khi mất kết nối mạng ➔ Service Worker kích hoạt Cache, hiển thị Offline Fallback
       └─► Quét tem QR trực tiếp bằng Camera không cần cài app quét mã bên thứ ba
```

---

## 🚀 Hướng Dẫn Cài Đặt & Khởi Chạy

### 1. Yêu Cầu Môi Trường
- **Node.js**: Phiên bản `>= 18.x` trở lên
- **NPM**: Phiên bản `>= 9.x`

### 2. Các Bước Cài Đặt

```bash
# 1. Clone repository về máy
git clone https://github.com/Toannguyen231/WebBanHangCoApp-PWA-.git

# 2. Di chuyển vào thư mục dự án
cd WebBanHangCoApp-PWA-

# 3. Cài đặt các gói phụ thuộc
npm install
```

### 3. Cấu Hình Biến Môi Trường (`.env`)

Tạo file `.env` tại thư mục gốc dựa theo `.env.example`:

```env
# URL API Backend (để trống nếu chạy proxy local)
VITE_API_URL=http://localhost:5000

# Khóa bí mật JWT (cho Backend)
JWT_SECRET=chieu-nau-secret-key-2026
PORT=5000
```

### 4. Khởi Chạy Ứng Dụng

```bash
# Khởi chạy đồng thời cả Frontend (Vite) và Backend (Express):
npm run dev:all

# Hoặc khởi chạy riêng lẻ:
npm run dev      # Khởi chạy Frontend tại: http://localhost:5173
npm run server   # Khởi chạy Backend API tại: http://localhost:5000
```

---

## 🔑 Tài Khoản Trải Nghiệm Demo

Khi truy cập phiên bản [Live Demo](https://cuoc-thi-react.vercel.app), bạn có thể sử dụng thông tin tài khoản dưới đây để kiểm tra phân hệ quản trị:

| Phân Hệ | Đường Dẫn | Tài Khoản | Mật Khẩu | Quyền Hạn |
|---|---|---|---|---|
| **Cổng Khách Hàng** | `/` | *(Không yêu cầu đăng nhập)* | *(Tự do mua hàng & quét tem)* | Mua sắm, Quét tem QR, Xem bản đồ |
| **Quản Trị Admin** | `/admin` | `admin` | `admin123` | Quản lý sản phẩm, đơn hàng, tra cứu mã định danh |

---

## 👨‍💻 Tác Giả & Liên Hệ

* **Lập trình viên**: **Nguyễn Ngọc Toàn**
* **GitHub**: [@Toannguyen231](https://github.com/Toannguyen231)
* **Email**: *nguyenngoctoan.dev@gmail.com* (hoặc email liên hệ của bạn)
* **Portfolio**: [https://toan-portfolio.vercel.app](https://toan-portfolio.vercel.app)

---

<div align="center">
  <sub>Dự án xây dựng với lòng tự hào và nhiệt huyết bảo tồn làng nghề thủ công truyền thống Việt Nam 🇻🇳</sub>
</div>
