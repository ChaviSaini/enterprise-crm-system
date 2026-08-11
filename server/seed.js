const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Lead = require('./models/Lead');
const Customer = require('./models/Customer');
const Activity = require('./models/Activity');
const User = require('./models/User');

dotenv.config();

mongoose.connect(process.env.MONGO_URI).then(async () => {
  console.log('MongoDB Connected for Seeding');
  
  // Clear existing
  await Lead.deleteMany();
  await Customer.deleteMany();
  await Activity.deleteMany();

  // Find admin user
  const adminUser = await User.findOne({ email: 'admin@crm.com' });
  const userId = adminUser ? adminUser._id : null;

  const leads = [
    { name: 'Rohan Sharma', email: 'rohan@techcorp.in', phone: '9876543210', company: 'TechCorp India', dealStage: 'Qualified', dealValue: 500000, assignedTo: userId },
    { name: 'Priya Patel', email: 'priya@innovate.in', phone: '9988776655', company: 'Innovate Solutions', dealStage: 'New', dealValue: 250000, assignedTo: userId },
    { name: 'Amit Singh', email: 'amit@buildit.in', phone: '9123456789', company: 'BuildIt Pvt Ltd', dealStage: 'Won', dealValue: 850000, assignedTo: userId },
  ];
  const createdLeads = await Lead.insertMany(leads);

  const customers = [
    { name: 'Neha Gupta', email: 'neha@enterprise.in', phone: '9001112222', company: 'Enterprise Ltd', assignedTo: userId },
    { name: 'Vikram Joshi', email: 'vikram@startup.in', phone: '9445556666', company: 'Startup Network', assignedTo: userId },
  ];
  const createdCustomers = await Customer.insertMany(customers);

  const activities = [
    { type: 'Call', subject: 'Initial Consultation', description: 'Discussed project requirements for Q3.', leadId: createdLeads[0]._id, userId },
    { type: 'Email', subject: 'Follow up on proposal', description: 'Sent the finalized contract draft for review.', leadId: createdLeads[2]._id, userId },
    { type: 'Meeting', subject: 'Quarterly Review', description: 'Met with Neha to discuss next quarter roadmap.', customerId: createdCustomers[0]._id, userId },
  ];
  await Activity.insertMany(activities);

  console.log('Dummy Data seeded successfully!');
  process.exit();
}).catch(err => {
  console.error('Seeding failed:', err);
  process.exit(1);
});
