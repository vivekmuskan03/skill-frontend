import { useEffect, useState } from 'react';
import { api } from '../../lib/api.js';

export default function StudentSkills(){
  const [skills,setSkills]=useState({ skills:[], summary:'', jobSuggestions:[] });
  useEffect(()=>{ (async()=>{ const r=await api.get('/students/skills'); setSkills(r.skillProfile||{skills:[],summary:'',jobSuggestions:[]}); })(); },[]);
  const download = async ()=>{
    const res = await fetch((import.meta.env.VITE_API_BASE || 'http://localhost:5000/api') + '/resume/generate', { method:'POST', credentials:'include' });
    const blob = await res.blob(); const url = URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download='resume.pdf'; a.click(); URL.revokeObjectURL(url);
  };
  return (
    <div>
      <h2>Skills & Resume</h2>
      <div className="card">
        <p>{skills.summary}</p>
        <p><b>Skills:</b> {(skills.skills||[]).join(', ')}</p>
        <p><b>Jobs:</b> {(skills.jobSuggestions||[]).join(', ')}</p>
        <button onClick={download}>Download Resume (PDF)</button>
      </div>
    </div>
  );
}


