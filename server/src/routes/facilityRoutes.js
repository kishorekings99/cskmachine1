const express = require('express');
const router = express.Router();
const { createFacility, getFacilities } = require('../controllers/facilityController');
const { protect, superAdmin } = require('../middleware/authMiddleware');

router.route('/')
    .post(protect, superAdmin, createFacility)
    .get(protect, superAdmin, getFacilities);

module.exports = router;
