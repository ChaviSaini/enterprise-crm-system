import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';
import { LogOut, Bell, Search } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Navbar() {
  const { logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Generate title from path
  const getPageTitle = () => {
    if (location.pathname === '/') return 'Dashboard Overview';
    const path = location.pathname.split('/')[1];
    return path.charAt(0).toUpperCase() + path.slice(1);
  };

  return (
    <header className="h-20 glass-panel border-x-0 border-t-0 border-b border-white/10 flex justify-between items-center px-8 z-10 shrink-0">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">{getPageTitle()}</h1>
        <p className="text-xs text-slate-400 mt-1">Welcome back to your workspace</p>
      </div>

      <div className="flex items-center gap-6">
        <div className="relative hidden md:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search CRM..." 
            className="glass-input pl-10 pr-4 py-2 rounded-full text-sm w-64 focus:w-72 transition-all duration-300"
          />
        </div>

        <button className="relative p-2 text-slate-300 hover:text-white transition-colors">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-fuchsia-500 rounded-full shadow-[0_0_8px_rgba(192,38,211,0.8)]" />
        </button>

        <div className="h-8 w-px bg-white/10 mx-2" />

        <motion.button 
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleLogout} 
          className="flex items-center gap-2 bg-white/5 hover:bg-red-500/20 text-slate-300 hover:text-red-400 border border-white/10 hover:border-red-500/30 px-4 py-2 rounded-lg text-sm font-medium transition-all cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </motion.button>
      </div>
    </header>
  );
}