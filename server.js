const express = require('express');
const path = require('path');

const flightsRouter = require('./routes/flights');

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api/flights', flightsRouter);
app.use(express.static(path.join(__dirname, 'public')));

app.get('/health', (req, res) => {
  res.json({ success: true, message: 'FMS server is running' });
});

app.use((err, req, res, next) => {
  console.error('[error]', err.message);
  if (err.message.includes('Invalid file type')) {
    return res.status(400).json({ success: false, message: err.message });
  }
  return res.status(500).json({ success: false, message: 'Internal Server Error' });
});

app.listen(PORT, () => {
  console.log(`Drone FMS server running on http://localhost:${PORT}`);
});
