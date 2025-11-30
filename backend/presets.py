from .models import TopologyConfig, Node, Params

PRESETS = {
    "Simple": TopologyConfig(
        nodes=[
            Node(id="host1", type="host"),
            Node(id="switch1", type="switch"),
            Node(id="disk1", type="disk")
        ],
        links=[
            ("host1", "switch1"),
            ("switch1", "disk1")
        ],
        params=Params(duration=50, anomaly_enabled=False)
    ),
    "Vesnin Anomaly": TopologyConfig(
        nodes=[
            Node(id="host1", type="host"),
            Node(id="switch1", type="switch"),
            Node(id="controller1", type="controller"),
            Node(id="controller2", type="controller"),
            *[Node(id=f"disk{i}", type="disk") for i in range(1, 9)]
        ],
        links=[
            ("host1", "switch1"),
            ("switch1", "controller1"),
            ("switch1", "controller2"),
            *[("controller1", f"disk{i}") for i in range(1, 5)],
            *[("controller2", f"disk{i}") for i in range(5, 9)]
        ],
        params=Params(duration=100, anomaly_enabled=True)
    )
}
