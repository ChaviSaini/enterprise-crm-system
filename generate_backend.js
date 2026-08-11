const fs = require('fs');
const path = require('path');

const controllers = {
  'leadController.js': `
const Lead = require('../models/Lead');
const Customer = require('../models/Customer');

exports.getLeads = async (req, res) => {
  try {
    const leads = req.user.role === 'admin' ? await Lead.find().populate('assignedTo', 'name email') : await Lead.find({ assignedTo: req.user.id }).populate('assignedTo', 'name email');
    res.json(leads);
  } catch (error) { res.status(500).json({ message: error.message }); }
};

exports.getLeadById = async (req, res) => {
  try {
    const lead = await Lead.findById(req.params.id).populate('assignedTo', 'name email');
    if (!lead) return res.status(404).json({ message: 'Lead not found' });
    res.json(lead);
  } catch (error) { res.status(500).json({ message: error.message }); }
};

exports.createLead = async (req, res) => {
  try {
    const lead = new Lead({ ...req.body, assignedTo: req.user.role === 'admin' ? req.body.assignedTo || req.user.id : req.user.id });
    await lead.save();
    res.status(201).json(lead);
  } catch (error) { res.status(400).json({ message: error.message }); }
};

exports.updateLead = async (req, res) => {
  try {
    const lead = await Lead.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(lead);
  } catch (error) { res.status(400).json({ message: error.message }); }
};

exports.deleteLead = async (req, res) => {
  try {
    await Lead.findByIdAndDelete(req.params.id);
    res.json({ message: 'Lead removed' });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

exports.updateStage = async (req, res) => {
  try {
    const lead = await Lead.findById(req.params.id);
    if (!lead) return res.status(404).json({ message: 'Lead not found' });
    lead.dealStage = req.body.stage;
    if (lead.dealStage === 'Won') {
      const customer = new Customer({
        name: lead.name, email: lead.email, phone: lead.phone, company: lead.company, assignedTo: lead.assignedTo
      });
      await customer.save();
    }
    await lead.save();
    res.json(lead);
  } catch (error) { res.status(400).json({ message: error.message }); }
};
  `,
  'customerController.js': `
const Customer = require('../models/Customer');

exports.getCustomers = async (req, res) => {
  try {
    const customers = req.user.role === 'admin' ? await Customer.find().populate('assignedTo', 'name') : await Customer.find({ assignedTo: req.user.id }).populate('assignedTo', 'name');
    res.json(customers);
  } catch (error) { res.status(500).json({ message: error.message }); }
};

exports.getCustomerById = async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.id).populate('assignedTo', 'name');
    res.json(customer);
  } catch (error) { res.status(500).json({ message: error.message }); }
};

exports.createCustomer = async (req, res) => {
  try {
    const customer = new Customer({ ...req.body, assignedTo: req.user.id });
    await customer.save();
    res.status(201).json(customer);
  } catch (error) { res.status(400).json({ message: error.message }); }
};

exports.updateCustomer = async (req, res) => {
  try {
    const customer = await Customer.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(customer);
  } catch (error) { res.status(400).json({ message: error.message }); }
};

exports.deleteCustomer = async (req, res) => {
  try {
    await Customer.findByIdAndDelete(req.params.id);
    res.json({ message: 'Customer removed' });
  } catch (error) { res.status(500).json({ message: error.message }); }
};
  `,
  'activityController.js': `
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
  `,
  'dashboardController.js': `
const Lead = require('../models/Lead');

exports.getDashboardData = async (req, res) => {
  try {
    const baseQuery = req.user.role === 'admin' ? {} : { assignedTo: req.user.id };
    const totalLeads = await Lead.countDocuments(baseQuery);
    const qualifiedLeads = await Lead.countDocuments({ ...baseQuery, dealStage: 'Qualified' });
    const wonDeals = await Lead.countDocuments({ ...baseQuery, dealStage: 'Won' });
    
    const wonLeads = await Lead.find({ ...baseQuery, dealStage: 'Won' });
    const totalSales = wonLeads.reduce((acc, lead) => acc + (lead.dealValue || 0), 0);
    
    // Pipeline data
    const pipeline = await Lead.aggregate([
      { $match: baseQuery },
      { $group: { _id: '$dealStage', count: { $sum: 1 } } }
    ]);
    
    const pipelineFormat = {};
    pipeline.forEach(p => { pipelineFormat[p._id] = p.count; });
    
    res.json({ totalLeads, qualifiedLeads, wonDeals, totalSales, pipeline: pipelineFormat });
  } catch (error) { res.status(500).json({ message: error.message }); }
};
  `,
  'userController.js': `
const User = require('../models/User');

exports.getUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (error) { res.status(500).json({ message: error.message }); }
};

exports.createUser = async (req, res) => {
  try {
    const user = new User(req.body);
    await user.save();
    res.status(201).json(user);
  } catch (error) { res.status(400).json({ message: error.message }); }
};

exports.updateUser = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, req.body, { new: true }).select('-password');
    res.json(user);
  } catch (error) { res.status(400).json({ message: error.message }); }
};

exports.deleteUser = async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'User removed' });
  } catch (error) { res.status(500).json({ message: error.message }); }
};
  `
};

const routes = {
  'leads.js': `
const express = require('express');
const router = express.Router();
const { getLeads, getLeadById, createLead, updateLead, deleteLead, updateStage } = require('../controllers/leadController');
const { protect } = require('../middleware/auth');

router.route('/').get(protect, getLeads).post(protect, createLead);
router.route('/:id').get(protect, getLeadById).put(protect, updateLead).delete(protect, deleteLead);
router.put('/:id/stage', protect, updateStage);
module.exports = router;
  `,
  'customers.js': `
const express = require('express');
const router = express.Router();
const { getCustomers, getCustomerById, createCustomer, updateCustomer, deleteCustomer } = require('../controllers/customerController');
const { protect } = require('../middleware/auth');

router.route('/').get(protect, getCustomers).post(protect, createCustomer);
router.route('/:id').get(protect, getCustomerById).put(protect, updateCustomer).delete(protect, deleteCustomer);
module.exports = router;
  `,
  'activities.js': `
const express = require('express');
const router = express.Router();
const { getActivities, createActivity, getLeadActivities } = require('../controllers/activityController');
const { protect } = require('../middleware/auth');

router.route('/').get(protect, getActivities).post(protect, createActivity);
router.get('/lead/:id', protect, getLeadActivities);
module.exports = router;
  `,
  'dashboard.js': `
const express = require('express');
const router = express.Router();
const { getDashboardData } = require('../controllers/dashboardController');
const { protect } = require('../middleware/auth');

router.get('/', protect, getDashboardData);
module.exports = router;
  `,
  'users.js': `
const express = require('express');
const router = express.Router();
const { getUsers, createUser, updateUser, deleteUser } = require('../controllers/userController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');

router.use(protect);
router.use(authorize('admin'));

router.route('/').get(getUsers).post(createUser);
router.route('/:id').put(updateUser).delete(deleteUser);
module.exports = router;
  `
};

for (const [file, content] of Object.entries(controllers)) {
  fs.writeFileSync(path.join(__dirname, 'server', 'controllers', file), content.trim());
}

for (const [file, content] of Object.entries(routes)) {
  fs.writeFileSync(path.join(__dirname, 'server', 'routes', file), content.trim());
}
console.log('Backend files generated.');
