# 📊 Cấu Trúc Dự Án Frontend-GNN

## 🎯 Tổng Quan Dự Án

**GNN.VIZ** là một nền tảng web tương tác để huấn luyện, trực quan hóa và phân tích Graph Neural Networks (Mạng Nơ-ron Đồ thị). Dự án được xây dựng như một phần của đồ án PBL5 tại Đại học Bách khoa Đà Nẵng.

### Mục đích
- Cung cấp công cụ trực quan hóa thời gian thực cho quá trình huấn luyện GNN
- Hỗ trợ nhiều kiến trúc GNN (GCN, GAT, GraphSAGE)
- Giúp sinh viên và nhà nghiên cứu hiểu rõ hơn về cách GNN hoạt động
- Cho phép chia sẻ và khám phá các dự án GNN trong cộng đồng

### Tech Stack
- **Framework**: React 19.2.0 + Vite 7.2.4
- **Routing**: React Router DOM 7.12.0
- **Styling**: TailwindCSS 3.4.19
- **State Management**: Zustand 5.0.10
- **Visualization**: 
  - Plotly.js 3.3.1 (biểu đồ 2D/3D)
  - React Force Graph 2D 1.29.0 (đồ thị mạng)
  - Recharts 3.6.0 (biểu đồ thống kê)
- **Icons**: Lucide React 0.562.0
- **Animation**: Framer Motion 12.26.2
- **HTTP Client**: Axios 1.13.2
- **File Processing**: XLSX 0.18.5

---

## 📁 Cấu Trúc Thư Mục

```
frontend-gnn/
├── public/                    # Tài nguyên tĩnh
│   └── vite.svg              # Logo Vite
├── src/                       # Mã nguồn chính
│   ├── assets/               # Tài nguyên (hình ảnh, SVG)
│   ├── components/           # Các component React
│   │   ├── dashboard/        # Components cho trang Dashboard
│   │   ├── layout/           # Components bố cục (Layout, Sidebar)
│   │   ├── ui/               # UI components tái sử dụng
│   │   └── views/            # View components
│   ├── data/                 # Dữ liệu và mock data
│   ├── hooks/                # Custom React hooks
│   ├── pages/                # Các trang chính của ứng dụng
│   │   └── auth/             # Trang đăng nhập/đăng ký
│   ├── routes/               # Cấu hình routing
│   ├── services/             # Services (API, Auth)
│   ├── store/                # Zustand store (quản lý state)
│   ├── utils/                # Utility functions
│   ├── App.jsx               # Component gốc
│   ├── App.css               # Styles cho App
│   ├── main.jsx              # Entry point
│   └── index.css             # Global styles
├── index.html                # HTML template
├── package.json              # Dependencies và scripts
├── vite.config.js            # Cấu hình Vite
├── tailwind.config.js        # Cấu hình TailwindCSS
├── postcss.config.js         # Cấu hình PostCSS
└── eslint.config.js          # Cấu hình ESLint
```

---

## 🗂️ Chi Tiết Các Thư Mục và File

### 📂 `/src/pages/` - Các Trang Chính

#### 🏠 `Index.jsx` (Landing Page)
**Mục đích**: Trang chủ giới thiệu dự án cho người dùng chưa đăng nhập

**Nội dung**:
- Hero section với CTA đăng ký
- Giới thiệu về Graph Neural Networks
- Danh sách tính năng chính (6 features)
- Giới thiệu 3 kiến trúc GNN (GCN, GAT, GraphSAGE)
- Quy trình 4 bước sử dụng
- 6 loại nhiệm vụ hỗ trợ (Node Classification, Link Prediction, etc.)
- Footer với thông tin team
- Hỗ trợ Dark/Light mode
- Animated background với nodes

**Đặc điểm**:
- Responsive design
- Smooth animations
- Dual theme (Light: Red accent, Dark: Violet accent)

---

#### 📊 `Dashboard.jsx`
**Mục đích**: Trang tổng quan sau khi đăng nhập

**Nội dung**:
- Thống kê tổng quan:
  - Tổng số dự án
  - Số thử nghiệm
  - Độ chính xác tốt nhất
  - Tổng số stars
- Danh sách dự án gần đây (3 dự án)
- Quick actions:
  - Huấn luyện mô hình mới
  - Khám phá cộng đồng
  - Xem lịch sử

**Đặc điểm**:
- Hiển thị thông tin cá nhân hóa
- Cards với gradient và shadow effects
- Phân quyền Admin/User

---

#### 📁 `Projects.jsx`
**Mục đích**: Quản lý và xem danh sách dự án

**Nội dung**:
- 2 tabs chính:
  - **Dự án của tôi**: Quản lý dự án cá nhân
  - **Cộng đồng**: Khám phá dự án công khai
- Tính năng:
  - Tìm kiếm dự án
  - Lọc theo trạng thái (Hoàn thành, Đang huấn luyện, Thất bại, Bản nháp)
  - 2 chế độ xem: Grid và List
  - Chia sẻ dự án lên cộng đồng (với modal markdown editor)
- Hiển thị thông tin:
  - Tên dự án, trạng thái
  - Số nút, số cạnh
  - Mô hình sử dụng
  - Độ chính xác
  - Public/Private status

**Đặc điểm**:
- Publish modal với Markdown editor
- Status badges với màu sắc phân biệt
- Model color coding

---

#### ➕ `NewProject.jsx`
**Mục đích**: Tạo dự án mới

**Nội dung**:
- Form tạo dự án với các trường:
  - Tên dự án
  - Mô tả
  - Chọn kiến trúc GNN
  - Chọn loại nhiệm vụ
  - Upload dữ liệu (nodes.csv, edges.csv)
  - Cấu hình hyperparameters

---

#### 🎨 `Studio.jsx`
**Mục đích**: Trang huấn luyện và trực quan hóa GNN thời gian thực

**Nội dung**:
- Upload dữ liệu (CSV files)
- Cấu hình huấn luyện:
  - Chọn mô hình (GCN/GAT/GraphSAGE)
  - Chọn task
  - Số epochs
  - Learning rate
  - Hidden dimensions
- Trực quan hóa thời gian thực:
  - Graph topology (force-directed graph)
  - Training metrics (loss, accuracy)
  - Embedding plot (t-SNE/PCA)
  - Terminal logs
- Điều khiển:
  - Start/Pause/Resume/Stop training
  - Epoch slider để xem lại từng epoch

**Đặc điểm**:
- Real-time visualization updates
- Interactive graph với node selection
- Mock training simulation
- Export results

---

#### 👥 `Community.jsx`
**Mục đích**: Khám phá và tương tác với dự án cộng đồng

**Nội dung**:
- Danh sách dự án công khai
- Lọc theo:
  - Mô hình
  - Task
  - Độ chính xác
- Tính năng:
  - Xem chi tiết dự án
  - Download dự án
  - Star/Like dự án
  - Xem ghi chú nghiên cứu (Markdown)

---

#### 📜 `History.jsx`
**Mục đích**: Xem lại lịch sử huấn luyện

**Nội dung**:
- Timeline các thử nghiệm
- Lọc theo:
  - Dự án
  - Thời gian
  - Trạng thái
- Chi tiết từng experiment:
  - Metrics
  - Hyperparameters
  - Visualizations
  - Logs

---

#### 👤 `Profile.jsx`
**Mục đích**: Quản lý thông tin cá nhân

**Nội dung**:
- Thông tin người dùng:
  - Avatar
  - Tên hiển thị
  - Email
  - Bio
- Thống kê:
  - Số dự án
  - Số stars nhận được
  - Số downloads
- Cài đặt:
  - Đổi mật khẩu
  - Theme preference
  - Thông báo

---

#### 🔔 `Notifications.jsx`
**Mục đích**: Hiển thị thông báo

**Nội dung**:
- Danh sách thông báo
- Phân loại:
  - Hệ thống
  - Dự án
  - Cộng đồng
- Đánh dấu đã đọc/chưa đọc

---

#### 📄 `NotificationDetail.jsx`
**Mục đích**: Chi tiết một thông báo

---

#### 🔐 `auth/Login.jsx`
**Mục đích**: Trang đăng nhập

**Nội dung**:
- Form đăng nhập (username/email + password)
- Link đến trang đăng ký
- Animated background
- Theme toggle

---

#### 📝 `auth/Register.jsx`
**Mục đích**: Trang đăng ký tài khoản

**Nội dung**:
- Form đăng ký:
  - Username
  - Email
  - Password
  - Display name
  - Bio (optional)
- Validation
- Link đến trang đăng nhập

---

### 📂 `/src/components/`

#### `layout/AppLayout.jsx`
**Mục đích**: Layout wrapper cho các trang đã đăng nhập

**Nội dung**:
- Sidebar navigation
- Main content area
- Responsive layout

---

#### `layout/Sidebar.jsx`
**Mục đích**: Thanh điều hướng bên trái

**Nội dung**:
- Logo
- Navigation links:
  - Dashboard
  - Projects
  - Studio
  - Community
  - History
  - Profile
- Notifications button
- User menu
- Theme toggle
- Logout

**Đặc điểm**:
- Active state highlighting
- Notification badge
- Collapsible on mobile

---

#### `layout/AuthLayout.jsx`
**Mục đích**: Layout cho trang đăng nhập/đăng ký

**Nội dung**:
- Split layout (form + visual)
- Animated background
- Theme toggle

---

#### `ui/` - UI Components

##### `AnimatedNodesBackground.jsx`
- Animated background với nodes và edges
- Sử dụng cho light mode

##### `AnimatedNodesDark.jsx`
- Animated background cho dark mode
- Violet/purple theme

##### `AnimatedNodesLight.jsx`
- Animated background cho light mode
- Red theme

##### `BrutalistButton.jsx`
- Button component với brutalist design
- Bold shadows và borders

##### `DataCard.jsx`
- Card component hiển thị data
- Reusable cho stats

##### `FileUploader.jsx`
- Component upload file CSV
- Drag & drop support
- File validation
- Preview data

##### `StatusBadge.jsx`
- Badge hiển thị trạng thái
- Color-coded (success, warning, error, info)

##### `TerminalView.jsx`
- Component hiển thị logs như terminal
- Auto-scroll
- Syntax highlighting

---

#### `dashboard/` - Dashboard Components

##### `ControlPanel.jsx`
- Panel điều khiển training
- Start/Stop/Pause buttons
- Hyperparameter inputs

##### `EmbeddingPlot.jsx`
- Visualize node embeddings
- 2D/3D scatter plot
- Interactive

##### `MetricsChart.jsx`
- Line chart cho metrics
- Loss, accuracy over epochs

##### `TopologyGraph.jsx`
- Force-directed graph visualization
- Node coloring by class/prediction
- Interactive selection

---

### 📂 `/src/store/`

#### `useStore.js`
**Mục đích**: Zustand store - quản lý state toàn cục

**State quản lý**:
- **Theme**: Light/Dark mode
- **Auth**: User info, login/logout
- **Projects**: CRUD operations
- **Experiments**: Training history
- **Notifications**: Unread count, mark read
- **Training**: Real-time training state
  - Status (idle/running/paused/completed)
  - Current epoch
  - Metrics (loss, accuracy)
  - Logs

**Actions**:
- `toggleTheme()`
- `login()`, `logout()`, `register()`
- `getProjects()`, `createProject()`, `updateProject()`, `deleteProject()`
- `starProject()`, `downloadProject()`, `publishProject()`
- `getExperiments()`, `createExperiment()`
- `getNotifications()`, `markNotificationRead()`
- `startTraining()`, `pauseTraining()`, `stopTraining()`

---

### 📂 `/src/services/`

#### `authService.js`
**Mục đích**: Xử lý authentication

**Functions**:
- `login(usernameOrEmail, password)`
- `register(userData)`
- `logout()`
- `getCurrentUser()`
- `isAuthenticated()`
- `updateProfile(updates)`

**Đặc điểm**:
- LocalStorage persistence
- Password hashing (mock)
- Session management

---

#### `api.js`
**Mục đích**: Axios instance và API calls

**Endpoints** (mock):
- `/auth/login`
- `/auth/register`
- `/projects`
- `/experiments`
- `/train`

---

### 📂 `/src/data/`

#### `db.js`
**Mục đích**: Mock database với localStorage

**Collections**:
- Users
- Projects
- Experiments
- Notifications

**Constants**:
- `ROLES`: { ADMIN, USER }
- `PROJECT_STATUS`: { DRAFT, TRAINING, COMPLETED, FAILED }
- `MODELS`: Array of GNN architectures
- `TASKS`: Array of supported tasks

**Functions**:
- CRUD cho tất cả collections
- `getPublicProjects()`
- `getProjectsByUser(userId)`
- `starProject()`, `downloadProject()`

---

#### `mockData.js`
**Mục đích**: Generate mock data cho visualization

**Functions**:
- `generateMockLogs(epoch, totalEpochs)`
- `generateMockMetrics(epoch)`
- `generateMockEmbeddings(numNodes)`
- `generateMockGraph(numNodes, numEdges)`

---

### 📂 `/src/hooks/`

#### `useThemeStyles.js`
**Mục đích**: Custom hook cung cấp theme-aware styles

**Returns**:
- `isDark`: boolean
- `c`: object chứa class names cho:
  - `title`, `subtitle`, `text`, `muted`
  - `card`, `cardHover`, `bgSolid`, `bgHover`
  - `border`, `borderLight`, `divider`
  - `primaryBg`, `primaryText`, `primaryLight`, `primaryGradient`
  - `input`

**Đặc điểm**:
- Tự động switch giữa light/dark classes
- Consistent color scheme
- Reusable across components

---

### 📂 `/src/utils/`

#### `helpers.js`
**Mục đích**: Utility functions

**Functions**:
- `formatDate(date)`
- `formatNumber(num)`
- `calculateAccuracy(predictions, labels)`
- `exportToCSV(data, filename)`
- `parseCSV(file)`

---

### 📂 Root Files

#### `App.jsx`
**Mục đích**: Root component, định nghĩa routes

**Routes**:
- `/` → Index (public)
- `/login` → Login (public)
- `/register` → Register (public)
- `/dashboard` → Dashboard (protected)
- `/projects` → Projects (protected)
- `/projects/new` → NewProject (protected)
- `/studio` → Studio (protected)
- `/community` → Community (protected)
- `/history` → History (protected)
- `/history/:id` → History detail (protected)
- `/profile` → Profile (protected)
- `/notifications` → Notifications (protected)
- `/notifications/:id` → NotificationDetail (protected)

---

#### `main.jsx`
**Mục đích**: Entry point

**Nội dung**:
- Render App vào DOM
- StrictMode wrapper

---

#### `index.css`
**Mục đích**: Global styles và TailwindCSS directives

**Nội dung**:
- Tailwind base, components, utilities
- Custom CSS variables cho theme
- Global animations
- Scrollbar styling
- Font imports

---

#### `App.css`
**Mục đích**: Styles cho App component

---

## 🎨 Design System

### Color Palette

#### Light Mode
- **Primary**: Red (#dc2626, #ef4444)
- **Background**: White, Slate-50
- **Text**: Slate-900, Slate-600
- **Borders**: Slate-200

#### Dark Mode
- **Primary**: Violet (#8b5cf6, #a78bfa)
- **Background**: #0A0A0F, #1A1A24
- **Text**: White, Zinc-300
- **Borders**: Violet-500/30

### Typography
- **Headings**: Bold, tracking-tight
- **Body**: Regular, leading-relaxed
- **Code**: Mono font

### Components
- **Cards**: Rounded-2xl, border, shadow
- **Buttons**: Rounded-xl, shadow-lg
- **Inputs**: Rounded-xl, border, focus ring
- **Badges**: Rounded-full/lg, border

---

## 🔄 Data Flow

```
User Action
    ↓
Component Event Handler
    ↓
Zustand Store Action
    ↓
Service/API Call (mock)
    ↓
Update Store State
    ↓
Component Re-render
```

---

## 🚀 Scripts

```bash
# Development
npm run dev          # Start dev server (port 5173)

# Build
npm run build        # Build for production

# Preview
npm run preview      # Preview production build

# Lint
npm run lint         # Run ESLint
```

---

## 🔐 Authentication Flow

1. User nhập credentials
2. `authService.login()` validate
3. Lưu user vào localStorage
4. Update Zustand store
5. Redirect đến `/dashboard`
6. Protected routes check `isAuthenticated`

---

## 📊 Training Simulation Flow

1. User upload CSV files
2. Configure hyperparameters
3. Click "Start Training"
4. `startTraining()` action
5. Interval updates:
   - Increment epoch
   - Generate mock metrics
   - Update visualizations
   - Add logs
6. User can pause/resume/stop
7. On complete: Save to experiments

---

## 🎯 Key Features

### ✅ Đã Implement
- [x] Authentication (mock)
- [x] Dark/Light theme
- [x] Responsive design
- [x] Project CRUD
- [x] Training simulation
- [x] Real-time visualizations
- [x] Community sharing
- [x] Notifications
- [x] Profile management
- [x] CSV upload
- [x] Markdown support

### 🚧 Có Thể Mở Rộng
- [ ] Backend integration (API thật)
- [ ] Real GNN training (Python backend)
- [ ] WebSocket cho real-time updates
- [ ] Advanced analytics
- [ ] Export reports (PDF)
- [ ] Collaboration features
- [ ] Comments/Reviews
- [ ] Search optimization

---

## 📝 Notes

- Dự án sử dụng **mock data** và **localStorage** thay vì database thật
- Training là **simulation**, không có GNN thật đang chạy
- Visualizations sử dụng **mock data** được generate ngẫu nhiên
- Thiết kế hướng đến **educational purposes** và **research visualization**

---

## 👥 Team

- **Nguyễn Thanh Huyền** - Lead Developer
- **Hà Thị Kim Oanh** - Co-Developer

---

## 📚 Tài Liệu Tham Khảo

- [React Documentation](https://react.dev)
- [Vite Documentation](https://vitejs.dev)
- [TailwindCSS Documentation](https://tailwindcss.com)
- [Zustand Documentation](https://zustand-demo.pmnd.rs)
- [Plotly.js Documentation](https://plotly.com/javascript)
