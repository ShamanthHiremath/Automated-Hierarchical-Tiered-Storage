import os
from groq import Groq
from .models import TopologyConfig

class AIService:
    def __init__(self):
        self.api_key = os.getenv("GROQ_API_KEY")
        if not self.api_key:
            print("Warning: GROQ_API_KEY not set.")
            self.client = None
        else:
            self.client = Groq(api_key=self.api_key)

    def analyze_topology(self, topology: TopologyConfig, user_query: str = ""):
        if not self.client:
            return "AI Service Unavailable: Missing API Key."

        nodes_desc = ", ".join([f"{n.id} ({n.type})" for n in topology.nodes])
        links_desc = ", ".join([f"{u}-{v}" for u, v in topology.links])
        
        system_prompt = (
            "You are an expert Storage Area Network Architect. "
            "Analyze the following JSON topology. "
            "Identify Single Points of Failure (SPOF), bottlenecks, and illegal connections (Host connected to Disk). "
            "Be concise and professional."
        )
        
        user_content = f"Topology: Nodes: [{nodes_desc}], Links: [{links_desc}].\nUser Query: {user_query}"

        try:
            chat_completion = self.client.chat.completions.create(
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_content}
                ],
                model="meta-llama/llama-4-scout-17b-16e-instruct", # Or mixtral-8x7b-32768
            )
            return chat_completion.choices[0].message.content
        except Exception as e:
            return f"Error calling Groq API: {str(e)}"
