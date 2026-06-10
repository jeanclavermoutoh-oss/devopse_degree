#!/bin/bash
# scripts/start_dev.sh

echo "🚀 Starting IoT System..."

# Démarrer le serveur backend
echo "Starting backend..."
cd backend && npm install && node server.js &
BACKEND_PID=$!

# Attendre que le serveur démarre
sleep 2

# Démarrer le capteur
echo "Starting sensor simulator..."
cd ../sensors && python sim_sensor.py &
SENSOR_PID=$!

echo "✅ System running!"
echo "   Backend: http://localhost:3000"
echo "   Backend PID: $BACKEND_PID"
echo "   Sensor PID: $SENSOR_PID"

trap "kill $BACKEND_PID $SENSOR_PID" EXIT

wait