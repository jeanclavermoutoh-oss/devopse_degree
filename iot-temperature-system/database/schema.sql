-- Créer le schéma pour le projet
CREATE SCHEMA IF NOT EXISTS iot_academy;

-- Table des appareils
CREATE TABLE iot_academy.devices (
    id SERIAL PRIMARY KEY,
    device_id UUID UNIQUE NOT NULL,
    device_name VARCHAR(100),
    location VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table des mesures
CREATE TABLE iot_academy.measurements (
    id SERIAL PRIMARY KEY,
    device_id UUID NOT NULL,
    temperature FLOAT NOT NULL,
    humidity FLOAT,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (device_id) REFERENCES iot_academy.devices(device_id)
);

-- Index pour performance
CREATE INDEX idx_device_timestamp ON iot_academy.measurements(device_id, timestamp DESC);

-- Vue pour données récentes
CREATE VIEW iot_academy.latest_measurements AS
SELECT 
    d.device_name,
    d.location,
    m.temperature,
    m.humidity,
    m.timestamp
FROM iot_academy.devices d
LEFT JOIN iot_academy.measurements m ON d.device_id = m.device_id
WHERE m.timestamp > NOW() - INTERVAL '1 hour';
