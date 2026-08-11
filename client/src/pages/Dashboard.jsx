import { useEffect, useState } from 'react';
import api from '../services/api';
import { Users, Target, Briefcase, IndianRupee, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Dashboard() {
  const [data, setData] = useState(null);

  useEffect(() => {
    // Fetch data, or set defaults if API fails
    api.get('/dashboard').then(res => setData(res.data)).catch(() => {
      setData({
        totalLeads: 0,
        qualifiedLeads: 0,
        wonDeals: 0,
        totalSales: 0,
        pipeline: {}
      });
    });
  }, []);

  if (!data) return (
    <div className="flex items-center justify-center h-full">
      <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
    </div>
  );

  const statCards = [
    { title: "Total Leads", value: data.totalLeads, icon: <Users className="w-6 h-6 text-indigo-400" />, gradient: "from-indigo-500/20 to-transparent" },
    { title: "Qualified Leads", value: data.qualifiedLeads, icon: <Target className="w-6 h-6 text-fuchsia-400" />, gradient: "from-fuchsia-500/20 to-transparent" },
    { title: "Won Deals", value: data.wonDeals, icon: <Briefcase className="w-6 h-6 text-emerald-400" />, gradient: "from-emerald-500/20 to-transparent" },
    { title: "Total Sales", value: `₹${data.totalSales}`, icon: <IndianRupee className="w-6 h-6 text-amber-400" />, gradient: "from-amber-500/20 to-transparent" },
  ];

  return (
    <div className="space-y-6">
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, idx) => (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            key={idx} 
            className="glass-panel p-6 rounded-2xl relative overflow-hidden group"
          >
            {/* Background gradient block */}
            <div className={`absolute inset-0 bg-gradient-to-br ${stat.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />
            
            <div className="relative z-10 flex justify-between items-start">
              <div>
                <p className="text-slate-400 font-medium text-sm mb-1">{stat.title}</p>
                <h3 className="text-3xl font-bold text-white tracking-tight">{stat.value}</h3>
              </div>
              <div className="p-3 bg-white/5 rounded-xl border border-white/10">
                {stat.icon}
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="glass-panel p-6 rounded-2xl"
      >
        <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
          <Target className="w-5 h-5 text-fuchsia-400" />
          Sales Pipeline
        </h3>
        
        {Object.keys(data.pipeline).length === 0 ? (
          <div className="text-center py-10 text-slate-500 bg-white/5 rounded-xl border border-white/5 border-dashed">
            No pipeline data available yet. Add some leads to get started!
          </div>
        ) : (
          <div className="space-y-4">
            {Object.entries(data.pipeline).map(([stage, count], idx) => (
              <div key={stage} className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/5 hover:bg-white/10 transition-colors">
                <span className="font-medium text-slate-300">{stage}</span>
                <span className="bg-indigo-500/20 text-indigo-300 py-1 px-4 rounded-full text-sm font-bold border border-indigo-500/30">
                  {count}
                </span>
              </div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}