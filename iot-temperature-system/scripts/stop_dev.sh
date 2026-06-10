#!/bin/bash
# scripts/stop_dev.sh

echo "Stopping IoT System..."
pkill -f "node server.js"
pkill -f "python sim_sensor.py"
echo "✅ Stopped"