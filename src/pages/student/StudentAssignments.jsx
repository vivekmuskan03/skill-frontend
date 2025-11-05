import { useEffect, useState } from 'react';
import { api } from '../../lib/api.js';

export default function StudentAssignments(){
  const [assignments,setAssignments]=useState([]);
  useEffect(()=>{ (async()=>{ const a=await api.get('/students/assignments'); setAssignments(a.assignments); })(); },[]);
  return (
    <div>
      <h2>Assignments</h2>
      <ul style={{listStyle:'none',padding:0}}>
        {assignments.map(a=> (
          <li key={a._id} className="card" style={{marginBottom:10}}>
            <div style={{fontWeight:600}}>{a.title} <span style={{fontWeight:400,color:'#555'}}>• {a.subject}</span></div>
            <div style={{fontSize:12,color:'#555'}}>Due: {new Date(a.dueDate).toLocaleDateString()}</div>
            <AssignmentSubmit assignmentId={a._id} />
          </li>
        ))}
      </ul>
    </div>
  );
}

function AssignmentSubmit({ assignmentId }){
  const [status,setStatus]=useState(null);
  const [text,setText]=useState('');
  const [file,setFile]=useState(null);
  const [message,setMessage]=useState('');
  const [marks,setMarks]=useState(null);
  const load = async()=>{ try{ const r=await api.get('/students/submissions'); const mine=(r.submissions||[]).find(s=>s.assignment?._id===assignmentId); if(mine){ setStatus('submitted'); setMarks(mine.marks ?? null); setMessage(mine.feedback||''); } else setStatus('not_submitted'); }catch{} };
  useEffect(()=>{ load(); },[]);
  const submit = async()=>{ const form=new FormData(); if(file) form.append('file',file); if(text && !file) form.append('text',text); await fetch((import.meta.env.VITE_API_BASE||'http://localhost:5000/api')+`/assignments/${assignmentId}/submit`, { method:'POST', body:form, credentials:'include' }); setText(''); setFile(null); load(); };
  return (
    <div style={{marginTop:8}}>
      {status==='submitted' ? (
        <div style={{fontSize:14}}><span style={{color:'#16a34a'}}>Submitted</span>{marks!=null?` • Marks: ${marks}`:''}{message?` • ${message}`:''}</div>
      ) : (
        <div style={{display:'flex',flexDirection:'column',gap:8}}>
          <textarea placeholder="Write your answer (optional if attaching file)" value={text} onChange={e=>setText(e.target.value)} rows={3} />
          <input type="file" accept=".pdf,.jpg,.jpeg,.png,.webp" onChange={e=>setFile(e.target.files?.[0]||null)} />
          <button onClick={submit}>Submit</button>
        </div>
      )}
    </div>
  );
}


