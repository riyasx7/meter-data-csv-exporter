const express = require('express');
const router = express.Router();
const dataController = require('../controllers/data.controller');

router.get('/meters', dataController.getMeters);
router.get('/data', dataController.getMeterData);

module.exports = router;