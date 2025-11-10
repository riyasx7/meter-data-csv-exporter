const express = require('express');
const cors = require('cors');
const path = require('path');
const dataRoutes = require('./routes/data.routes');

const app = express();
const PORT = process.env.PORT || 3000;

// === CORS: Allow only your frontend domains ===
const allowedOrigins = [
  'https://meter-data-csv-exporter.onrender.com',  // Live site
  'http://localhost:3000',                         // Local dev
  'http://127.0.0.1:3000'
];

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (like mobile apps or curl)
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  }
}));

// Parse JSON bodies
app.use(express.json());

// === API Routes ===
app.use('/api', dataRoutes);

// === Serve Frontend (Static Files) ===
const frontendPath = path.join(__dirname, '../frontend');
app.use(express.static(frontendPath));

// === Catch-all: Serve index.html for SPA routing ===
app.get('*', (req, res) => {
  res.sendFile(path.join(frontendPath, 'index.html'));
});

// === Start Server ===
app.listen(PORT, '0.0.0.0', () => {
  const url = process.env.RENDER ? `https://meter-data-csv-exporter.onrender.com` : `http://localhost:${PORT}`;
  console.log(`Server running at: ${url}`);
  console.log(`Frontend served from: ${frontendPath}`);
});