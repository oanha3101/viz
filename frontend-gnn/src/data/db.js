/**
 * In-Memory Database for GNN VIZ Platform
 * 
 * This file simulates a backend database for testing purposes.
 * All data is stored in memory and synced to localStorage for persistence.
 * 
 * Features:
 * - CRUD operations for all entities
 * - Role-based access control (admin, user)
 * - User authentication with password verification
 * - Relationships between entities (userId, projectId, etc.)
 */

// ============================================================================
// CONSTANTS & ENUMS
// ============================================================================

export const ROLES = {
  ADMIN: 'admin',
  USER: 'user'
};

export const PROJECT_STATUS = {
  DRAFT: 'Bản nháp',
  TRAINING: 'Đang huấn luyện',
  COMPLETED: 'Hoàn thành',
  FAILED: 'Thất bại',
  PAUSED: 'Tạm dừng'
};

export const NOTIFICATION_TYPES = {
  SUCCESS: 'success',
  INFO: 'info',
  WARNING: 'warning',
  ERROR: 'error'
};

// ============================================================================
// LOOKUP TABLES (Static Reference Data)
// ============================================================================

export const TASKS = [
  { id: 'node_classification', name: 'Node Classification', description: 'Dự đoán nhãn của nút dựa trên đặc trưng và cấu trúc đồ thị' },
  { id: 'link_prediction', name: 'Link Prediction', description: 'Dự đoán các cạnh còn thiếu hoặc trong tương lai của đồ thị' },
  { id: 'graph_classification', name: 'Graph Classification', description: 'Phân loại toàn bộ đồ thị vào các danh mục' },
  { id: 'node_regression', name: 'Node Regression', description: 'Dự đoán giá trị liên tục cho mỗi nút' },
  { id: 'link_regression', name: 'Link Regression', description: 'Dự đoán trọng số hoặc độ mạnh của cạnh' },
  { id: 'community_detection', name: 'Community Detection', description: 'Khám phá các cụm hoặc cộng đồng trong đồ thị' }
];

export const MODELS = [
  { id: 'GCN', name: 'GCN', fullName: 'Graph Convolutional Network', description: 'Basic graph convolutional network' },
  { id: 'GAT', name: 'GAT', fullName: 'Graph Attention Network', description: 'Graph network with attention mechanism' },
  { id: 'GraphSAGE', name: 'GraphSAGE', fullName: 'Graph Sample and Aggregate', description: 'Scalable node representation learning' }
];

export const CITIES = [
  'Hà Nội', 'TP. Hồ Chí Minh', 'Đà Nẵng', 'Hải Phòng', 'Cần Thơ',
  'Huế', 'Nha Trang', 'Vũng Tàu', 'Đà Lạt', 'Quy Nhơn',
  'Biên Hòa', 'Thủ Đức', 'Buôn Ma Thuột', 'Vinh', 'Thanh Hóa'
];

// ============================================================================
// INITIAL SEED DATA
// ============================================================================

const INITIAL_USERS = [
  {
    id: 'user-001',
    username: 'admin',
    email: 'admin@gnnviz.vn',
    password: 'admin123', // In real app, this would be hashed
    role: ROLES.ADMIN,
    displayName: 'Quản trị viên',
    firstName: 'Admin',
    lastName: 'System',
    gender: 'male',
    dateOfBirth: '1990-01-15',
    city: 'Hà Nội',
    institution: 'GNN VIZ Platform',
    bio: 'Quản trị viên hệ thống GNN VIZ. Chịu trách nhiệm quản lý và hỗ trợ người dùng.',
    avatarUrl: null,
    createdAt: '2024-01-01T00:00:00.000Z',
    lastLoginAt: '2026-01-22T10:30:00.000Z',
    isActive: true,
    stats: { projects: 5, experiments: 23, stars: 150 }
  },
  {
    id: 'user-002',
    username: 'huyen.nguyen',
    email: 'huyen.nguyen@dut.udn.vn',
    password: 'huyen123',
    role: ROLES.USER,
    displayName: 'Nguyễn Thanh Huyền',
    firstName: 'Huyền',
    lastName: 'Nguyễn Thanh',
    gender: 'female',
    dateOfBirth: '1998-05-20',
    city: 'Đà Nẵng',
    institution: 'Đại học Bách khoa Đà Nẵng',
    bio: 'Nghiên cứu sinh về Graph Neural Networks | Đam mê AI và Deep Learning | DUT',
    avatarUrl: null,
    createdAt: '2024-06-15T08:00:00.000Z',
    lastLoginAt: '2026-01-22T14:00:00.000Z',
    isActive: true,
    stats: { projects: 8, experiments: 45, stars: 128 }
  },
  {
    id: 'user-003',
    username: 'minh.tran',
    email: 'minh.tran@hust.edu.vn',
    password: 'minh123',
    role: ROLES.USER,
    displayName: 'Trần Văn Minh',
    firstName: 'Minh',
    lastName: 'Trần Văn',
    gender: 'male',
    dateOfBirth: '1995-11-08',
    city: 'Hà Nội',
    institution: 'Đại học Bách khoa Hà Nội',
    bio: 'PhD Student @ HUST | Research on Social Network Analysis with GNNs',
    avatarUrl: null,
    createdAt: '2024-03-10T09:30:00.000Z',
    lastLoginAt: '2026-01-21T16:45:00.000Z',
    isActive: true,
    stats: { projects: 12, experiments: 67, stars: 245 }
  },
  {
    id: 'user-004',
    username: 'linh.pham',
    email: 'linh.pham@uit.edu.vn',
    password: 'linh123',
    role: ROLES.USER,
    displayName: 'Phạm Thị Linh',
    firstName: 'Linh',
    lastName: 'Phạm Thị',
    gender: 'female',
    dateOfBirth: '2000-02-14',
    city: 'TP. Hồ Chí Minh',
    institution: 'Đại học Công nghệ Thông tin - ĐHQG HCM',
    bio: 'Sinh viên năm cuối UIT | Nghiên cứu ứng dụng GNN trong y sinh học',
    avatarUrl: null,
    createdAt: '2024-09-01T07:00:00.000Z',
    lastLoginAt: '2026-01-20T11:20:00.000Z',
    isActive: true,
    stats: { projects: 3, experiments: 18, stars: 42 }
  },
  {
    id: 'user-005',
    username: 'duc.le',
    email: 'duc.le@vnu.edu.vn',
    password: 'duc123',
    role: ROLES.USER,
    displayName: 'Lê Quốc Đức',
    firstName: 'Đức',
    lastName: 'Lê Quốc',
    gender: 'male',
    dateOfBirth: '1992-07-30',
    city: 'Hà Nội',
    institution: 'Đại học Quốc gia Hà Nội',
    bio: 'Giảng viên VNU | Chuyên gia về Knowledge Graphs và GNN',
    avatarUrl: null,
    createdAt: '2024-02-20T10:00:00.000Z',
    lastLoginAt: '2026-01-22T09:15:00.000Z',
    isActive: true,
    stats: { projects: 15, experiments: 89, stars: 312 }
  }
];

const INITIAL_PROJECTS = [
  {
    id: 'proj-001',
    userId: 'user-002',
    name: 'Mạng trích dẫn Cora',
    description: 'Phân loại nút trên Cora citation dataset với GCN. Sử dụng kiến trúc 2 lớp với dropout và ReLU activation để đạt độ chính xác cao.',
    taskId: 'node_classification',
    modelId: 'GCN',
    status: PROJECT_STATUS.COMPLETED,
    isPublic: true,
    nodes: 2708,
    edges: 5429,
    features: 1433,
    classes: 7,
    accuracy: 84.7,
    loss: 0.234,
    f1Score: 0.823,
    trainingTime: '2m 34s',
    epochs: 200,
    learningRate: 0.01,
    hiddenDim: 64,
    createdAt: '2024-12-15T08:00:00.000Z',
    updatedAt: '2025-01-10T14:30:00.000Z',
    completedAt: '2025-01-10T14:30:00.000Z',
    tags: ['Citation', 'GCN', 'Benchmark'],
    stars: 45,
    downloads: 12
  },
  {
    id: 'proj-002',
    userId: 'user-002',
    name: 'Phân tích mạng xã hội',
    description: 'Dự đoán liên kết giữa các người dùng trong mạng xã hội sử dụng Graph Attention Network. Áp dụng multi-head attention để học các mẫu phức tạp.',
    taskId: 'link_prediction',
    modelId: 'GAT',
    status: PROJECT_STATUS.TRAINING,
    isPublic: false,
    nodes: 4039,
    edges: 88234,
    features: 128,
    classes: 2,
    accuracy: 72.3,
    loss: 0.412,
    f1Score: 0.698,
    trainingTime: null,
    epochs: 150,
    learningRate: 0.005,
    hiddenDim: 128,
    createdAt: '2025-01-05T10:00:00.000Z',
    updatedAt: '2026-01-22T16:00:00.000Z',
    completedAt: null,
    tags: ['Social', 'GAT', 'Link Prediction'],
    stars: 0,
    downloads: 0
  },
  {
    id: 'proj-003',
    userId: 'user-002',
    name: 'Dự đoán thuộc tính phân tử',
    description: 'Phân loại đồ thị phân tử để dự đoán độc tính. Sử dụng GraphSAGE với mean aggregation để học biểu diễn hiệu quả.',
    taskId: 'graph_classification',
    modelId: 'GraphSAGE',
    status: PROJECT_STATUS.COMPLETED,
    isPublic: true,
    nodes: 1500,
    edges: 3200,
    features: 9,
    classes: 2,
    accuracy: 91.2,
    loss: 0.178,
    f1Score: 0.901,
    trainingTime: '5m 48s',
    epochs: 300,
    learningRate: 0.001,
    hiddenDim: 256,
    createdAt: '2024-11-20T09:00:00.000Z',
    updatedAt: '2024-12-25T12:00:00.000Z',
    completedAt: '2024-12-25T12:00:00.000Z',
    tags: ['Molecule', 'Drug Discovery', 'Toxicity'],
    stars: 83,
    downloads: 28
  },
  {
    id: 'proj-002-b',
    userId: 'user-002',
    name: 'Traffic Flow Forecasting',
    description: 'Dự đoán lưu lượng giao thông sử dụng GCN trên đồ thị mạng lưới đường bộ. Thử nghiệm với các khoảng thời gian khác nhau.',
    taskId: 'node_regression',
    modelId: 'GCN',
    status: PROJECT_STATUS.FAILED,
    isPublic: false,
    nodes: 8000,
    edges: 25000,
    features: 48,
    classes: 1,
    accuracy: 45.6,
    loss: 1.25,
    f1Score: null,
    trainingTime: '12m 10s',
    epochs: 100,
    learningRate: 0.01,
    hiddenDim: 128,
    createdAt: '2025-01-08T09:00:00.000Z',
    updatedAt: '2025-01-08T09:30:00.000Z',
    completedAt: '2025-01-08T09:30:00.000Z',
    tags: ['Traffic', 'Regression', 'GCN'],
    stars: 0,
    downloads: 0
  },
  {
    id: 'proj-002-c',
    userId: 'user-002',
    name: 'Healthcare Patient Network',
    description: 'Phân tích mạng lưới bệnh nhân để phát hiện các yếu tố rủi ro bệnh lý. Bảo mật thông tin bệnh nhân.',
    taskId: 'community_detection',
    modelId: 'GraphSAGE',
    status: PROJECT_STATUS.COMPLETED,
    isPublic: false,
    nodes: 5400,
    edges: 12000,
    features: 256,
    classes: 5,
    accuracy: 88.2,
    loss: 0.19,
    f1Score: 0.86,
    trainingTime: '8m 45s',
    epochs: 150,
    learningRate: 0.001,
    hiddenDim: 64,
    createdAt: '2024-12-20T14:00:00.000Z',
    updatedAt: '2025-01-02T11:00:00.000Z',
    completedAt: '2025-01-02T11:00:00.000Z',
    tags: ['Healthcare', 'Community', 'Privacy'],
    stars: 0,
    downloads: 0
  },
  {
    id: 'proj-005-b',
    userId: 'user-002',
    name: 'Reddit Thread Analysis',
    description: 'Phân loại các luồng thảo luận trên Reddit để hiểu xu hướng cộng đồng. Dự án mã nguồn mở.',
    taskId: 'node_classification',
    modelId: 'GAT',
    status: PROJECT_STATUS.COMPLETED,
    isPublic: true,
    nodes: 35000,
    edges: 150000,
    features: 300,
    classes: 15,
    accuracy: 79.4,
    loss: 0.35,
    f1Score: 0.77,
    trainingTime: '25m 12s',
    epochs: 300,
    learningRate: 0.0005,
    hiddenDim: 256,
    createdAt: '2024-10-10T11:00:00.000Z',
    updatedAt: '2024-11-20T15:30:00.000Z',
    completedAt: '2024-11-20T15:30:00.000Z',
    tags: ['NLP', 'Social Media', 'Open Source'],
    stars: 112,
    downloads: 34
  },
  {
    id: 'proj-004',
    userId: 'user-003',
    name: 'Phát hiện gian lận tài chính',
    description: 'Áp dụng GNN để phát hiện các giao dịch gian lận trong mạng lưới tài chính. Xử lý dữ liệu không cân bằng với SMOTE.',
    taskId: 'node_classification',
    modelId: 'GAT',
    status: PROJECT_STATUS.COMPLETED,
    isPublic: true,
    nodes: 10000,
    edges: 45000,
    features: 25,
    classes: 2,
    accuracy: 94.5,
    loss: 0.156,
    f1Score: 0.912,
    trainingTime: '8m 12s',
    epochs: 250,
    learningRate: 0.001,
    hiddenDim: 128,
    createdAt: '2024-10-01T08:00:00.000Z',
    updatedAt: '2024-11-15T10:30:00.000Z',
    completedAt: '2024-11-15T10:30:00.000Z',
    tags: ['Finance', 'Fraud Detection', 'Imbalanced'],
    stars: 156,
    downloads: 45
  },
  {
    id: 'proj-005',
    userId: 'user-003',
    name: 'Hệ thống gợi ý sản phẩm',
    description: 'Xây dựng hệ thống gợi ý dựa trên đồ thị người dùng-sản phẩm. Sử dụng bipartite graph learning.',
    taskId: 'link_prediction',
    modelId: 'GraphSAGE',
    status: PROJECT_STATUS.COMPLETED,
    isPublic: true,
    nodes: 25000,
    edges: 180000,
    features: 64,
    classes: 1,
    accuracy: 88.9,
    loss: 0.234,
    f1Score: 0.867,
    trainingTime: '15m 30s',
    epochs: 100,
    learningRate: 0.0005,
    hiddenDim: 256,
    createdAt: '2024-08-15T07:00:00.000Z',
    updatedAt: '2024-09-30T16:00:00.000Z',
    completedAt: '2024-09-30T16:00:00.000Z',
    tags: ['Recommendation', 'E-commerce', 'Bipartite'],
    stars: 234,
    downloads: 67
  },
  {
    id: 'proj-006',
    userId: 'user-004',
    name: 'Dự đoán tương tác protein',
    description: 'Dự đoán tương tác protein-protein (PPI) sử dụng GNN. Ứng dụng trong nghiên cứu thuốc mới.',
    taskId: 'link_prediction',
    modelId: 'GIN',
    status: PROJECT_STATUS.DRAFT,
    isPublic: false,
    nodes: 3500,
    edges: 8200,
    features: 50,
    classes: 2,
    accuracy: null,
    loss: null,
    f1Score: null,
    trainingTime: null,
    epochs: 200,
    learningRate: 0.01,
    hiddenDim: 128,
    createdAt: '2026-01-15T09:00:00.000Z',
    updatedAt: '2026-01-20T11:00:00.000Z',
    completedAt: null,
    tags: ['Biology', 'PPI', 'Drug Discovery'],
    stars: 0,
    downloads: 0
  },
  {
    id: 'proj-007',
    userId: 'user-005',
    name: 'Knowledge Graph Completion',
    description: 'Hoàn thiện đồ thị tri thức bằng cách dự đoán các quan hệ còn thiếu. Sử dụng embedding learning.',
    taskId: 'link_prediction',
    modelId: 'GCN',
    status: PROJECT_STATUS.COMPLETED,
    isPublic: true,
    nodes: 50000,
    edges: 200000,
    features: 100,
    classes: 50,
    accuracy: 76.8,
    loss: 0.345,
    f1Score: 0.734,
    trainingTime: '45m 20s',
    epochs: 500,
    learningRate: 0.0001,
    hiddenDim: 512,
    createdAt: '2024-05-01T08:00:00.000Z',
    updatedAt: '2024-07-15T14:00:00.000Z',
    completedAt: '2024-07-15T14:00:00.000Z',
    tags: ['Knowledge Graph', 'NLP', 'Embedding'],
    stars: 312,
    downloads: 89
  },
  {
    id: 'proj-008',
    userId: 'user-005',
    name: 'Phát hiện cộng đồng mạng xã hội',
    description: 'Tự động phát hiện các nhóm cộng đồng trong mạng xã hội lớn. So sánh với các thuật toán truyền thống.',
    taskId: 'community_detection',
    modelId: 'GCN',
    status: PROJECT_STATUS.COMPLETED,
    isPublic: true,
    nodes: 15000,
    edges: 75000,
    features: 32,
    classes: 10,
    accuracy: 82.3,
    loss: 0.289,
    f1Score: 0.801,
    trainingTime: '12m 45s',
    epochs: 150,
    learningRate: 0.005,
    hiddenDim: 128,
    createdAt: '2024-06-10T10:00:00.000Z',
    updatedAt: '2024-08-20T09:30:00.000Z',
    completedAt: '2024-08-20T09:30:00.000Z',
    tags: ['Community', 'Social Network', 'Clustering'],
    stars: 189,
    downloads: 56
  },
];

const INITIAL_EXPERIMENTS = [
  {
    id: 'exp-001',
    projectId: 'proj-001',
    userId: 'user-002',
    name: 'GCN Baseline - 2 layers',
    description: 'Thử nghiệm cơ bản với 2 lớp GCN',
    modelId: 'GCN',
    taskId: 'node_classification',
    hyperparameters: { layers: 2, hiddenDim: 64, dropout: 0.5, lr: 0.01 },
    accuracy: 84.7,
    loss: 0.234,
    f1Score: 0.823,
    precision: 0.856,
    recall: 0.791,
    epochs: 200,
    trainingTime: '2m 34s',
    status: 'completed',
    createdAt: '2025-01-10T14:00:00.000Z',
    completedAt: '2025-01-10T14:30:00.000Z'
  },
  {
    id: 'exp-002',
    projectId: 'proj-001',
    userId: 'user-002',
    name: 'GCN 3 layers + BatchNorm',
    description: 'Thêm lớp thứ 3 và Batch Normalization',
    modelId: 'GCN',
    taskId: 'node_classification',
    hyperparameters: { layers: 3, hiddenDim: 64, dropout: 0.5, lr: 0.01, batchNorm: true },
    accuracy: 85.2,
    loss: 0.221,
    f1Score: 0.832,
    precision: 0.861,
    recall: 0.804,
    epochs: 200,
    trainingTime: '3m 12s',
    status: 'completed',
    createdAt: '2025-01-11T09:00:00.000Z',
    completedAt: '2025-01-11T09:35:00.000Z'
  },
  {
    id: 'exp-003',
    projectId: 'proj-002',
    userId: 'user-002',
    name: 'GAT 4-head attention',
    description: 'Graph Attention với 4 attention heads',
    modelId: 'GAT',
    taskId: 'link_prediction',
    hyperparameters: { heads: 4, hiddenDim: 128, dropout: 0.6, lr: 0.005 },
    accuracy: 72.3,
    loss: 0.412,
    f1Score: 0.698,
    precision: 0.723,
    recall: 0.674,
    epochs: 150,
    trainingTime: '3m 45s',
    status: 'running',
    createdAt: '2026-01-22T15:00:00.000Z',
    completedAt: null
  },
  {
    id: 'exp-004',
    projectId: 'proj-004',
    userId: 'user-003',
    name: 'Fraud Detection Final',
    description: 'Mô hình cuối cùng với SMOTE oversampling',
    modelId: 'GAT',
    taskId: 'node_classification',
    hyperparameters: { heads: 8, hiddenDim: 128, dropout: 0.3, lr: 0.001, smote: true },
    accuracy: 94.5,
    loss: 0.156,
    f1Score: 0.912,
    precision: 0.934,
    recall: 0.891,
    epochs: 250,
    trainingTime: '8m 12s',
    status: 'completed',
    createdAt: '2024-11-15T08:00:00.000Z',
    completedAt: '2024-11-15T10:30:00.000Z'
  }
];

const INITIAL_NOTIFICATIONS = [
  {
    id: 'notif-001',
    userId: 'user-002',
    type: NOTIFICATION_TYPES.SUCCESS,
    title: 'Huấn luyện hoàn tất',
    message: 'Thử nghiệm "GCN 3 layers + BatchNorm" đã hoàn thành với độ chính xác 85.2%.',
    fullContent: 'Mô hình của bạn đã được huấn luyện thành công sau 200 epochs. Bạn có thể xem chi tiết kết quả trong phần Lịch sử và tải về trọng số mô hình.',
    relatedProjectId: 'proj-001',
    relatedExperimentId: 'exp-002',
    isRead: false,
    createdAt: '2025-01-11T09:35:00.000Z'
  },
  {
    id: 'notif-002',
    userId: 'user-002',
    type: NOTIFICATION_TYPES.INFO,
    title: 'Dự án được chia sẻ',
    message: 'Trần Văn Minh đã star dự án "Mạng trích dẫn Cora" của bạn.',
    fullContent: 'Dự án của bạn đang nhận được sự quan tâm từ cộng đồng. Tiếp tục chia sẻ các nghiên cứu của bạn!',
    relatedProjectId: 'proj-001',
    relatedExperimentId: null,
    isRead: false,
    createdAt: '2025-01-12T10:00:00.000Z'
  },
  {
    id: 'notif-003',
    userId: 'user-003',
    type: NOTIFICATION_TYPES.SUCCESS,
    title: 'Đạt mốc 200 stars',
    message: 'Dự án "Hệ thống gợi ý sản phẩm" đã đạt 234 stars!',
    fullContent: 'Xin chúc mừng! Dự án của bạn đang rất được cộng đồng yêu thích.',
    relatedProjectId: 'proj-005',
    relatedExperimentId: null,
    isRead: true,
    createdAt: '2024-10-15T08:00:00.000Z'
  },
  {
    id: 'notif-004',
    userId: 'user-002',
    type: NOTIFICATION_TYPES.WARNING,
    title: 'Huấn luyện đang chậm',
    message: 'Thử nghiệm "GAT 4-head attention" đang chạy chậm hơn dự kiến.',
    fullContent: 'Epoch hiện tại: 120/150. Thời gian ước tính còn lại: 15 phút. Xem xét giảm model size nếu cần tăng tốc.',
    relatedProjectId: 'proj-002',
    relatedExperimentId: 'exp-003',
    isRead: false,
    createdAt: '2026-01-22T16:00:00.000Z'
  }
];

// ============================================================================
// DATABASE STATE (In-Memory Storage)
// ============================================================================

const STORAGE_KEY = 'gnn_viz_db';

let db = {
  users: [...INITIAL_USERS],
  projects: [...INITIAL_PROJECTS],
  experiments: [...INITIAL_EXPERIMENTS],
  notifications: [...INITIAL_NOTIFICATIONS]
};

// Load from localStorage on init
const loadFromStorage = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      db = { ...db, ...parsed };
    }
  } catch (error) {
    console.warn('Failed to load DB from localStorage:', error);
  }
};

// Save to localStorage
const saveToStorage = () => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch (error) {
    console.warn('Failed to save DB to localStorage:', error);
  }
};

// Initialize
loadFromStorage();

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

const generateId = (prefix) => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).substr(2, 9)}`;

const now = () => new Date().toISOString();

// ============================================================================
// USER CRUD
// ============================================================================

export const getUsers = () => db.users;

export const getUserById = (id) => db.users.find(u => u.id === id);

export const getUserByUsername = (username) => db.users.find(u => u.username === username);

export const getUserByEmail = (email) => db.users.find(u => u.email === email);

export const createUser = (userData) => {
  const newUser = {
    id: generateId('user'),
    ...userData,
    role: ROLES.USER, // New users are always regular users
    createdAt: now(),
    lastLoginAt: null,
    isActive: true,
    stats: { projects: 0, experiments: 0, stars: 0 }
  };
  db.users.push(newUser);
  saveToStorage();
  return newUser;
};

export const updateUser = (id, updates) => {
  const index = db.users.findIndex(u => u.id === id);
  if (index === -1) return null;

  db.users[index] = { ...db.users[index], ...updates };
  saveToStorage();
  return db.users[index];
};

export const verifyCredentials = (username, password) => {
  const user = db.users.find(u =>
    (u.username === username || u.email === username) && u.password === password
  );
  if (user) {
    updateUser(user.id, { lastLoginAt: now() });
  }
  return user || null;
};

// ============================================================================
// PROJECT CRUD
// ============================================================================

export const getProjects = (filters = {}) => {
  let results = [...db.projects];

  if (filters.userId) {
    results = results.filter(p => p.userId === filters.userId);
  }
  if (filters.isPublic !== undefined) {
    results = results.filter(p => p.isPublic === filters.isPublic);
  }
  if (filters.status) {
    results = results.filter(p => p.status === filters.status);
  }
  if (filters.taskId) {
    results = results.filter(p => p.taskId === filters.taskId);
  }
  if (filters.modelId) {
    results = results.filter(p => p.modelId === filters.modelId);
  }

  return results;
};

export const getProjectById = (id) => db.projects.find(p => p.id === id);

export const getProjectsByUser = (userId) => db.projects.filter(p => p.userId === userId);

export const getPublicProjects = () => db.projects.filter(p => p.isPublic);

export const createProject = (projectData) => {
  const newProject = {
    id: generateId('proj'),
    status: PROJECT_STATUS.DRAFT,
    isPublic: false,
    accuracy: null,
    loss: null,
    f1Score: null,
    trainingTime: null,
    createdAt: now(),
    updatedAt: now(),
    completedAt: null,
    stars: 0,
    downloads: 0,
    ...projectData
  };
  db.projects.push(newProject);

  // Update user stats
  const user = getUserById(newProject.userId);
  if (user) {
    updateUser(user.id, { stats: { ...user.stats, projects: user.stats.projects + 1 } });
  }

  saveToStorage();
  return newProject;
};

export const updateProject = (id, updates) => {
  const index = db.projects.findIndex(p => p.id === id);
  if (index === -1) return null;

  db.projects[index] = { ...db.projects[index], ...updates, updatedAt: now() };
  saveToStorage();
  return db.projects[index];
};

export const deleteProject = (id) => {
  const index = db.projects.findIndex(p => p.id === id);
  if (index === -1) return false;

  // Also delete related experiments and notifications
  db.experiments = db.experiments.filter(e => e.projectId !== id);
  db.notifications = db.notifications.filter(n => n.relatedProjectId !== id);

  db.projects.splice(index, 1);
  saveToStorage();
  return true;
};

export const starProject = (projectId, userId) => {
  const project = getProjectById(projectId);
  if (!project) return null;

  updateProject(projectId, { stars: project.stars + 1 });
  return project;
};

export const downloadProject = (projectId) => {
  const project = getProjectById(projectId);
  if (!project) return null;

  updateProject(projectId, { downloads: (project.downloads || 0) + 1 });
  return project;
};

// ============================================================================
// EXPERIMENT CRUD
// ============================================================================

export const getExperiments = (filters = {}) => {
  let results = [...db.experiments];

  if (filters.projectId) {
    results = results.filter(e => e.projectId === filters.projectId);
  }
  if (filters.userId) {
    results = results.filter(e => e.userId === filters.userId);
  }
  if (filters.status) {
    results = results.filter(e => e.status === filters.status);
  }

  return results;
};

export const getExperimentById = (id) => db.experiments.find(e => e.id === id);

export const getExperimentsByProject = (projectId) => db.experiments.filter(e => e.projectId === projectId);

export const getExperimentsByUser = (userId) => db.experiments.filter(e => e.userId === userId);

export const createExperiment = (experimentData) => {
  const newExperiment = {
    id: generateId('exp'),
    status: 'pending',
    accuracy: null,
    loss: null,
    f1Score: null,
    precision: null,
    recall: null,
    trainingTime: null,
    createdAt: now(),
    completedAt: null,
    ...experimentData
  };
  db.experiments.push(newExperiment);

  // Update user stats
  const user = getUserById(newExperiment.userId);
  if (user) {
    updateUser(user.id, { stats: { ...user.stats, experiments: user.stats.experiments + 1 } });
  }

  saveToStorage();
  return newExperiment;
};

export const updateExperiment = (id, updates) => {
  const index = db.experiments.findIndex(e => e.id === id);
  if (index === -1) return null;

  db.experiments[index] = { ...db.experiments[index], ...updates };

  if (updates.status === 'completed') {
    db.experiments[index].completedAt = now();
  }

  saveToStorage();
  return db.experiments[index];
};

// ============================================================================
// NOTIFICATION CRUD
// ============================================================================

export const getNotifications = (userId) => {
  return db.notifications.filter(n => n.userId === userId).sort((a, b) =>
    new Date(b.createdAt) - new Date(a.createdAt)
  );
};

export const getUnreadNotifications = (userId) => {
  return getNotifications(userId).filter(n => !n.isRead);
};

export const getNotificationById = (id) => db.notifications.find(n => n.id === id);

export const createNotification = (notificationData) => {
  const newNotification = {
    id: generateId('notif'),
    isRead: false,
    createdAt: now(),
    ...notificationData
  };
  db.notifications.push(newNotification);
  saveToStorage();
  return newNotification;
};

export const markNotificationRead = (id) => {
  const index = db.notifications.findIndex(n => n.id === id);
  if (index === -1) return null;

  db.notifications[index].isRead = true;
  saveToStorage();
  return db.notifications[index];
};

export const markAllNotificationsRead = (userId) => {
  db.notifications.forEach(n => {
    if (n.userId === userId) n.isRead = true;
  });
  saveToStorage();
};

// ============================================================================
// PERMISSION CHECKING
// ============================================================================

export const canUserAccess = (userId, resourceType, resourceId, action = 'read') => {
  const user = getUserById(userId);
  if (!user) return false;

  // Admins can do anything
  if (user.role === ROLES.ADMIN) return true;

  let resource;
  switch (resourceType) {
    case 'project':
      resource = getProjectById(resourceId);
      if (!resource) return false;

      // Owner has full access
      if (resource.userId === userId) return true;

      // Others can only read public projects
      if (action === 'read' && resource.isPublic) return true;

      return false;

    case 'experiment':
      resource = getExperimentById(resourceId);
      if (!resource) return false;

      // Check via project ownership
      const project = getProjectById(resource.projectId);
      return project && (project.userId === userId || (action === 'read' && project.isPublic));

    case 'notification':
      resource = getNotificationById(resourceId);
      return resource && resource.userId === userId;

    case 'user':
      // Users can only modify themselves
      return action === 'read' || resourceId === userId;

    default:
      return false;
  }
};

// ============================================================================
// RESET DATABASE (For testing)
// ============================================================================

export const resetDatabase = () => {
  db = {
    users: [...INITIAL_USERS],
    projects: [...INITIAL_PROJECTS],
    experiments: [...INITIAL_EXPERIMENTS],
    notifications: [...INITIAL_NOTIFICATIONS]
  };
  saveToStorage();
};

// ============================================================================
// EXPORT DATABASE STATE (For debugging)
// ============================================================================

export const getDbState = () => ({ ...db });
