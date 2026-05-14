# Implementation Plan: ForeFlight Mock Telemetry Source

## Objective
Build a minimal Deno backend and a MapLibre-based web application to serve as a mock telemetry source for ForeFlight. The webapp will allow dragging the aircraft on a map and manually adjusting heading, altitude, and speed.

## Key Files & Context
- `server.ts`: The Deno backend entry point. It will handle serving static files, managing WebSocket connections with the web client, and broadcasting UDP packets.
- `public/index.html`: The HTML structure for the MapLibre map and UI controls.
- `public/style.css`: Basic styling for the map and controls overlay.
- `public/app.js`: Frontend logic for initializing the MapLibre map, handling draggable marker events, UI slider updates, and communicating with the Deno server via WebSocket.

## Architecture
1. **Frontend (MapLibre + WebSockets):**
   - Displays a map using MapLibre GL JS.
   - Places a marker representing the aircraft on the map.
   - Allows the marker to be dragged to change the location (latitude, longitude).
   - Provides sliders/inputs for Heading, Altitude, and Ground Speed.
   - Sends state updates (position, heading, altitude, speed) to the backend via WebSocket whenever a change occurs.
2. **Backend (Deno + UDP Broadcast):**
   - Serves the files in the `public/` directory.
   - Maintains a central `MockState` object holding the current telemetry values.
   - Accepts WebSocket connections and updates the `MockState` when messages arrive.
   - Runs a 1Hz interval loop that formats the `MockState` into a ForeFlight compatible `XGPS` string (e.g., `XGPSForeFlightMock,lon,lat,alt,hdg,spd`).
   - Broadcasts the `XGPS` string over UDP on port 49002 (the standard ForeFlight simulator port).

## Tracker Tasks
- Setup Deno Backend & WebSockets
- Implement UDP Broadcaster
- Create Frontend MapLibre UI
- Integrate Frontend WebSockets