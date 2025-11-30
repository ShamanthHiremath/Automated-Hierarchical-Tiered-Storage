# SAN Architect Simulator

A powerful, interactive Storage Area Network (SAN) simulator featuring a 3D visualization engine, real-time discrete event simulation, and an AI-powered architect assistant.

## Features

*   **Architect Studio**: Drag-and-drop interface to design custom SAN topologies.
*   **AI Assistant**: Groq-powered AI architect that analyzes your design for single points of failure, bottlenecks, and best practices.
*   **3D Simulation**: Real-time 3D visualization of network traffic and latency using Three.js.
*   **Scenario Library**: Pre-configured topology presets (e.g., Vesnin Anomaly) for research and testing.
*   **Chaos Mode**: Simulate component failures and observe network resilience.

## Tech Stack

*   **Frontend**: Next.js, React, Tailwind CSS, Three.js (React Three Fiber), Framer Motion.
*   **Backend**: Python FastAPI, SimPy (Discrete Event Simulation), Groq API (AI Analysis).

## Prerequisites

*   **Python 3.8+**
*   **Node.js 18+**
*   **Groq API Key** (Get one at [console.groq.com](https://console.groq.com))

## Setup Instructions

### 1. Backend Setup

1.  Navigate to the project root:
    ```bash
    cd "f:/san project"
    ```
2.  Create a virtual environment:
    ```bash
    python -m venv venv
    ```
3.  Activate the virtual environment:
    *   Windows: `.\venv\Scripts\activate`
    *   Mac/Linux: `source venv/bin/activate`
4.  Install dependencies:
    ```bash
    pip install -r backend/requirements.txt
    ```
5.  Configure Environment Variables:
    *   Create a `.env` file in the root directory.
    *   Add your Groq API key:
        ```env
        GROQ_API_KEY=your_api_key_here
        ```
6.  Start the Backend Server:
    ```bash
    uvicorn backend.main:app --reload --port 8000
    ```
    The backend will be available at `http://localhost:8000`.

### 2. Frontend Setup

1.  Navigate to the frontend directory:
    ```bash
    cd "f:/san project/san-go-architect-simulator"
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Start the Development Server:
    ```bash
    npm run dev
    ```
4.  Open your browser and navigate to `http://localhost:3000`.

## Usage Guide

1.  **Select a Scenario**: Choose a preset from the library or start a blank canvas.
2.  **Design Topology**: In the Architect Studio, drag nodes (Hosts, Switches, Controllers, Arrays) onto the canvas.
3.  **Connect Nodes**: Click the "Network" icon on a node, then click another node to create a link.
4.  **Analyze**: Type a query in the AI chat (e.g., "Analyze this topology") to get expert feedback.
5.  **Simulate**: Click "Run Simulation" to view the 3D visualization.
    *   Toggle "Chaos Mode" to simulate failures.
    *   Watch packets flow and monitor latency in real-time.

## Project Structure

*   `backend/`: FastAPI server and SimPy simulation logic.
    *   `simulation.py`: Core discrete event simulation engine.
    *   `ai_service.py`: Integration with Groq API.
*   `san-go-architect-simulator/`: Next.js frontend application.
    *   `components/architect-studio.tsx`: 2D design canvas.
    *   `components/simulation-view.tsx`: 3D visualization.

## License

MIT
