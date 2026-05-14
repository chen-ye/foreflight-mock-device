import { serveDir } from "https://deno.land/std@0.224.0/http/file_server.ts";
import dgram from "node:dgram";

interface MockState {
  lat: number;
  lon: number;
  alt: number;
  hdg: number;
  spd: number;
}

let state: MockState = {
  lat: 37.6189,
  lon: -122.3750,
  alt: 1500.0,
  hdg: 270.0,
  spd: 77.0,
};

const clients = new Set<WebSocket>();

// UDP Configuration using node:dgram (stable in Deno 2.0)
const UDP_PORT = 49002;
const BROADCAST_ADDR = "255.255.255.255";

const udpSocket = dgram.createSocket("udp4");
udpSocket.on("error", (err) => {
  console.error("UDP Socket Error:", err);
});

// Bind to random port and enable broadcast
udpSocket.bind(0, () => {
  udpSocket.setBroadcast(true);
  console.log("UDP Broadcaster initialized.");
});

const sendXGPS = () => {
  const xgps = `XGPSDenoSim,${state.lon.toFixed(6)},${state.lat.toFixed(6)},${state.alt.toFixed(1)},${state.hdg.toFixed(1)},${state.spd.toFixed(1)}`;
  const data = new TextEncoder().encode(xgps);
  
  udpSocket.send(data, 0, data.length, UDP_PORT, BROADCAST_ADDR, (err) => {
    if (err) {
      console.error("Failed to send UDP packet:", err);
    } else {
      console.log(`Sent: ${xgps}`);
    }
  });
};

// Start 1Hz broadcast loop
setInterval(sendXGPS, 1000);

Deno.serve((req) => {
  if (req.headers.get("upgrade") === "websocket") {
    const { socket, response } = Deno.upgradeWebSocket(req);
    socket.onopen = () => {
      clients.add(socket);
      socket.send(JSON.stringify({ type: "state", state }));
    };
    socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === "update") {
          state = { ...state, ...data.state };
          // Broadcast update to all other clients
          const updateMsg = JSON.stringify({ type: "state", state });
          for (const client of clients) {
            if (client !== socket && client.readyState === WebSocket.OPEN) {
              client.send(updateMsg);
            }
          }
        }
      } catch (e) {
        console.error("Failed to parse WebSocket message:", e);
      }
    };
    socket.onclose = () => clients.delete(socket);
    return response;
  }

  return serveDir(req, {
    fsRoot: "public",
  });
});
