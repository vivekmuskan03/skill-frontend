import { useEffect, useState } from 'react';
import { api } from '../../lib/api.js';

export default function AdminStudents(){
  const [students,setStudents]=useState([]);
  useEffect(()=>{ (async()=>{ try{ const r=await api.get('/directory/students?section='); setStudents(r.students||[]); }catch{}})(); },[]);
  return (
    <div>
      <h2>Students</h2>
      <div className="card">
        <ul>{students.map(s=> <li key={s._id}>{s.name} • {s.registrationNumber} • {s.section}</li>)}</ul>
      </div>
    </div>
  );
}


