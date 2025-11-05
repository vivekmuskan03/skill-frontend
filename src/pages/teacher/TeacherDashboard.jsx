import { useEffect, useState } from 'react';
import { api } from '../../lib/api.js';

export default function TeacherDashboard(){
  const [assignments,setAssignments]=useState([]);
  const [form,setForm]=useState({ title:'', description:'', subject:'', dueDate:'', sections:'A' });
  const [submissions,setSubs]=useState([]);
  const [openId,setOpenId]=useState('');
  const [students,setStudents]=useState([]);
  const [peers,setPeers]=useState([]);
  const [activeStudent,setActiveStudent]=useState(null);
  const [messages,setMessages]=useState([]);
  const [msg,setMsg]=useState('');
  const [studentsList,setStudentsList]=useState([]);
  const [me, setMe] = useState(null);
  const [activeTab, setActiveTab] = useState('overview'); // overview, create, assignments, submissions, students, chat

  const load = async()=>{ const r=await api.get('/teachers/assignments'); setAssignments(r.assignments); };
  const loadStudents = async()=>{ const r=await api.get('/directory/students'); setStudents(r.students); };
  const loadPeers = async()=>{ const r=await api.get('/chat/peers'); setPeers(r.peers); };
  useEffect(()=>{ load(); (async ()=>{ try{ const r = await api.get('/auth/me'); setMe(r.user || r); }catch(e){} })(); },[]);
  // reload assignments when mascot creates one
  useEffect(()=>{
    const h = (e)=>{ load(); };
    window.addEventListener('mascot:assignment-created', h);
    return ()=> window.removeEventListener('mascot:assignment-created', h);
  },[]);

  // handle mascot missing submissions events
  useEffect(()=>{
    const h = async (e) => {
      const d = e?.detail || {};
      const { assignmentId, missing } = d;
      if (assignmentId) {
        // open the assignment details area and load students list
        setOpenId(assignmentId);
        try {
          const r = await api.get(`/teachers/assignments/${assignmentId}/students`);
          setStudentsList(r.students || []);
        } catch (err) {}
      }
      if (Array.isArray(missing) && missing.length>0) {
        const names = missing.map(s => s.name).join(', ');
        // show a compact alert to the teacher
        alert(`Students who haven't submitted: ${names}`);
      }
    };
    window.addEventListener('mascot:missing-submissions', h);
    return () => window.removeEventListener('mascot:missing-submissions', h);
  },[]);

  const create = async (e)=>{ e.preventDefault(); await api.post('/teachers/assignments', { ...form, sections: form.sections.split(',').map(s=>s.trim()) }); setForm({ title:'', description:'', subject:'', dueDate:'', sections:'A' }); load(); };
  const open = async (id)=>{ setOpenId(id); const r=await api.get(`/teachers/assignments/${id}/submissions`); setSubs(r.submissions); };
  const openStudents = async (id)=>{ setOpenId(id); const r=await api.get(`/teachers/assignments/${id}/students`); setStudentsList(r.students); };
  const openAssignment = async (id)=>{
    setOpenId(id);
    try{
      const r = await api.get(`/teachers/assignments/${id}/students`);
      setStudentsList(r.students || []);
    }catch(e){ setStudentsList([]); }
  };
  const deleteAssignment = async (id)=>{
    if(!id) return;
    if(!confirm('Delete this assignment? This will remove all submissions.')) return;
    try{
      await api.del(`/teachers/assignments/${id}`);
      await load();
      if(openId===id) { setOpenId(''); setStudentsList([]); setSubs([]); }
    }catch(e){ alert('Delete failed'); }
  };
  const grade = async (id)=>{ const marks = Number(prompt('Enter marks')); if(Number.isNaN(marks)) return; await api.post(`/teachers/submissions/${id}/grade`, { marks }); open(openId); };

  const openChat = async (student)=>{ setActiveStudent(student); const r = await api.get('/chat/' + student._id); setMessages(r.messages); };
  const send = async ()=>{ if(!activeStudent || !msg) return; const r = await api.post('/chat/' + activeStudent._id, { body: msg }); setMessages(m=>[...m, r.message]); setMsg(''); };

  return (
    <div className="student-layout" style={{padding:24}}>
      <aside className="student-sidebar card">
        <div className="sidebar-head"><strong>Teacher</strong></div>
        <ul className="sidebar-nav">
          <li className={activeTab==='overview' ? 'active' : ''} onClick={()=>setActiveTab('overview')}>Overview</li>
          <li className={activeTab==='create' ? 'active' : ''} onClick={()=>setActiveTab('create')}>Create Assignment</li>
          <li className={activeTab==='assignments' ? 'active' : ''} onClick={()=>setActiveTab('assignments')}>Your Assignments</li>
          <li className={activeTab==='submissions' ? 'active' : ''} onClick={async ()=>{ setActiveTab('submissions'); if(assignments.length===0) await load(); }}>
            Submissions
          </li>
          <li className={activeTab==='chat' ? 'active' : ''} onClick={async ()=>{ setActiveTab('chat'); if(peers.length===0) await loadPeers(); if(students.length===0) await loadStudents(); }}>Chat</li>
        </ul>
      </aside>

      <main className="student-content">
        <div className="content-inner">
          <h2>Teacher Dashboard</h2>
          {activeTab==='overview' && (
            <div className="card"><h3>Overview</h3><p>Welcome{me?`, ${me.name}`:''} — use the sidebar to manage assignments and chat with students.</p></div>
          )}

          {activeTab==='create' && (
            <div className="card">
              <h3>Create Assignment</h3>
              <form onSubmit={create} className="row">
                <input placeholder="Title" value={form.title} onChange={e=>setForm(f=>({...f,title:e.target.value}))} />
                <input placeholder="Subject" value={form.subject} onChange={e=>setForm(f=>({...f,subject:e.target.value}))} />
                <input type="date" value={form.dueDate} onChange={e=>setForm(f=>({...f,dueDate:e.target.value}))} />
                <input placeholder="Sections (comma)" value={form.sections} onChange={e=>setForm(f=>({...f,sections:e.target.value}))} />
                <input placeholder="Description" value={form.description} onChange={e=>setForm(f=>({...f,description:e.target.value}))} />
                <button type="submit">Create</button>
              </form>
            </div>
          )}

          {activeTab==='assignments' && (
            <div className="card">
              <h3>Your Assignments</h3>
              <ul>
                {assignments.map(a=> (
                  <li key={a._id} style={{marginBottom:8}}>
                    <div style={{display:'flex',alignItems:'center',gap:8}}>
                      <button className="btn btn-link" onClick={()=>openAssignment(a._id)}>{a.title}</button>
                        <div style={{marginLeft:'auto',display:'flex',gap:8}}>
                        <button onClick={()=>open(a._id)} className="btn btn-secondary">Submissions</button>
                        <button onClick={()=>deleteAssignment(a._id)} className="btn" style={{background:'#ef4444'}}>Delete</button>
                      </div>
                    </div>
                    {openId===a._id && (
                      <div style={{marginTop:8,padding:8,borderLeft:'3px solid #eef',background:'#fbfdff'}}>
                        <strong>Assignment details:</strong>
                        <div style={{marginTop:6}}>
                          {studentsList.length===0 ? (<div className="muted">No students / submissions for this assignment.</div>) : (
                            <ul>{studentsList.map(s=> (
                              <li key={s.student._id} style={{marginBottom:6}}>
                                <strong>{s.student.name}</strong> • {s.student.registrationNumber} • {s.student.section}
                                {s.submission ? <span> — Submitted • Marks: {s.submission.marks ?? '-'}</span> : <span style={{color:'#999'}}> — Not submitted</span>}
                              </li>
                            ))}</ul>
                          )}
                        </div>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {activeTab==='submissions' && (
            <div className="card">
              <h3>Submissions</h3>
              <p className="muted">View and grade submissions grouped by assignment. Click an assignment to expand its submissions.</p>
              {assignments.length===0 ? (
                <div className="muted">No assignments created yet.</div>
              ) : (
                <div style={{display:'grid',gap:12}}>
                  {assignments.map(a=> (
                    <div key={a._id} style={{border:'1px solid #eef2ff',padding:12,borderRadius:8,background:'#fff'}}>
                      <div style={{display:'flex',alignItems:'center'}}>
                        <div style={{fontWeight:700}}>{a.title}</div>
                        <div style={{marginLeft:'auto',fontSize:13,color:'#6b7280'}}>{new Date(a.dueDate).toLocaleDateString?.() || a.dueDate}</div>
                        <div style={{marginLeft:12}}>
                          <button className="btn btn-secondary" onClick={async ()=>{ try{ const r = await api.get(`/teachers/assignments/${a._id}/students`); setStudentsList(r.students || []); setOpenId(openId===a._id?'':a._id); }catch(e){ alert('Failed to load'); } }}>{openId===a._id ? 'Close' : 'Open'}</button>
                        </div>
                        <button className="btn" style={{background:'#ef4444',marginLeft:8}} onClick={()=>deleteAssignment(a._id)}>Delete</button>
                      </div>
                      {openId===a._id && (
                        <div style={{marginTop:12}}>
                          {studentsList.length===0 ? <div className="muted">No students or submissions for this assignment.</div> : (
                            <ul style={{listStyle:'none',padding:0,margin:0}}>
                              {studentsList.map(s=> (
                                <li key={s.student._id} style={{display:'flex',alignItems:'center',padding:8,borderBottom:'1px solid #f1f5f9'}}>
                                  <div style={{flex:1}}>
                                    <div style={{fontWeight:700}}>{s.student.name}</div>
                                    <div style={{fontSize:12,color:'#6b7280'}}>{s.student.registrationNumber} • {s.student.section}</div>
                                  </div>
                                  <div style={{marginLeft:12}}>
                                    {s.submission ? (
                                      <div style={{display:'flex',alignItems:'center',gap:8}}>
                                        <a href={`${import.meta.env.VITE_API_BASE || 'http://localhost:5000/api'}/assignments/submissions/${s.submission._id}/download`} target="_blank" rel="noreferrer" className="btn btn-link">Open</a>
                                        <div>Marks: {s.submission.marks ?? '-'}</div>
                                        <button className="btn btn-secondary" onClick={()=>grade(s.submission._id)}>Grade</button>
                                      </div>
                                    ) : (
                                      <div style={{color:'#9ca3af'}}>Not submitted</div>
                                    )}
                                  </div>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Students for Assignment removed: functionality merged into Submissions view */}

          {activeTab==='chat' && (
            <div className="card" style={{display:'flex',gap:12}}>
              <div style={{width:260,borderRight:'1px solid #eee'}}>
                <h3>Recent Chats</h3>
                <div style={{maxHeight:240,overflow:'auto'}}>
                  {peers.length===0 && <div style={{color:'#666',fontSize:12}}>No recent chats</div>}
                  {peers.map(s=> (
                    <div key={s._id} style={{padding:8,cursor:'pointer',background: activeStudent?._id===s._id?'#eef':'transparent'}} onClick={()=>openChat(s)}>
                      <div style={{fontWeight:600}}>{s.name}</div>
                      <div style={{fontSize:12,color:'#555'}}>{s.registrationNumber} • {s.section}</div>
                    </div>
                  ))}
                </div>
                <h3>All Students</h3>
                <div style={{maxHeight:240,overflow:'auto'}}>
                  {students.map(s=> (
                    <div key={s._id} style={{padding:8,cursor:'pointer',background: activeStudent?._id===s._id?'#eef':'transparent'}} onClick={()=>openChat(s)}>
                      <div style={{fontWeight:600}}>{s.name}</div>
                      <div style={{fontSize:12,color:'#555'}}>{s.registrationNumber} • {s.section}</div>
                    </div>
                  ))}
                </div>
              </div>
              <div style={{flex:1,display:'flex',flexDirection:'column'}}>
                <h3>Chat {activeStudent?`with ${activeStudent.name}`:''}</h3>
                <div style={{flex:1,maxHeight:360,overflow:'auto',border:'1px solid #eee',marginTop:8,padding:8}}>
                  {messages.map(m=> {
                    const myId = me?.id || me?._id;
                    const senderIsMe = String(m.sender) === String(myId);
                    const label = senderIsMe ? 'You' : (activeStudent?.name || 'Student');
                    return <div key={m._id}><b>{label}:</b> {m.body}</div>;
                  })}
                </div>
                <div style={{display:'flex',gap:8,marginTop:8}}>
                  <input placeholder="Type message" value={msg} onChange={e=>setMsg(e.target.value)} />
                  <button onClick={send}>Send</button>
                </div>
              </div>
            </div>
          )}

        </div>
      </main>
    </div>
  );
}

function StudentsForAssignment({ assignmentId }){
  const [rows,setRows]=useState([]);
  useEffect(()=>{ (async()=>{
    if(!assignmentId) return setRows([]);
    try { const r = await api.get(`/teachers/assignments/${assignmentId}/students`); setRows(r.students); } catch {}
  })(); },[assignmentId]);
  const openDownload = async (submission)=>{
    if(!submission) return;
    if(submission.textContent){
      alert(submission.textContent);
    }else if(submission._id){
      const url = (import.meta.env.VITE_API_BASE || 'http://localhost:5000/api') + `/assignments/submissions/${submission._id}/download`;
      window.open(url, '_blank');
    }
  };
  const grade = async (submission)=>{
    if(!submission) return;
    const marks = Number(prompt('Enter marks'));
    if(Number.isNaN(marks)) return;
    await api.post(`/teachers/submissions/${submission._id}/grade`, { marks });
    const r = await api.get(`/teachers/assignments/${assignmentId}/students`);
    setRows(r.students);
  };
  return (
    <div>
      <ul>
        {rows.map(r=> (
          <li key={r.student._id}>
            {r.student.name} ({r.student.registrationNumber}) - {r.student.section}
            {r.submission ? (
              <>
                {' '}| <button onClick={()=>openDownload(r.submission)}>Open</button>
                {' '}| Marks: {r.submission.marks ?? '-'} <button onClick={()=>grade(r.submission)} style={{marginLeft:8}}>Grade</button>
              </>
            ) : (
              <span style={{color:'#999'}}> | Not submitted</span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}


