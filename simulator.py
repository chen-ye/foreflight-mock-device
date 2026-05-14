import socket
import time
import math

# Network configuration
UDP_IP = "255.255.255.255"  # Broadcasts to all devices on the local subnet
UDP_PORT = 49002            # Dedicated ForeFlight simulation port

# Create UDP socket configuration
sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
sock.setsockopt(socket.SOL_SOCKET, socket.SO_BROADCAST, 1)

# Flight path initial vectors
start_lat = 37.6189     # Example: San Francisco International Airport (SFO)
start_lon = -122.3750
altitude = 1500.0       # Altitude in meters (~4920 feet)
heading = 270.0         # Heading heading in true degrees
speed_mps = 77.0        # Groundspeed in meters per second (~150 knots)

print(f"Broadcasting mock telemetry to ForeFlight on port {UDP_PORT}...")

try:
    while True:
        # Step 1: Calculate new coordinates over a simple heading track
        heading_rad = math.radians(heading)
        # Simplified earth displacement approximation (dt = 1 second)
        lat_displacement = (speed_mps * math.cos(heading_rad)) / 111000.0
        lon_displacement = (speed_mps * math.sin(heading_rad)) / (111000.0 * math.cos(math.radians(start_lat)))
        
        start_lat += lat_displacement
        start_lon += lon_displacement
        
        # Step 2: Construct the ForeFlight proprietary XGPS network string
        xgps_packet = f"XGPS,{start_lon:.6f},{start_lat:.6f},{altitude:.1f},{heading:.1f},{speed_mps:.1f}\n"
        
        # Step 3: Broadcast the network payload
        sock.sendto(xgps_packet.encode('utf-8'), (UDP_IP, UDP_PORT))
        
        print(f"Sent: {xgps_packet.strip()}")
        time.sleep(1)   # Stream data regularly at 1Hz

except KeyboardInterrupt:
    print("\nSimulation transmission terminated.")
finally:
    sock.close()
