const express = require('express');
const router = express.Router();
const { getActivities, createActivity, getLeadActivities } = require('../controllers/activityController');
const { protect } = require('../middleware/auth');

router.route('/').get(protect, getActivities).post(protect, createActivity);
router.get('/lead/:id', protect, getLeadActivities);
module.exports = router;