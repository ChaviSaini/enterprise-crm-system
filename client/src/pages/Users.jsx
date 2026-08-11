import { useEffect, useState } from 'react';
import api from '../services/api';
import { ShieldCheck } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Users() {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    api.get('/users').then(res => setUsers(res.data)).catch(err => console.error(err));
  }, []);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-panel p-6 rounded-2xl"
    >
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-white flex items-center gap-2">
          <ShieldCheck className="w-6 h-6 text-amber-400" />
          Team Members
        </h2>
        <p className="text-sm text-slate-400 mt-1">Manage system access and roles.</p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-white/5 border-b border-white/10 text-slate-300 text-sm uppercase tracking-wider">
              <th className="p-4 rounded-tl-xl font-medium">Name</th>
              <th className="p-4 font-medium">Email</th>
              <th className="p-4 rounded-tr-xl font-medium">Role</th>
            </tr>
          </thead>
          <tbody>
            {users.length === 0 ? (
              <tr>
                <td colSpan="3" className="p-8 text-center text-slate-500 border-b border-white/5">
                  No users found.
                </td>
              </tr>
            ) : (
              users.map((u, idx) => (
                <tr key={u._id || idx} className="hover:bg-white/5 transition-colors border-b border-white/5 text-sm text-slate-300">
                  <td className="p-4 font-medium text-white flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 flex items-center justify-center text-white font-bold text-xs">
                      {u.name?.charAt(0).toUpperCase()}
                    </div>
                    {u.name}
                  </td>
                  <td className="p-4 text-slate-400">{u.email}</td>
                  <td className="p-4">
                    <span className={`py-1 px-3 rounded-full text-xs font-bold border ${u.role === 'admin' ? 'bg-amber-500/20 text-amber-300 border-amber-500/30' : 'bg-slate-500/20 text-slate-300 border-slate-500/30'}`}>
                      {u.role.toUpperCase()}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}