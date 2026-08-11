import { useEffect, useState } from 'react';
import api from '../services/api';
import { Users } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Customers() {
  const [customers, setCustomers] = useState([]);

  useEffect(() => {
    api.get('/customers').then(res => setCustomers(res.data)).catch(() => setCustomers([]));
  }, []);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-panel p-6 rounded-2xl"
    >
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-white flex items-center gap-2">
          <Users className="w-6 h-6 text-fuchsia-400" />
          Customers
        </h2>
        <p className="text-sm text-slate-400 mt-1">Manage your active customer relationships.</p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-white/5 border-b border-white/10 text-slate-300 text-sm uppercase tracking-wider">
              <th className="p-4 rounded-tl-xl font-medium">Name</th>
              <th className="p-4 font-medium">Company</th>
              <th className="p-4 rounded-tr-xl font-medium">Email</th>
            </tr>
          </thead>
          <tbody>
            {customers.length === 0 ? (
              <tr>
                <td colSpan="3" className="p-8 text-center text-slate-500 border-b border-white/5">
                  No customers found.
                </td>
              </tr>
            ) : (
              customers.map((c, idx) => (
                <tr key={c._id || idx} className="hover:bg-white/5 transition-colors border-b border-white/5 text-sm text-slate-300">
                  <td className="p-4 font-medium text-white">{c.name}</td>
                  <td className="p-4">{c.company}</td>
                  <td className="p-4 text-slate-400">{c.email}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}