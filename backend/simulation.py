import simpy
import asyncio
import random
from typing import Dict, List, Tuple
from .models import TopologyConfig

class Packet:
    def __init__(self, id: int, source: str, destination: str, size: int):
        self.id = id
        self.source = source
        self.destination = destination
        self.size = size
        self.path = []

class SanSimulation:
    def __init__(self, config: TopologyConfig, update_callback):
        self.env = simpy.Environment()
        self.config = config
        self.update_callback = update_callback
        self.nodes = {}
        self.links = {}
        self.adjacency = {}
        self.packet_counter = 0
        self.events = []

        # Build adjacency list
        for u, v in config.links:
            if u not in self.adjacency: self.adjacency[u] = []
            if v not in self.adjacency: self.adjacency[v] = []
            self.adjacency[u].append(v)
            self.adjacency[v].append(u) # Undirected links for physical connection

    def build(self):
        for node in self.config.nodes:
            if node.type == "host":
                self.nodes[node.id] = simpy.Resource(self.env, capacity=1)
                self.env.process(self.host_process(node.id))
            elif node.type == "switch":
                self.nodes[node.id] = simpy.Resource(self.env, capacity=10) # Switch capacity
                self.env.process(self.switch_process(node.id))
            elif node.type == "controller":
                self.nodes[node.id] = simpy.Resource(self.env, capacity=5)
                self.env.process(self.controller_process(node.id))
            elif node.type == "disk":
                self.nodes[node.id] = simpy.Resource(self.env, capacity=1)
                self.env.process(self.disk_process(node.id))

    async def run(self):
        self.build()
        # Run simulation in steps to allow async updates
        while self.env.now < self.config.params.duration:
            self.env.step()
            await asyncio.sleep(0.001) # Yield to event loop
            
            # Send any events that happened
            if self.events:
                await self.update_callback({
                    "type": "UPDATE",
                    "data": {
                        "time": self.env.now,
                        "events": self.events
                    }
                })
                self.events = [] # Clear events after sending

    def get_neighbors(self, node_id: str) -> List[str]:
        return self.adjacency.get(node_id, [])

    def host_process(self, node_id):
        while True:
            yield self.env.timeout(random.randint(1, 5))
            # Generate packet
            self.packet_counter += 1
            packet = Packet(self.packet_counter, node_id, "unknown", 100)
            
            # Find a path to a disk (simplified routing: just send to first neighbor)
            neighbors = self.get_neighbors(node_id)
            if neighbors:
                target = neighbors[0]
                yield self.env.timeout(1) # Transmission delay
                # In a real sim, we would put packet in a queue or store
                self.events.append({
                    "time": self.env.now, "source": node_id, "target": target, "event": "packet_sent"
                })

    def switch_process(self, node_id):
        while True:
            yield self.env.timeout(1)
            # Switch logic placeholder

    def controller_process(self, node_id):
        while True:
            yield self.env.timeout(1)
            # Controller logic: look up connected disks
            neighbors = self.get_neighbors(node_id)
            disks = [n for n in neighbors if any(d.id == n and d.type == "disk" for d in self.config.nodes)]
            # Load balancing logic placeholder

    def disk_process(self, node_id):
        while True:
            yield self.env.timeout(1)
            # Disk IO logic placeholder
