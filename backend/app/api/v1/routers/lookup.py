from fastapi import APIRouter

router = APIRouter()

# Static data for lookup tables
TASKS = [
    {"id": "node_classification", "name": "Node Classification", "description": "Classify nodes in a graph."},
    {"id": "link_prediction", "name": "Link Prediction", "description": "Predict missing links in a graph."},
    {"id": "graph_classification", "name": "Graph Classification", "description": "Classify entire graphs."},
    {"id": "community_detection", "name": "Community Detection", "description": "Identify communities within a graph."},
]

MODELS = [
    {"id": "GCN", "name": "GCN", "fullName": "Graph Convolutional Network", "description": "A foundational GNN model."},
    {"id": "GraphSAGE", "name": "GraphSAGE", "fullName": "Graph Sample and Aggregate", "description": "Inductive learning on large graphs."},
    {"id": "GAT", "name": "GAT", "fullName": "Graph Attention Network", "description": "Incorporates attention mechanism."},
    {"id": "APPNP", "name": "APPNP", "fullName": "Approximate Personalized Propagation of Neural Predictions", "description": "Combines GNNs with personalized PageRank."},
]

CITIES = [
    "Hanoi",
    "Ho Chi Minh City",
    "Da Nang",
    "Can Tho",
    "Hai Phong",
    "Hue",
    "Nha Trang",
    "Vung Tau",
    "Quy Nhon",
    "Da Lat",
]


@router.get("/tasks", response_model=list[dict[str, str]])
async def get_tasks() -> list[dict[str, str]]:
    """
    Retrieves a list of available GNN tasks.
    """
    return TASKS


@router.get("/models", response_model=list[dict[str, str]])
async def get_models() -> list[dict[str, str]]:
    """
    Retrieves a list of available GNN models.
    """
    return MODELS


@router.get("/cities", response_model=list[str])
async def get_cities() -> list[str]:
    """
    Retrieves a list of common cities.
    """
    return CITIES
