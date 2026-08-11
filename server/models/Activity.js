const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema({
  leadId: { type: mongoose.Schema.Types.ObjectId, ref: 'Lead' },
  customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer' },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  type: { type: String, enum: ['Email', 'Call', 'Meeting', 'Note'], required: true },
  subject: { type: String, required: true },
  description: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Activity', activitySchema);
