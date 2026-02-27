const path = require('path');
const fs = require('fs');
const multer = require('multer');
const { v4: uuidv4 } = require('uuid');

const flights = [];

const uploadStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const droneId = String(req.body.drone_id || 'unknown-drone').trim();
    const safeDroneId = droneId.replace(/[^a-zA-Z0-9_-]/g, '_');
    const uploadDate = new Date().toISOString().slice(0, 10);

    const targetDirectory = path.join(__dirname, '..', 'storage', safeDroneId, uploadDate);

    fs.mkdirSync(targetDirectory, { recursive: true });
    console.log(`[upload] ensured directory: ${targetDirectory}`);
    cb(null, targetDirectory);
  },
  filename: (req, file, cb) => {
    console.log(`[upload] saving original file name: ${file.originalname}`);
    cb(null, file.originalname);
  }
});

const fileFilter = (req, file, cb) => {
  const allowedExtensions = ['.csv', '.mavlink', '.ulg'];
  const extension = path.extname(file.originalname).toLowerCase();

  if (allowedExtensions.includes(extension)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Allowed: .csv, .mavlink, .ulg'));
  }
};

const upload = multer({
  storage: uploadStorage,
  fileFilter
});

const uploadFlightLog = (req, res) => {
  const droneId = String(req.body.drone_id || '').trim();

  if (!droneId) {
    console.warn('[upload] rejected: missing drone_id');
    return res.status(400).json({
      success: false,
      message: 'drone_id is required'
    });
  }

  if (!req.file) {
    console.warn('[upload] rejected: missing file');
    return res.status(400).json({
      success: false,
      message: 'file is required'
    });
  }

  const flightRecord = {
    flight_id: uuidv4(),
    drone_id: droneId,
    file_path: req.file.path,
    upload_time: new Date().toISOString()
  };

  flights.push(flightRecord);
  console.log(`[upload] flight stored: ${flightRecord.flight_id}`);

  return res.status(201).json({
    success: true,
    message: 'Flight log uploaded successfully',
    data: flightRecord
  });
};

const getFlights = (req, res) => {
  console.log(`[flights] listing all flights (${flights.length})`);
  return res.json({
    success: true,
    count: flights.length,
    data: flights
  });
};

const getFlightById = (req, res) => {
  const { id } = req.params;
  const flight = flights.find((item) => item.flight_id === id);

  if (!flight) {
    console.warn(`[flights] not found: ${id}`);
    return res.status(404).json({
      success: false,
      message: 'Flight not found'
    });
  }

  console.log(`[flights] found: ${id}`);
  return res.json({
    success: true,
    data: flight
  });
};

module.exports = {
  upload,
  uploadFlightLog,
  getFlights,
  getFlightById
};
