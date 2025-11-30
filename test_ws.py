import asyncio
import websockets
import json

async def test_simulation():
    uri = "ws://localhost:8000/ws"
    async with websockets.connect(uri) as websocket:
        # 1. Send INIT
        init_msg = {
            "type": "INIT",
            "config": {
                "nodes": [
                    {"id": "h1", "type": "host"},
                    {"id": "s1", "type": "switch"},
                    {"id": "d1", "type": "disk"}
                ],
                "links": [
                    ["h1", "s1"],
                    ["s1", "d1"]
                ],
                "params": {
                    "duration": 10,
                    "anomaly_enabled": False
                }
            }
        }
        await websocket.send(json.dumps(init_msg))
        print("Sent INIT")

        # 2. Listen for updates
        while True:
            try:
                response = await websocket.recv()
                data = json.loads(response)
                print(f"Received: {data['type']}")
                if data['type'] == 'DONE':
                    break
                if data['type'] == 'ERROR':
                    print(f"Error: {data['data']}")
                    break
            except Exception as e:
                print(f"Exception: {e}")
                break

if __name__ == "__main__":
    asyncio.run(test_simulation())
