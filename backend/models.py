from typing import List, Literal, Tuple, Dict, Optional
from pydantic import BaseModel

class Node(BaseModel):
    id: str
    type: Literal["host", "switch", "controller", "disk"]

class Params(BaseModel):
    duration: int = 100
    anomaly_enabled: bool = False

class TopologyConfig(BaseModel):
    nodes: List[Node]
    links: List[Tuple[str, str]]
    params: Params = Params()

class SimulationUpdate(BaseModel):
    type: str
    data: Dict
