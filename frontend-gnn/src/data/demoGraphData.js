/**
 * Demo Graph Data Generator
 * 
 * Generates mock graph data for testing visualization
 * without requiring actual file uploads
 */

// Generate a demo graph with nodes and edges
export const generateDemoGraph = (numNodes = 30, avgDegree = 4) => {
    // Generate nodes
    const nodes = Array.from({ length: numNodes }, (_, i) => ({
        id: i,
        label: `Node_${i}`,
        features: Array.from({ length: 8 }, () => Math.random()),
        class: Math.floor(Math.random() * 4),
    }));

    // Generate edges (Erdős–Rényi style)
    const edges = [];
    const edgeProb = avgDegree / numNodes;
    
    for (let i = 0; i < numNodes; i++) {
        for (let j = i + 1; j < numNodes; j++) {
            if (Math.random() < edgeProb) {
                edges.push({
                    source: i,
                    target: j,
                    weight: Math.random()
                });
            }
        }
    }

    return {
        nodes: {
            headers: ['id', 'label', 'f1', 'f2', 'f3', 'f4', 'f5', 'f6', 'f7', 'f8', 'label'],
            rows: nodes.map(n => ({
                id: n.id,
                label: n.label,
                ...n.features.reduce((acc, f, i) => ({ ...acc, [`f${i + 1}`]: f }), {}),
                class: n.class
            }))
        },
        edges: {
            headers: ['source', 'target', 'weight'],
            rows: edges
        }
    };
};

// Generate demo training frames for animation (delta format)
export const generateDemoFrames = (totalEpochs = 100, numNodes = 30, taskId = 'node_classification') => {
    const frames = [];
    
    // Frame 1: Full snapshot
    const initialNodes = Array.from({ length: numNodes }, (_, i) => ({
        id: i,
        x: 100 + Math.random() * 400,
        y: 100 + Math.random() * 200,
        class: Math.floor(Math.random() * 4),
        confidence: 0.25 + Math.random() * 0.25,
        emb_x: (Math.random() - 0.5) * 2,
        emb_y: (Math.random() - 0.5) * 2,
        value: Math.random(), // For regression tasks
        community: Math.floor(Math.random() * 4) // For community detection
    }));

    const edges = [];
    for (let i = 0; i < numNodes * 2; i++) {
        const s = Math.floor(Math.random() * numNodes);
        let t = Math.floor(Math.random() * numNodes);
        while (t === s) t = Math.floor(Math.random() * numNodes);
        edges.push({
            s, t,
            att: Math.random(), // Attention weight for GAT
            weight: Math.random(),
            predicted: Math.random() > 0.7,
            probability: Math.random()
        });
    }

    frames.push({
        epoch: 1,
        type: 'full',
        metrics: { loss: 2.3, accuracy: 0.25, f1: 0.2, mad: 0.85 },
        nodes: initialNodes,
        edges
    });

    // Subsequent frames: Delta only
    for (let epoch = 2; epoch <= totalEpochs; epoch++) {
        const progress = epoch / totalEpochs;
        const changedNodes = [];
        
        // ~10% of nodes change each epoch
        const numChanges = Math.floor(numNodes * 0.1);
        const changedIds = [];
        
        for (let i = 0; i < numChanges; i++) {
            const nodeId = Math.floor(Math.random() * numNodes);
            if (!changedIds.includes(nodeId)) {
                changedIds.push(nodeId);
                changedNodes.push({
                    id: nodeId,
                    class: Math.floor(Math.random() * 4),
                    confidence: Math.min(0.95, 0.25 + progress * 0.7 + Math.random() * 0.1),
                    emb_x: (Math.random() - 0.5) * (2 - progress * 1.5),
                    emb_y: (Math.random() - 0.5) * (2 - progress * 1.5),
                    value: Math.random(),
                    community: Math.floor(Math.random() * 4)
                });
            }
        }

        // Edge changes
        const edgeChanges = [];
        for (let i = 0; i < 5; i++) {
            const idx = Math.floor(Math.random() * edges.length);
            edgeChanges.push({
                s: edges[idx].s,
                t: edges[idx].t,
                att: Math.random(),
                probability: 0.3 + progress * 0.6 + Math.random() * 0.1
            });
        }

        // Calculate metrics based on progress
        const loss = 2.3 * Math.exp(-3 * progress) + 0.1 + Math.random() * 0.05;
        const accuracy = 0.25 + progress * 0.65 + (Math.random() - 0.5) * 0.05;
        const f1 = 0.2 + progress * 0.7 + (Math.random() - 0.5) * 0.05;
        const mad = 0.85 - progress * 0.5 + (Math.random() - 0.5) * 0.1;

        frames.push({
            epoch,
            type: 'delta',
            metrics: { loss, accuracy, f1, mad: Math.max(0.1, mad) },
            node_changes: changedNodes,
            edge_changes: edgeChanges,
            changed_nodes: changedIds
        });
    }

    return frames;
};

// Sample datasets for quick demo
export const DEMO_DATASETS = {
    cora: {
        name: 'Cora Citation',
        description: 'Academic paper citation network (2,708 nodes)',
        nodes: 2708,
        edges: 5429,
        classes: 7,
        features: 1433
    },
    karate: {
        name: 'Zachary\'s Karate Club',
        description: 'Social network of a karate club (34 nodes)',
        nodes: 34,
        edges: 78,
        classes: 2,
        features: 34
    },
    pubmed: {
        name: 'PubMed Diabetes',
        description: 'Medical publication network (19,717 nodes)',
        nodes: 19717,
        edges: 44338,
        classes: 3,
        features: 500
    }
};
