// 1. Core Definitions: Tasks & Models
export const TASKS = [
  { id: 'node_classification', name: 'Phân loại nút', description: 'Dự đoán nhãn của nút dựa trên đặc trưng và cấu trúc' },
  { id: 'link_prediction', name: 'Dự đoán liên kết', description: 'Dự đoán các cạnh còn thiếu hoặc trong tương lai của đồ thị' },
  { id: 'graph_classification', name: 'Phân loại đồ thị', description: 'Phân loại toàn bộ đồ thị vào các danh mục' },
  { id: 'node_regression', name: 'Hồi quy nút', description: 'Dự đoán giá trị liên tục cho mỗi nút' },
  { id: 'link_regression', name: 'Hồi quy liên kết', description: 'Dự đoán trọng số hoặc độ mạnh của cạnh' },
  { id: 'community_detection', name: 'Phát hiện cộng đồng', description: 'Khám phá các cụm hoặc cộng đồng trong đồ thị' }
];

export const MODELS = [
  { id: 'GCN', name: 'GCN', description: 'Graph Convolutional Network' },
  { id: 'GAT', name: 'GAT', description: 'Graph Attention Network' },
  { id: 'GraphSAGE', name: 'GraphSAGE', description: 'Graph Sample and Aggregated' },
  { id: 'ST-GCN', name: 'ST-GCN', description: 'Spatio-Temporal Graph Convolutional Network' },
  { id: 'MPNN', name: 'MPNN', description: 'Message Passing Neural Network' }
];

// 2. User Data
export const USERS = [
  {
    id: 'user-001',
    username: 'admin13',
    displayName: 'Nguyễn Thanh Huyền',
    email: 'admin13@dut.udn.vn',
    role: 'Nhà nghiên cứu',
    institution: 'Đại học Bách khoa Đà Nẵng',
    location: 'Đà Nẵng, Việt Nam',
    bio: 'Nghiên cứu sinh về Graph Neural Networks | Đam mê AI và Deep Learning | DUT',
    joinDate: 'Tháng 1, 2024',
    avatarInitial: 'H',
    stats: { experiments: 12, shared: 5, stars: 128 },
    followers: 24,
    following: 12
  },
  { id: 'user-002', username: 'sarahchen', displayName: 'Sarah Chen', role: 'Nhà nghiên cứu sinh học', institution: 'Stanford University', avatarInitial: 'S' },
  { id: 'user-003', username: 'mikeross', displayName: 'Mike Ross', role: 'Phòng thí nghiệm Đô thị', institution: 'MIT', avatarInitial: 'M' }
];

// 3. Projects
export const PROJECTS = [
  {
    id: 'proj-001',
    userId: 'user-001',
    name: 'Cora Citation Network',
    taskId: 'node_classification',
    modelId: 'GCN',
    status: 'Hoàn thành',
    nodes: 2708,
    edges: 5429,
    accuracy: 84.7,
    createdAt: '2024-01-15',
    isPublic: true,
    description: 'Phân loại nút trên Cora dataset với GCN. Sử dụng kiến trúc 2 lớp với dropout và ReLU activation.',
    stars: 45,
    downloads: 12,
    tags: ['Citation', 'GCN', 'Node Classification']
  },
  {
    id: 'proj-002',
    userId: 'user-001',
    name: 'Social Network Analysis',
    taskId: 'link_prediction',
    modelId: 'GAT',
    status: 'Đang huấn luyện',
    nodes: 4039,
    edges: 88234,
    accuracy: 72.3,
    createdAt: '2024-01-14',
    isPublic: false,
    description: 'Phân tích mạng xã hội và dự đoán liên kết giữa các người dùng.',
    stars: 0,
    downloads: 0,
    tags: ['Social', 'GAT', 'Link Prediction']
  },
  {
    id: 'proj-003',
    userId: 'user-001',
    name: 'Molecule Property Prediction',
    taskId: 'graph_classification',
    modelId: 'GraphSAGE',
    status: 'Hoàn thành',
    nodes: 1500,
    edges: 3200,
    accuracy: 91.2,
    createdAt: '2024-01-13',
    isPublic: true,
    description: 'Phân loại đồ thị cho dự đoán thuộc tính phân tử. Áp dụng GraphSAGE với mean aggregation.',
    stars: 83,
    downloads: 28,
    tags: ['Molecule', 'GraphSAGE', 'Drug Discovery']
  }
];

// 4. Experiments (Training Runs)
export const EXPERIMENTS = [
  {
    id: 'exp-001',
    projectId: 'proj-001',
    name: 'GCN Baseline',
    modelId: 'GCN',
    taskId: 'node_classification',
    accuracy: 84.7,
    loss: 0.234,
    f1: 0.823,
    precision: 0.856,
    epochs: 200,
    date: '2026-01-16',
    time: '14:32',
    status: 'Hoàn thành',
    nodes: 2708,
    edges: 5429,
    trainingTime: '2m 34s'
  },
  {
    id: 'exp-002',
    projectId: 'proj-002',
    name: 'GAT Primary Run',
    modelId: 'GAT',
    taskId: 'link_prediction',
    accuracy: 72.3,
    loss: 0.412,
    f1: 0.698,
    precision: 0.723,
    epochs: 150,
    date: '2026-01-15',
    time: '10:15',
    status: 'Hoàn thành',
    nodes: 1500,
    edges: 8200,
    trainingTime: '3m 12s'
  }
];

// 5. Notifications
export const NOTIFICATIONS = [
  {
    id: 1,
    title: 'Huấn luyện hoàn tất',
    senderId: 'system',
    senderName: 'Hệ thống GNN',
    message: 'Thử nghiệm "GraphSAGE v2" của bạn đã hoàn thành với độ chính xác 89%.',
    fullContent: 'Cơ sở dữ liệu của bạn đã được cập nhật thành công với các trọng số mới... Bạn có thể xem biểu đồ chi tiết trong phần Kết quả.',
    time: '5 phút trước',
    date: '19/01/2026 15:10',
    type: 'success',
    read: false,
    actionLabel: 'Xem kết quả Studio',
    actionLink: '/studio'
  },
  {
    id: 2,
    title: 'Mô hình mới được chia sẻ',
    senderId: 'user-001',
    senderName: 'Quản trị viên (Duy Quản trị viên)',
    message: 'Một mô hình GAT mới vừa được chia sẻ trong cộng đồng.',
    fullContent: 'Kiến trúc GAT mới đạt kết quả ấn tượng trên tập dữ liệu PPI...',
    time: '2 giờ trước',
    date: '19/01/2026 13:20',
    type: 'info',
    read: false,
    actionLabel: 'Khám phá cộng đồng',
    actionLink: '/community'
  }
];

// Existing Training Logic compatibility
export const mockTrainingData = {
  node_classification: {
    name: TASKS[0].name,
    description: TASKS[0].description,
    mockOutput: {
      nodes: Array.from({ length: 50 }, (_, i) => ({
        id: i,
        label: ['Class_A', 'Class_B', 'Class_C'][Math.floor(Math.random() * 3)],
        predicted: ['Class_A', 'Class_B', 'Class_C'][Math.floor(Math.random() * 3)],
        features: [Math.random(), Math.random(), Math.random()],
        x: Math.random() * 600,
        y: Math.random() * 400
      })),
      edges: Array.from({ length: 100 }, () => ({
        source: Math.floor(Math.random() * 50),
        target: Math.floor(Math.random() * 50)
      })),
      metrics: { accuracy: 0.847, loss: 0.234, f1: 0.823 }
    }
  },
  link_prediction: {
    name: TASKS[1].name,
    description: TASKS[1].description,
    mockOutput: {
      nodes: Array.from({ length: 30 }, (_, i) => ({
        id: i,
        x: Math.random() * 600,
        y: Math.random() * 400
      })),
      existingEdges: Array.from({ length: 60 }, () => ({
        source: Math.floor(Math.random() * 30),
        target: Math.floor(Math.random() * 30),
        type: 'existing'
      })),
      predictedEdges: Array.from({ length: 15 }, () => ({
        source: Math.floor(Math.random() * 30),
        target: Math.floor(Math.random() * 30),
        probability: Math.random(),
        type: 'predicted'
      })),
      metrics: { auc: 0.912, ap: 0.887 }
    }
  },
  graph_classification: {
    name: TASKS[2].name,
    description: TASKS[2].description,
    mockOutput: {
      graphs: Array.from({ length: 12 }, (_, i) => ({
        id: i,
        label: ['Toxic', 'Non-toxic'][Math.floor(Math.random() * 2)],
        predicted: ['Toxic', 'Non-toxic'][Math.floor(Math.random() * 2)],
        nodeCount: Math.floor(Math.random() * 20) + 10,
        edgeCount: Math.floor(Math.random() * 40) + 15
      })),
      metrics: { accuracy: 0.856, auc: 0.891 }
    }
  },
  node_regression: {
    name: TASKS[3].name,
    description: TASKS[3].description,
    mockOutput: {
      nodes: Array.from({ length: 40 }, (_, i) => ({
        id: i,
        actualValue: Math.random() * 100,
        predictedValue: Math.random() * 100,
        x: Math.random() * 600,
        y: Math.random() * 400
      })),
      edges: Array.from({ length: 80 }, () => ({
        source: Math.floor(Math.random() * 40),
        target: Math.floor(Math.random() * 40)
      })),
      metrics: { mse: 0.0234, mae: 0.145, r2: 0.923 }
    }
  },
  link_regression: {
    name: TASKS[4].name,
    description: TASKS[4].description,
    mockOutput: {
      nodes: Array.from({ length: 25 }, (_, i) => ({
        id: i,
        x: Math.random() * 600,
        y: Math.random() * 400
      })),
      edges: Array.from({ length: 50 }, () => ({
        source: Math.floor(Math.random() * 25),
        target: Math.floor(Math.random() * 25),
        actualWeight: Math.random(),
        predictedWeight: Math.random()
      })),
      metrics: { mse: 0.0156, mae: 0.098 }
    }
  },
  community_detection: {
    name: TASKS[5].name,
    description: TASKS[5].description,
    mockOutput: {
      nodes: Array.from({ length: 60 }, (_, i) => ({
        id: i,
        community: Math.floor(i / 15), // 4 communities
        x: Math.random() * 600,
        y: Math.random() * 400
      })),
      edges: Array.from({ length: 150 }, () => ({
        source: Math.floor(Math.random() * 60),
        target: Math.floor(Math.random() * 60)
      })),
      communities: 4,
      metrics: { modularity: 0.723, nmi: 0.856 }
    }
  }
};

export const generateMockLogs = (epoch, totalEpochs, task) => {
  const baseLoss = 1.5 - (epoch / totalEpochs) * 1.2 + Math.random() * 0.1;
  const baseAcc = 0.3 + (epoch / totalEpochs) * 0.55 + Math.random() * 0.05;

  return {
    epoch,
    loss: Math.max(0.1, baseLoss),
    accuracy: Math.min(0.95, baseAcc),
    trainLoss: Math.max(0.1, baseLoss - 0.05),
    valLoss: Math.max(0.1, baseLoss + 0.05),
    trainAcc: Math.min(0.95, baseAcc + 0.02),
    valAcc: Math.min(0.95, baseAcc - 0.02)
  };
};

export const generateMockEmbeddings = (numNodes, numClasses) => {
  return Array.from({ length: numNodes }, (_, i) => ({
    id: i,
    class: i % numClasses,
    x: (i % numClasses) * 2 + Math.random() * 1.5 - 0.75,
    y: Math.floor(i / numClasses) * 0.5 + Math.random() * 1.5 - 0.75
  }));
};
