import requests

url = "http://localhost:8000/ai/analyze"
data = {
    "topology": {
        "nodes": [{"id": "h1", "type": "host"}],
        "links": [],
        "params": {}
    },
    "user_query": "test"
}
try:
    response = requests.post(url, json=data)
    print(response.json())
except Exception as e:
    print(e)
