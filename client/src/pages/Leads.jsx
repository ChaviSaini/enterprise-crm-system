import { useEffect, useState } from 'react';
import api from '../services/api';
import { Link } from 'react-router-dom';
import { Plus, ChevronRight, Briefcase, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Leads() {
  const [leads, setLeads] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    name: '', email: '', phone: '', company: '', dealStage: 'New', dealValue: 0
  });

  const fetchLeads = () => {
    api.get('/leads').then(res => setLeads(res.data)).catch(() => setLeads([]));
  };

  useEffect(() => {
    fetchLeads();
  }, []);

  const handleAddLead = async (e) => {
    e.preventDefault();
    try {
      await api.post('/leads', formData);
      setShowModal(false);
      setFormData({ name: '', email: '', phone: '', company: '', dealStage: 'New', dealValue: 0 });
      fetchLeads(); // Refresh leads
    } catch (err) {
      alert('Failed to add lead');
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-panel p-6 rounded-2xl relative"
    >
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            <Briefcase className="w-6 h-6 text-indigo-400" />
            Lead Management
          </h2>
          <p className="text-sm text-slate-400 mt-1">Track and manage potential customers.</p>
        </div>
        <button 
          onClick={() => setShowModal(true)}
          className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-xl flex items-center gap-2 transition-colors shadow-lg shadow-indigo-600/20 text-sm font-medium cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Lead
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-white/5 border-b border-white/10 text-slate-300 text-sm uppercase tracking-wider">
              <th className="p-4 rounded-tl-xl font-medium">Name</th>
              <th className="p-4 font-medium">Company</th>
              <th className="p-4 font-medium">Stage</th>
              <th className="p-4 font-medium">Value</th>
              <th className="p-4 rounded-tr-xl font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {leads.length === 0 ? (
              <tr>
                <td colSpan="5" className="p-8 text-center text-slate-500 border-b border-white/5">
                  No leads found. Create one to get started.
                </td>
              </tr>
            ) : (
              leads.map((lead, idx) => (
                <tr key={lead._id || idx} className="hover:bg-white/5 transition-colors border-b border-white/5 text-sm text-slate-300">
                  <td className="p-4 font-medium text-white">{lead.name}</td>
                  <td className="p-4">{lead.company}</td>
                  <td className="p-4">
                    <span className="bg-indigo-500/20 text-indigo-300 py-1 px-3 rounded-full text-xs border border-indigo-500/30">
                      {lead.dealStage}
                    </span>
                  </td>
                  <td className="p-4 font-medium text-slate-200">₹{lead.dealValue?.toLocaleString()}</td>
                  <td className="p-4 text-right">
                    <Link to={`/leads/${lead._id}`} className="inline-flex items-center gap-1 text-indigo-400 hover:text-indigo-300 transition-colors">
                      View <ChevronRight className="w-4 h-4" />
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Add Lead Modal */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-[#0B0F19] border border-white/10 rounded-2xl p-6 w-full max-w-md shadow-2xl relative"
            >
              <button 
                onClick={() => setShowModal(false)}
                className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
              
              <h3 className="text-xl font-bold text-white mb-6">Add New Lead</h3>
              
              <form onSubmit={handleAddLead} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Name</label>
                  <input required type="text" className="glass-input w-full px-3 py-2 rounded-lg text-sm" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Email</label>
                  <input required type="email" className="glass-input w-full px-3 py-2 rounded-lg text-sm" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Phone</label>
                  <input required type="text" className="glass-input w-full px-3 py-2 rounded-lg text-sm" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Company</label>
                  <input required type="text" className="glass-input w-full px-3 py-2 rounded-lg text-sm" value={formData.company} onChange={e => setFormData({...formData, company: e.target.value})} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1">Stage</label>
                    <select className="glass-input w-full px-3 py-2 rounded-lg text-sm" value={formData.dealStage} onChange={e => setFormData({...formData, dealStage: e.target.value})}>
                      <option className="bg-[#0B0F19] text-white" value="New">New</option>
                      <option className="bg-[#0B0F19] text-white" value="Contacted">Contacted</option>
                      <option className="bg-[#0B0F19] text-white" value="Qualified">Qualified</option>
                      <option className="bg-[#0B0F19] text-white" value="Proposal">Proposal</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1">Value (₹)</label>
                    <input required type="number" className="glass-input w-full px-3 py-2 rounded-lg text-sm" value={formData.dealValue} onChange={e => setFormData({...formData, dealValue: Number(e.target.value)})} />
                  </div>
                </div>
                
                <div className="pt-4 flex justify-end gap-3 border-t border-white/5 mt-6">
                  <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/5 text-sm font-medium transition-colors cursor-pointer">
                    Cancel
                  </button>
                  <button type="submit" className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-2 rounded-lg text-sm font-medium shadow-lg shadow-indigo-600/20 transition-colors cursor-pointer">
                    Save Lead
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}