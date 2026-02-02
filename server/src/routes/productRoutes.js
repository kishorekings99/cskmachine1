const express = require('express');
const router = express.Router();
const { getRecipes, savePreference, getUserPreferences } = require('../controllers/productController');
const { protect } = require('../middleware/authMiddleware');

router.get('/recipes', getRecipes);
router.post('/preferences', protect, savePreference);
router.get('/preferences', protect, getUserPreferences);

module.exports = router;
