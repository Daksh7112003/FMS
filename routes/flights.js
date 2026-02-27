const express = require('express');
const {
  upload,
  uploadFlightLog,
  getFlights,
  getFlightById
} = require('../controllers/flightsController');

const router = express.Router();

router.post('/upload', upload.single('file'), uploadFlightLog);
router.get('/', getFlights);
router.get('/:id', getFlightById);

module.exports = router;
