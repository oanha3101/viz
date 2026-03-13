# PBL5: GNN.VIZ - Project Memory & Tasks

## Project Overview
**GNN.VIZ** is an interactive platform for training, visualizing, and analyzing Graph Neural Networks (GNNs), built as part of the PBL5 project.

- **Objective**: Provide a researcher-friendly UI to watch GNNs learn in real-time.
- **Tech Stack**: React + Vite, Tailwind CSS, Lucide Icons, Zustand (State Management).
- **Core Features**: Training Studio, Community Model Sharing, Experiment History, Real-time Graph Interaction.

---

## Design System
### 🌙 Dark Mode (Neon Scientific)
- **Primary Color**: Violet / Indigo (`#8B5CF6`)
- **Aesthetic**: Futuristic, Neon Glow, Glassmorphism, Deep Dark Backgrounds (`#05050A`).
- **Icons**: Lucide (Violet glow).

### ☀️ Light Mode (Premium Research)
- **Primary Color**: Red (`#DC2626`)
- **Aesthetic**: Clean, Professional, High Contrast, Glassmorphism (`bg-white/70`, `backdrop-blur`).
- **Typography**: Bold, clean sans-serif (Inter/Outfit).

---

## 🏗️ Project Structure
```text
src/
├── components/
│   ├── layout/       # Sidebar, AppLayout, AuthLayout
│   ├── ui/           # Reusable components (Buttons, Cards, AnimatedNodes)
│   ├── dashboard/    # Components specific to Dashboard
│   └── views/        # Complex view components (ExperimentDetailView)
├── hooks/            # Custom hooks (useThemeStyles.js)
├── pages/            # Page-level components (Index, Studio, Dashboard, etc.)
├── services/         # API service definitions (api.js)
├── store/            # Global state (useStore.js)
├── utils/            # Helper functions (helpers.js)
└── App.jsx           # Routing and Main Layout
```

---

## ✅ Milestones Accomplished

### 1. Project Cleanup & Architecture
- [x] Moved `PBL5.code-workspace` to root.
- [x] Removed junk files (`Untitled-1`, unused `User.jsx`).
- [x] Deleted empty/redundant directories.
- [x] Initialized `services/` and `utils/` with basic helpers.

### 2. Sidebar & Navigation Refinement
- [x] Redesigned Sidebar with a cleaner layout.
- [x] Moved Logout to a direct action button.
- [x] Implemented "New Experiment" in the Sidebar.
- [x] Added dynamic active states for navigation items.

### 3. Notification System
- [x] Added Notification Bell to Sidebar with unread count badge.
- [x] Implemented right-side "Fly-out" notification quick-view.
- [x] Created full-page Notifications list (`/notifications`).
- [x] Created rich Notification Detail page (`/notifications/:id`) with context-aware actions.

### 4. Index & Theme Refinement
- [x] Reskinned Landing Page (Index) for both Dark/Light modes.
- [x] Implemented `AnimatedNodesBackground` and `AnimatedNodesDark`.
- [x] Refactored theme logic into `useThemeStyles` hook for global consistency.
- [x] Applied Glassmorphism and Backdrop-blur across the project.

### 5. Experiment Detail View
- [x] Added Overview/Review sections with methodology and dataset info.
- [x] Implemented expandable data preview section (Nodes/Edges sample).

---

## 🏃 Ongoing & Upcoming Tasks

### 📦 Refactoring (Priority)
- [/] **Refactor Large Pages**: Break down `Studio.jsx` (60KB) and `Index.jsx` (40KB) into smaller sub-components.
- [ ] **Standardize UI Components**: Migrate ad-hoc styles in large pages to modular components in `src/components/ui`.

### 🧪 Features & Logic
- [ ] Connect `services/api.js` to actual backend endpoints.
- [ ] Implement actual GNN training state updates via WebSocket or Polling.
- [ ] Enhance Community page with model filtering and search.
- [ ] Improve Mobile Responsiveness (Sidebar & Grid layouts).
