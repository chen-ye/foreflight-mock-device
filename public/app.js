const map = new maplibregl.Map({
    container: 'map',
    style: 'https://demotiles.maplibre.org/style.json',
    center: [-122.3750, 37.6189],
    zoom: 12
});

let marker;
let ws;
let currentState = {
    lat: 37.6189,
    lon: -122.3750,
    alt: 1500,
    hdg: 270,
    spd: 77
};

function updateUI() {
    document.getElementById('hdg').value = currentState.hdg;
    document.getElementById('hdg-val').textContent = currentState.hdg;
    document.getElementById('alt').value = currentState.alt;
    document.getElementById('alt-val').textContent = currentState.alt;
    document.getElementById('spd').value = currentState.spd;
    document.getElementById('spd-val').textContent = currentState.spd;

    if (marker) {
        marker.setLngLat([currentState.lon, currentState.lat]);
        marker.setRotation(currentState.hdg);
    }
}

function sendUpdate() {
    if (ws && ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({
            type: 'update',
            state: currentState
        }));
    }
}

function initWebSocket() {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    ws = new WebSocket(`${protocol}//${window.location.host}`);

    ws.onopen = () => {
        document.getElementById('status').textContent = 'Connected';
        document.getElementById('status').className = 'connected';
    };

    ws.onmessage = (event) => {
        const data = JSON.parse(event.data);
        if (data.type === 'state') {
            currentState = data.state;
            updateUI();
            if (!marker) {
                const el = document.createElement('div');
                el.className = 'marker';
                el.innerHTML = '✈️';
                el.style.fontSize = '32px';
                el.style.cursor = 'move';
                
                marker = new maplibregl.Marker({
                    element: el,
                    draggable: true,
                    rotation: currentState.hdg
                })
                .setLngLat([currentState.lon, currentState.lat])
                .addTo(map);

                marker.on('dragend', () => {
                    const lngLat = marker.getLngLat();
                    currentState.lon = lngLat.lng;
                    currentState.lat = lngLat.lat;
                    sendUpdate();
                });
            }
        }
    };

    ws.onclose = () => {
        document.getElementById('status').textContent = 'Disconnected (Retrying...)';
        document.getElementById('status').className = 'disconnected';
        setTimeout(initWebSocket, 2000);
    };
}

map.on('load', () => {
    initWebSocket();
});

// Event listeners for sliders
document.getElementById('hdg').addEventListener('input', (e) => {
    currentState.hdg = parseInt(e.target.value);
    document.getElementById('hdg-val').textContent = currentState.hdg;
    if (marker) marker.setRotation(currentState.hdg);
    sendUpdate();
});

document.getElementById('alt').addEventListener('input', (e) => {
    currentState.alt = parseInt(e.target.value);
    document.getElementById('alt-val').textContent = currentState.alt;
    sendUpdate();
});

document.getElementById('spd').addEventListener('input', (e) => {
    currentState.spd = parseInt(e.target.value);
    document.getElementById('spd-val').textContent = currentState.spd;
    sendUpdate();
});
