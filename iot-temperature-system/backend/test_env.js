const path = require('path');
require('dotenv').config({ 
  path: path.join(__dirname, '../config/.env') 
});

console.log('NODE_ENV:', process.env.NODE_ENV);
console.log('DATABASE_URL:', process.env.DATABASE_URL);
console.log('MQTT_BROKER:', process.env.MQTT_BROKER);
console.log('MQTT_TOPIC:', process.env.MQTT_TOPIC);
console.log('PORT:', process.env.PORT);
