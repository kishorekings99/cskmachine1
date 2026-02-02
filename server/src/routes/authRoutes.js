const express = require('express');
const router = express.Router();
const { login, userLogin } = require('../controllers/authController');

router.post('/login', login);
router.post('/user-login', userLogin);

module.exports = router;
