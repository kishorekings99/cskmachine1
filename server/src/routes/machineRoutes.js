const express = require('express');
const router = express.Router();
const { registerMachine, updateMachineStatus, getMachines, getMachineById, getSystemConfig, updateMachineConfig } = require('../controllers/machineController');
const { createUserLog } = require('../controllers/logController');
const { protect, admin, superAdmin, optionalProtect } = require('../middleware/authMiddleware');

router.route('/')
    .post(protect, superAdmin, registerMachine)
    .get(protect, admin, getMachines);

router.route('/system-config')
    .get(protect, admin, getSystemConfig);

router.route('/:id')
    .get(getMachineById);

router.route('/:id/log')
    .post(optionalProtect, createUserLog);

router.route('/:id/status')
    .patch(protect, admin, updateMachineStatus);

router.route('/:id/config')
    .put(protect, admin, updateMachineConfig);

module.exports = router;
