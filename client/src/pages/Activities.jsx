import { useEffect, useState } from 'react';
import api from '../services/api';
import { Activity, Clock } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Activities() {
  const [activities, setActivities] = useState([]);

  useEffect(() => {
    api.get('/activities').then(res => setActivities(res.data)).catch(() => setActivities([]));
  }, []);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-panel p-6 rounded-2xl"
    >
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-white flex items-center gap-2">
          <Activity className="w-6 h-6 text-emerald-400" />
          Activity Log
        </h2>
        <p className="text-sm text-slate-400 mt-1">Recent actions and interactions across the CRM.</p>
      </div>

      <div className="space-y-4">
        {activities.length === 0 ? (
          <div className="p-8 text-center text-slate-500 border border-dashed border-white/10 rounded-xl">
            No recent activities found.
          </div>
        ) : (
          activities.map((act, idx) => (
            <div key={act._id || idx} className="p-5 bg-white/5 rounded-xl border border-white/5 hover:bg-white/10 transition-colors flex gap-4">
              <div className="mt-1">
                <div className="w-10 h-10 rounded-full bg-emerald-500/20 flex items-center justify-center border border-emerald-500/30">
                  <Clock className="w-5 h-5 text-emerald-400" />
                </div>
              </div>
              <div className="flex-1">
                <h4 className="text-white font-medium mb-1">{act.type} - {act.subject}</h4>
                <p className="text-sm text-slate-400">{act.description}</p>
                <div className="text-xs text-slate-500 mt-2 flex items-center gap-2">
                  <span>{new Date(act.createdAt).toLocaleString()}</span>
                  <span>•</span>
                  <span>by {act.userId?.name || 'System'}</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </motion.div>
  );
}