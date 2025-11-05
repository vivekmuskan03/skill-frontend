import { useEffect, useState } from 'react';
import { api } from '../../lib/api.js';

export default function StudentProfile(){
  const [me,setMe]=useState(null);
  const [email,setEmail]=useState('');
  const [phone,setPhone]=useState('');
  useEffect(()=>{ (async()=>{ const m=await api.get('/students/me'); setMe(m.user); setEmail(m.user.email||''); setPhone(m.user.phone||''); })(); },[]);
  const save = async ()=>{ await api.put('/students/me',{ email, phone }); alert('Updated'); };
  return (
    <div>
      <h2>Profile</h2>
      {me && (
        <div className="card" style={{display:'grid',gap:8,maxWidth:480}}>
          <div><b>Name:</b> {me.name}</div>
          <div><b>Reg No:</b> {me.registrationNumber}</div>
          <div><b>Course:</b> {me.course} • {me.branch} • {me.section}</div>
          <label>Email<input value={email} onChange={e=>setEmail(e.target.value)} /></label>
          <label>Phone<input value={phone} onChange={e=>setPhone(e.target.value)} /></label>
          <button onClick={save}>Save</button>
        </div>
      )}
    </div>
  );
}


