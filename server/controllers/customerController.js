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