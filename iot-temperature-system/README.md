# 🌡️ IoT Temperature Monitoring System

Système de monitoring de température en temps réel utilisant Node.js, PostgreSQL, et MQTT.

## Architecture

- **Backend**: Express.js + PostgreSQL (Neon)
- **Frontend**: Dashboard HTML5/JS avec Chart.js
- **Sensors**: Python MQTT client
- **Database**: Neon PostgreSQL (schéma isolé)
- **Broker**: test.mosquitto.org (MQTT)

## Installation

### 1. Backend
```bash
cd backend
npm install
node server.js

### 2. Sensors
cd sensors
pip install paho-mqtt python-dotenv
python sim_sensor.python

### 3. Dashboard
http://localhost:3000

### Health Check
curl http://localhost:3000/api/health | jq
### Récupérer les appareil
curl http://localhost:3000/api/devices | jq

### Obtenir les dernières mesures

curl http://localhost:3000/api/latest | jq

### Mesures d'un appareil spécifique

curl "http://localhost:3000/api/measurements/DEVICE_ID?limit=10" | jq

### Architecture

Capteurs IoT (Python)
        ↓ (MQTT Publish)
Broker MQTT (test.mosquitto.org)
        ↓ (MQTT Subscribe)
Backend Node.js (localhost:3000)
        ↓ (INSERT)
PostgreSQL Neon (schema: iot_academy)
        ↑ (SELECT)
Frontend Dashboard (HTML5/JS)

### Technologies Utilisées
Backend: Node.js, Express.js, PostgreSQL
Frontend: HTML5, CSS3, JavaScript, Chart.js, Axios
IoT: Python, MQTT (paho-mqtt)
Cloud: Neon PostgreSQL
Monitoring: htop, glances
