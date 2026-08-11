import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../services/api';

export default function LeadDetail() {
  const { id } = useParams();
  const [lead, setLead] = useState(null);
  const [activities, setActivities] = useState([]);
  const [stage, setStage] = useState('');

  const fetchLead = () => {
    api.get(`/leads/${id}`).then(res => {
      setLead(res.data);
      setStage(res.data.dealStage);
    });
    api.get(`/activities/lead/${id}`).then(res => setActivities(res.data));
  };

  useEffect(() => {
    fetchLead();
  }, [id]);

  const updateStage = async () => {
    await api.put(`/leads/${id}/stage`, { stage });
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