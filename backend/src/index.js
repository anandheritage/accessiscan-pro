const express = require('express');
const cors = require('cors');
const scanRoutes = require('./routes/scan');
const reportRoutes = require('./routes/report');

const app = express();
const PORT = process.env.PORT || 5001;

app.use(cors());
app.use(express.json());

// In-memory store for scan results
const scanStore = new Map();
app.set('scanStore', scanStore);

// Routes
app.use('/api/scan', scanRoutes);
app.use('/api/report', reportRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`ADA Accessibility Tool API running on port ${PORT}`);
});

module.exports = app;
