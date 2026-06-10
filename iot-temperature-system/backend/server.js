// backend/server.js
const path = require('path');
require('dotenv').config({ 
  path: path.join(__dirname, '../config/.env') 
});

const express = require('express');
const { Pool } = require('pg');
const mqtt = require('mqtt');
const cors = require('cors');

// ========== INITIALISATION EXPRESS ==========
const app = express();
app.use(express.json());
app.use(cors());

// ========== SERVIR FRONTEND ==========
app.use(express.static(path.join(__dirname, '../frontend')));

// Route pour la page d'accueil
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// ========== DATABASE ==========
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

pool.on('error', (err) => console.error('❌ Database error:', err));

async function queryDB(sql, params = []) {
  const client = await pool.connect();
  try {
    const result = await client.query(sql, params);
    return result.rows;
  } finally {
    client.release();
  }
}

// ========== MQTT ==========
const mqttClient = mqtt.connect(process.env.MQTT_BROKER);

mqttClient.on('connect', () => {
  console.log('✅ MQTT Connected');
  mqttClient.subscribe(process.env.MQTT_TOPIC);
  console.log(`📡 Listening on: ${process.env.MQTT_TOPIC}`);
});

mqttClient.on('error', (err) => {
  console.error('❌ MQTT Error:', err);
});

mqttClient.on('message', async (topic, message) => {
  try {
    const data = JSON.parse(message.toString());
    console.log(`📊 Data received:`, data);

    // Vérifier si l'appareil existe
    const checkDevice = `
      SELECT * FROM iot_academy.devices 
      WHERE device_id = $1
    `;
    const devices = await queryDB(checkDevice, [data.device_id]);

    // Créer l'appareil s'il n'existe pas
    if (devices.length === 0) {
      const insertDevice = `
        INSERT INTO iot_academy.devices (device_id, device_name, location)
        VALUES ($1, $2, $3)
      `;
      await queryDB(insertDevice, [
        data.device_id,
        data.device_name || `Device-${data.device_id.slice(0, 8)}`,
        data.location || 'Unknown'
      ]);
      console.log(`✨ New device registered: ${data.device_id}`);
    }

    // Insérer la mesure
    const insertMeasurement = `
      INSERT INTO iot_academy.measurements (device_id, temperature, humidity)
      VALUES ($1, $2, $3)
    `;
    await queryDB(insertMeasurement, [
      data.device_id,
      data.temperature,
      data.humidity || null
    ]);

  } catch (err) {
    console.error('❌ Error processing message:', err);
  }
});

// ========== ROUTES API ==========

// 1. Récupérer tous les appareils
app.get('/api/devices', async (req, res) => {
  try {
    const sql = 'SELECT * FROM iot_academy.devices ORDER BY created_at DESC';
    const devices = await queryDB(sql);
    res.json({
      success: true,
      count: devices.length,
      data: devices
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 2. Récupérer les mesures d'un appareil
app.get('/api/measurements/:device_id', async (req, res) => {
  try {
    const { device_id } = req.params;
    const limit = req.query.limit || 100;

    const sql = `
      SELECT temperature, humidity, timestamp
      FROM iot_academy.measurements
      WHERE device_id = $1
      ORDER BY timestamp DESC
      LIMIT $2
    `;
    const measurements = await queryDB(sql, [device_id, limit]);

    res.json({
      success: true,
      device_id,
      count: measurements.length,
      data: measurements
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 3. Dernières mesures (Vue)
app.get('/api/latest', async (req, res) => {
  try {
    const sql = 'SELECT * FROM iot_academy.latest_measurements';
    const latest = await queryDB(sql);

    res.json({
      success: true,
      count: latest.length,
      data: latest
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 4. Statistiques par appareil
app.get('/api/stats/:device_id', async (req, res) => {
  try {
    const { device_id } = req.params;

    const sql = `
      SELECT
        device_name,
        location,
        COUNT(*) as total_measurements,
        AVG(temperature) as avg_temp,
        MIN(temperature) as min_temp,
        MAX(temperature) as max_temp,
        MAX(timestamp) as last_update
      FROM iot_academy.devices d
      LEFT JOIN iot_academy.measurements m ON d.device_id = m.device_id
      WHERE d.device_id = $1
      GROUP BY d.device_name, d.location
    `;

    const stats = await queryDB(sql, [device_id]);

    if (stats.length === 0) {
      return res.status(404).json({ 
        success: false, 
        error: 'Device not found' 
      });
    }

    res.json({
      success: true,
      data: stats[0]
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 5. Santé du système
app.get('/api/health', async (req, res) => {
  try {
    const dbCheck = await queryDB('SELECT NOW()');
    const mqttStatus = mqttClient.connected ? 'connected' : 'disconnected';

    res.json({
      success: true,
      database: 'ok',
      mqtt: mqttStatus,
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      error: err.message
    });
  }
});

// ========== SERVER START ==========
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`\n🚀 IoT Server started on http://localhost:${PORT}`);
  console.log(`📚 Database Schema: ${process.env.DATABASE_SCHEMA}`);
  console.log(`📡 MQTT Broker: ${process.env.MQTT_BROKER}\n`);
});