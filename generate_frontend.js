const fs = require('fs');
const path = require('path');

const clientSrc = path.join(__dirname, 'client', 'src');
const dirs = ['components', 'pages', 'layouts', 'services', 'context', 'routes'];

dirs.forEach(dir => {
  fs.mkdirSync(path.join(clientSrc, dir), { recursive: true });
});

const files = {
  'services/api.js': `
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = \`Bearer \${token}\`;
  }
  return config;
});

export default api;
  `,
  'context/AuthContext.jsx': `
import { createContext, useState, useEffect } from 'react';
import api from '../services/api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) setUser(JSON.parse(storedUser));
  }, []);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data));
    setUser(data);
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
  `,
  'components/Sidebar.jsx': `
import { Link } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

export default function Sidebar() {
  const { user } = useContext(AuthContext);
  return (
    <div className="w-64 bg-gray-900 text-white min-h-screen p-4">
      <h2 className="text-2xl font-bold mb-6">CRM System</h2>
      <ul>
        <li className="mb-4"><Link to="/" className="hover:text-gray-300">Dashboard</Link></li>
        <li className="mb-4"><Link to="/leads" className="hover:text-gray-300">Leads</Link></li>
        <li className="mb-4"><Link to="/customers" className="hover:text-gray-300">Customers</Link></li>
        <li className="mb-4"><Link to="/activities" className="hover:text-gray-300">Activities</Link></li>
        {user?.role === 'admin' && (
          <li className="mb-4"><Link to="/users" className="hover:text-gray-300">Users</Link></li>
        )}
      </ul>
    </div>
  );
}
  `,
  'components/Navbar.jsx': `
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function Navbar() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="bg-white shadow p-4 flex justify-between items-center">
      <h1 className="text-xl font-semibold">Dashboard</h1>
      <div className="flex items-center gap-4">
        <span>{user?.name} ({user?.role})</span>
        <button onClick={handleLogout} className="bg-red-500 text-white px-3 py-1 rounded">Logout</button>
      </div>
    </div>
  );
}
  `,
  'layouts/MainLayout.jsx': `
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import { Outlet, Navigate } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

export default function MainLayout() {
  const { user } = useContext(AuthContext);

  if (!user) return <Navigate to="/login" />;

  return (
    <div className="flex bg-gray-100 min-h-screen">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Navbar />
        <div className="p-6 overflow-auto">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
  `,
  'pages/Login.jsx': `
import { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      alert('Login failed');
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <div className="bg-white p-8 rounded shadow-md w-96">
        <h2 className="text-2xl font-bold mb-6 text-center">Login to CRM</h2>
        <form onSubmit={handleSubmit}>
          <input className="w-full border p-2 mb-4 rounded" type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} required />
          <input className="w-full border p-2 mb-6 rounded" type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} required />
          <button className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700">Login</button>
        </form>
      </div>
    </div>
  );
}
  `,
  'pages/Dashboard.jsx': `
import { useEffect, useState } from 'react';
import api from '../services/api';

export default function Dashboard() {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get('/dashboard').then(res => setData(res.data));
  }, []);

  if (!data) return <div>Loading...</div>;

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Dashboard</h2>
      <div className="grid grid-cols-4 gap-6 mb-6">
        <div className="bg-white p-6 rounded shadow">
          <h3 className="text-gray-500">Total Leads</h3>
          <p className="text-3xl font-bold">{data.totalLeads}</p>
        </div>
        <div className="bg-white p-6 rounded shadow">
          <h3 className="text-gray-500">Qualified Leads</h3>
          <p className="text-3xl font-bold">{data.qualifiedLeads}</p>
        </div>
        <div className="bg-white p-6 rounded shadow">
          <h3 className="text-gray-500">Won Deals</h3>
          <p className="text-3xl font-bold">{data.wonDeals}</p>
        </div>
        <div className="bg-white p-6 rounded shadow">
          <h3 className="text-gray-500">Total Sales</h3>
          <p className="text-3xl font-bold">₹{data.totalSales}</p>
        </div>
      </div>
      <div className="bg-white p-6 rounded shadow">
        <h3 className="text-xl font-bold mb-4">Pipeline</h3>
        <ul>
          {Object.entries(data.pipeline).map(([stage, count]) => (
            <li key={stage} className="flex justify-between border-b py-2">
              <span>{stage}</span>
              <span className="font-bold">{count}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
  `,
  'pages/Leads.jsx': `
import { useEffect, useState } from 'react';
import api from '../services/api';
import { Link } from 'react-router-dom';

export default function Leads() {
  const [leads, setLeads] = useState([]);

  useEffect(() => {
    api.get('/leads').then(res => setLeads(res.data));
  }, []);

  return (
    <div className="bg-white p-6 rounded shadow">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold">Leads</h2>
        <button className="bg-blue-600 text-white px-4 py-2 rounded">Add Lead</button>
      </div>
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-gray-100">
            <th className="p-3 border-b">Name</th>
            <th className="p-3 border-b">Company</th>
            <th className="p-3 border-b">Stage</th>
            <th className="p-3 border-b">Value</th>
            <th className="p-3 border-b">Actions</th>
          </tr>
        </thead>
        <tbody>
          {leads.map(lead => (
            <tr key={lead._id} className="hover:bg-gray-50">
              <td className="p-3 border-b">{lead.name}</td>
              <td className="p-3 border-b">{lead.company}</td>
              <td className="p-3 border-b">{lead.dealStage}</td>
              <td className="p-3 border-b">₹{lead.dealValue}</td>
              <td className="p-3 border-b">
                <Link to={\`/leads/\${lead._id}\`} className="text-blue-500 hover:underline">View</Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
  `,
  'pages/LeadDetail.jsx': `
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../services/api';

export default function LeadDetail() {
  const { id } = useParams();
  const [lead, setLead] = useState(null);
  const [activities, setActivities] = useState([]);
  const [stage, setStage] = useState('');

  const fetchLead = () => {
    api.get(\`/leads/\${id}\`).then(res => {
      setLead(res.data);
      setStage(res.data.dealStage);
    });
    api.get(\`/activities/lead/\${id}\`).then(res => setActivities(res.data));
  };

  useEffect(() => {
    fetchLead();
  }, [id]);

  const updateStage = async () => {
    await api.put(\`/leads/\${id}/stage\`, { stage });
    fetchLead();
  };

  if (!lead) return <div>Loading...</div>;

  return (
    <div className="grid grid-cols-3 gap-6">
      <div className="col-span-2 bg-white p-6 rounded shadow">
        <h2 className="text-3xl font-bold mb-2">{lead.name}</h2>
        <p className="text-gray-600 mb-4">{lead.company} | {lead.email} | {lead.phone}</p>
        <div className="mb-4">
          <p><strong>Value:</strong> ₹{lead.dealValue}</p>
          <p><strong>Stage:</strong> {lead.dealStage}</p>
        </div>
        <div className="flex gap-2 items-center mb-6">
          <select value={stage} onChange={e => setStage(e.target.value)} className="border p-2 rounded">
            {['New', 'Contacted', 'Qualified', 'Proposal', 'Won', 'Lost'].map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <button onClick={updateStage} className="bg-green-600 text-white px-4 py-2 rounded">Change Stage</button>
        </div>
        
        <h3 className="text-xl font-bold mb-4">Activity History</h3>
        <ul>
          {activities.map(act => (
            <li key={act._id} className="border-b py-3">
              <div className="font-semibold">{act.type} - {act.subject}</div>
              <div className="text-gray-500 text-sm">{new Date(act.createdAt).toLocaleDateString()} by {act.userId?.name}</div>
              <p className="mt-1">{act.description}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
  `,
  'pages/Customers.jsx': `
import { useEffect, useState } from 'react';
import api from '../services/api';

export default function Customers() {
  const [customers, setCustomers] = useState([]);

  useEffect(() => {
    api.get('/customers').then(res => setCustomers(res.data));
  }, []);

  return (
    <div className="bg-white p-6 rounded shadow">
      <h2 className="text-2xl font-bold mb-4">Customers</h2>
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-gray-100">
            <th className="p-3 border-b">Name</th>
            <th className="p-3 border-b">Company</th>
            <th className="p-3 border-b">Email</th>
          </tr>
        </thead>
        <tbody>
          {customers.map(c => (
            <tr key={c._id} className="hover:bg-gray-50">
              <td className="p-3 border-b">{c.name}</td>
              <td className="p-3 border-b">{c.company}</td>
              <td className="p-3 border-b">{c.email}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
  `,
  'pages/Activities.jsx': `
import { useEffect, useState } from 'react';
import api from '../services/api';

export default function Activities() {
  const [activities, setActivities] = useState([]);

  useEffect(() => {
    api.get('/activities').then(res => setActivities(res.data));
  }, []);

  return (
    <div className="bg-white p-6 rounded shadow">
      <h2 className="text-2xl font-bold mb-4">All Activities</h2>
      <ul>
        {activities.map(act => (
          <li key={act._id} className="border-b py-3">
            <div className="font-semibold">{act.type} - {act.subject}</div>
            <div className="text-gray-500 text-sm">{new Date(act.createdAt).toLocaleDateString()} by {act.userId?.name}</div>
            <p className="mt-1">{act.description}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
  `,
  'pages/Users.jsx': `
import { useEffect, useState } from 'react';
import api from '../services/api';

export default function Users() {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    api.get('/users').then(res => setUsers(res.data)).catch(err => console.error(err));
  }, []);

  return (
    <div className="bg-white p-6 rounded shadow">
      <h2 className="text-2xl font-bold mb-4">Users</h2>
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-gray-100">
            <th className="p-3 border-b">Name</th>
            <th className="p-3 border-b">Email</th>
            <th className="p-3 border-b">Role</th>
          </tr>
        </thead>
        <tbody>
          {users.map(u => (
            <tr key={u._id} className="hover:bg-gray-50">
              <td className="p-3 border-b">{u.name}</td>
              <td className="p-3 border-b">{u.email}</td>
              <td className="p-3 border-b">{u.role}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
  `,
  'App.jsx': `
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import MainLayout from './layouts/MainLayout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Leads from './pages/Leads';
import LeadDetail from './pages/LeadDetail';
import Customers from './pages/Customers';
import Activities from './pages/Activities';
import Users from './pages/Users';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<MainLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="leads" element={<Leads />} />
            <Route path="leads/:id" element={<LeadDetail />} />
            <Route path="customers" element={<Customers />} />
            <Route path="activities" element={<Activities />} />
            <Route path="users" element={<Users />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
export default App;
  `,
  'main.jsx': `
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
  `
};

for (const [file, content] of Object.entries(files)) {
  fs.writeFileSync(path.join(clientSrc, file), content.trim());
}

// Ensure tailwind is installed and configured since the code uses Tailwind classes
console.log('Frontend generated. Remember to install and configure TailwindCSS if needed.');
