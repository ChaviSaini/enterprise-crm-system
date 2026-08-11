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