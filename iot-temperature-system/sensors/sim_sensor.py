# sensors/sim_sensor.py
import paho.mqtt.client as mqtt
import json
import time
import random
from datetime import datetime
from uuid import uuid4
import os
from dotenv import load_dotenv

# Charger les variables d'environnement
load_dotenv('./config/.env')

MQTT_BROKER = os.getenv('MQTT_BROKER', 'mqtt://test.mosquitto.org')
MQTT_PORT = int(os.getenv('MQTT_PORT', 1883))
MQTT_TOPIC = os.getenv('MQTT_TOPIC', 'iot/classroom/temperature')

# Simuler plusieurs capteurs
SENSORS = [
    {
        'device_id': str(uuid4()),
        'device_name': 'Classroom-A',
        'location': 'Building 1 - Room 101',
        'base_temp': 21.5
    },
    {
        'device_id': str(uuid4()),
        'device_name': 'Classroom-B',
        'location': 'Building 1 - Room 102',
        'base_temp': 22.0
    },
    {
        'device_id': str(uuid4()),
        'device_name': 'Laboratory',
        'location': 'Building 2 - Lab Floor',
        'base_temp': 20.0
    }
]

def on_connect(client, userdata, flags, rc):
    if rc == 0:
        print(f"✅ MQTT Connected to {MQTT_BROKER}")
    else:
        print(f"❌ Connection failed: {rc}")

def on_disconnect(client, userdata, rc):
    print(f"⚠️  Disconnected: {rc}")

client = mqtt.Client()
client.on_connect = on_connect
client.on_disconnect = on_disconnect

# Connexion
broker_url = MQTT_BROKER.replace('mqtt://', '')
print(f"🔄 Connecting to {broker_url}:{MQTT_PORT}...")
client.connect(broker_url, MQTT_PORT, 60)
client.loop_start()

print("\n📊 Sensors simulation started...")
print(f"📡 Publishing to: {MQTT_TOPIC}\n")

counter = 0
try:
    while True:
        for sensor in SENSORS:
            # Générer des données réalistes
            temp_variation = random.uniform(-2, 2)
            temperature = sensor['base_temp'] + temp_variation
            humidity = random.uniform(40, 60)

            payload = {
                'device_id': sensor['device_id'],
                'device_name': sensor['device_name'],
                'location': sensor['location'],
                'temperature': round(temperature, 2),
                'humidity': round(humidity, 2),
                'timestamp': datetime.now().isoformat()
            }

            client.publish(MQTT_TOPIC, json.dumps(payload))
            counter += 1
            print(f"[{counter}] 📤 {sensor['device_name']:15} | "
                  f"Temp: {temperature:6.2f}°C | "
                  f"Humidity: {humidity:5.1f}%")

        time.sleep(5)  # Envoyer toutes les 5 secondes

except KeyboardInterrupt:
    print("\n\n⛔ Sensor stopped by user")
    client.loop_stop()
    client.disconnect()