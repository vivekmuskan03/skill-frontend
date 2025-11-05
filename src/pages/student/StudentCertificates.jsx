import { useEffect, useState } from 'react';
import { api } from '../../lib/api.js';

export default function StudentCertificates(){
  const [certs,setCerts]=useState([]);
  useEffect(()=>{ (async()=>{ const c=await api.get('/certificates'); setCerts(c.certificates); })(); },[]);
  const upload = async (e)=>{ const f=e.target.files?.[0]; if(!f) return; const r=await api.upload('/certificates', f); setCerts(s=>[r.certificate,...s]); };
  const extract = async ()=>{ const r=await api.post('/certificates/extract', {}); alert('Skills updated'); };
  const remove= async (id)=>{ await api.del('/certificates/'+id); setCerts(s=>s.filter(x=>x._id!==id)); };
  return (
    <div>
      <h2>Certificates</h2>
      <div className="card">
        <input type="file" onChange={upload} />
        <button onClick={extract} style={{marginLeft:8}}>Extract Skills</button>
      </div>
      <ul style={{marginTop:12}}>
        {certs.map(c=> <li key={c._id}>{c.originalName} <button style={{marginLeft:8}} onClick={()=>remove(c._id)}>Delete</button></li>)}
      </ul>
    </div>
  );
}


