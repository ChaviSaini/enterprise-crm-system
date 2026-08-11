import { NavLink } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { LayoutDashboard, Users, UserCircle, Activity, ShieldCheck, Database } from 'lucide-react';

export default function Sidebar() {
  const { user } = useContext(AuthContext);

  const links = [
    { to: "/", icon: <LayoutDashboard className="w-5 h-5" />, text: "Dashboard" },
    { to: "/leads", icon: <UserCircle className="w-5 h-5" />, text: "Leads" },
    { to: "/customers", icon: <Users className="w-5 h-5" />, text: "Customers" },
    { to: "/activities", icon: <Activity className="w-5 h-5" />, text: "Activities" },
  ];

  if (user?.role === 'admin') {
    links.push({ to: "/users", icon: <ShieldCheck className="w-5 h-5" />, text: "Team / Users" });
  }

  return (
    <aside className="w-72 glass-panel border-y-0 border-l-0 border-r border-white/10 flex flex-col z-20 shadow-[10px_0_30px_-15px_rgba(0,0,0,0.5)]">
      <div className="p-6 flex items-center gap-3">
        <div className="w-10 h-10 bg-gradient-to-tr from-indigo-500 to-fuchsia-500 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
          <Database className="w-6 h-6 text-white" />
        </div>
        <h2 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
          Nexus CRM
        </h2>
      </div>

      <nav className="flex-1 px-4 mt-6">
        <ul className="space-y-2">
          {links.map((link, idx) => (
            <li key={idx}>
              <NavLink 
                to={link.to} 
                className={({ isActive }) => `
                  flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200
                  ${isActive 
                    ? 'bg-gradient-to-r from-indigo-500/20 to-fuchsia-500/10 text-white border border-indigo-500/30 shadow-[inset_0_0_20px_rgba(79,70,229,0.15)]' 
                    : 'text-slate-400 hover:text-white hover:bg-white/5 border border-transparent'}
                `}
              >
                {link.icon}
                <span className="font-medium text-sm">{link.text}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      
      <div className="p-6 border-t border-white/5">
        <div className="flex items-center gap-3 bg-white/5 p-3 rounded-xl border border-white/10">
          <div className="w-8 h-8 rounded-full bg-gradient-to-r from-indigo-500 to-cyan-500 flex items-center justify-center text-white font-bold text-xs">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div className="overflow-hidden">
            <p className="text-sm font-medium text-white truncate">{user?.name}</p>
            <p className="text-xs text-slate-400 uppercase tracking-wider">{user?.role}</p>
          </div>
        </div>
      </div>
    </aside>
  );
}