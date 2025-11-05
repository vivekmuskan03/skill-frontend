import { useEffect, useState } from 'react';
import { api } from '../../lib/api.js';

export default function StudentOverview(){
  const [me,setMe]=useState(null);
  const [assignments,setAssignments]=useState([]);
  useEffect(()=>{ (async()=>{ try{ const m=await api.get('/auth/me'); setMe(m.user); const a=await api.get('/students/assignments'); setAssignments(a.assignments.slice(0,5)); }catch{}})(); },[]);
  return (
    <div>
      <h2>Overview</h2>
      {me && <p>Welcome back, {me.name} ({me.registrationNumber})</p>}
      <div className="row">
        <div className="col card"><h3>Upcoming Assignments</h3><ul>{assignments.map(a=> <li key={a._id}>{a.title} • {new Date(a.dueDate).toLocaleDateString()}</li>)}</ul></div>
      </div>
    </div>
  );
}


