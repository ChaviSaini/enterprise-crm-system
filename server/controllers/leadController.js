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