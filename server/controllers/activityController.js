const Activity = require('../models/Activity');

exports.getActivities = async (req, res) => {
  try {
    const activities = await Activity.find().populate('userId', 'name').sort('-createdAt');
    res.json(activities);
  } catch (error) { res.status(500).json({ message: error.message }); }
};

exports.createActivity = async (req, res) => {
  try {
    const activity = new Activity({ ...req.body, userId: req.user.id });
    await activity.save();
    res.status(201).json(activity);
  } catch (error) { res.status(400).json({ message: error.message }); }
};

exports.getLeadActivities = async (req, res) => {
  try {
    const activities = await Activity.find({ leadId: req.params.id }).populate('userId', 'name').sort('-createdAt');
    res.json(activities);
  } catch (error) { res.status(500).json({ message: error.message }); }
};