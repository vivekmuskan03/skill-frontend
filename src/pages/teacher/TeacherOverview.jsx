import { useEffect, useState } from 'react';
import { api } from '../../lib/api.js';

export default function TeacherOverview(){
  const [assignments,setAssignments]=useState([]);
  useEffect(()=>{ (async()=>{ try{ const r=await api.get('/teachers/assignments'); setAssignments(r.assignments.slice(0,5)); }catch{}})(); },[]);
  return (
    <div>
      <h2>Overview</h2>
      <div className="card">
        <h3>Recent Assignments</h3>
        <ul>{assignments.map(a=> <li key={a._id}>{a.title} • {a.subject}</li>)}</ul>
      </div>
    </div>
  );
}


