const express = require('express');
const axios = require('axios');
const cors = require('cors');

const app = express();
const PORT = 5000;

// Enable CORS
app.use(cors());

// TomTom API details
const API_KEY = 'YOUR_API_KEY';
const LAT = 12.9716;
const LON = 77.5946;
const URL = `https://api.tomtom.com/traffic/services/4/flowSegmentData/absolute/10/json?point=${LAT},${LON}&key=${API_KEY}`;

// API endpoint
app.get('/traffic-data', async (req, res) => {
  try {
    const response = await axios.get(URL);
    const data = response.data;

    // Extract required fields
    const { currentSpeed, freeFlowSpeed, confidence, roadClosure } = data;

    // Calculate traffic density
    const trafficDensity = (freeFlowSpeed - currentSpeed) / freeFlowSpeed;

    // Return JSON
    res.json({
      currentSpeed,
      freeFlowSpeed,
      confidence,
      roadClosure,
      trafficDensity
    });
  } catch (error) {
    console.error('Error fetching traffic data:', error);
    res.status(500).json({ error: 'Failed to fetch traffic data' });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Traffic API Server Running on http://localhost:${PORT}/traffic-data`);
});