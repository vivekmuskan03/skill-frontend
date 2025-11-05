import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../../lib/api.js';

export default function AdminStudentDetail(){
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(()=>{
    (async ()=>{
      try{
        const r = await api.get('/admin/students/' + id);
        setData(r);
      }catch(e){
        setData(null);
      }finally{ setLoading(false); }
    })();
  },[id]);

  if(loading) return <div style={{padding:24}}>Loading...</div>;
  if(!data) return <div style={{padding:24}}>Student not found.</div>;

  const { student, certificates, skillProfile, marksBySubject } = data;

  return (
    <div style={{padding:24}}>
      <h2>Student: {student.name} — {student.registrationNumber}</h2>
      <div style={{display:'grid',gridTemplateColumns:'1fr 360px',gap:16,marginTop:12}}>
        <div>
          <div className="card">
            <h3>Profile</h3>
            <div><strong>Name:</strong> {student.name}</div>
            <div><strong>Registration:</strong> {student.registrationNumber}</div>
            <div><strong>Course / Branch:</strong> {student.course} / {student.branch}</div>
            <div><strong>Section:</strong> {student.section}</div>
            <div><strong>Email:</strong> {student.email}</div>
            <div><strong>Phone:</strong> {student.phone}</div>
          </div>

          <div className="card" style={{marginTop:12}}>
            <h3>Certificates</h3>
            {certificates.length===0 ? <div className="muted">No certificates uploaded.</div> : (
              <ul>
                {certificates.map(c=> (
                  <li key={c._id} style={{marginBottom:8}}>
                    {c.originalName} • {new Date(c.createdAt).toLocaleDateString()} • {c.mimeType}
                    {c.filePath ? <button style={{marginLeft:8}} className="btn btn-secondary" onClick={async ()=>{
                      try{
                        const BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5000/api';
                        const res = await fetch(`${BASE}/certificates/${c._id}/download`, { credentials: 'include' });
                        if(!res.ok){
                          const err = await res.json().catch(()=>({message:'Failed'}));
                          alert(err.message || 'Download failed');
                          return;
                        }
                        const blob = await res.blob();
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = c.originalName || 'certificate';
                        document.body.appendChild(a);
                        a.click();
                        a.remove();
                        URL.revokeObjectURL(url);
                      }catch(e){ alert('Download failed'); }
                    }}>Download</button> : null}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="card" style={{marginTop:12}}>
            <h3>Skills</h3>
            {(!skillProfile || (skillProfile.skills||[]).length===0) ? <div className="muted">No skills available.</div> : (
              <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
                {skillProfile.skills.map((s,idx)=> <div key={idx} className="chip">{s}</div>)}
              </div>
            )}
            {skillProfile?.summary ? <div style={{marginTop:8}}>{skillProfile.summary}</div> : null}
          </div>
        </div>

        <div>
          <div className="card">
            <h3>Subject Performance</h3>
            {(!marksBySubject || marksBySubject.length===0) ? <div className="muted">No marks available.</div> : (
              <div>
                {marksBySubject.map((m, i)=> (
                  <div key={i} style={{marginBottom:12}}>
                    <div style={{display:'flex',justifyContent:'space-between'}}><strong>{m.subject}</strong><span>{m.avg !== null ? m.avg.toFixed(1) : '—'}</span></div>
                    <div style={{height:10,background:'#f1f5f9',borderRadius:6,overflow:'hidden',marginTop:6}}>
                      <div style={{width: `${m.avg ? Math.min(100, (m.avg/100)*100) : 0}%`, height:'100%', background:'#3b82f6'}} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card" style={{marginTop:12}}>
            <h3>Submissions</h3>
            {(!marksBySubject || marksBySubject.length===0) ? <div className="muted">No submissions yet.</div> : (
              <div>
                {marksBySubject.map((m, idx)=> (
                  <div key={idx} style={{marginBottom:10}}>
                    <div style={{fontWeight:700}}>{m.subject}</div>
                    <ul>
                      {m.submissions.map((s,si)=> (
                        <li key={si}>{s.assignmentTitle} — Marks: {s.marks ?? 'Not graded'} — {s.submittedAt ? new Date(s.submittedAt).toLocaleString() : ''}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
