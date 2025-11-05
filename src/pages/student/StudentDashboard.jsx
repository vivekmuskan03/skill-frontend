import { useEffect, useState } from 'react';
import { api } from '../../lib/api.js';
import { io } from 'socket.io-client';

export default function StudentDashboard(){
  const [me, setMe] = useState(null);
  const [certs, setCerts] = useState([]);
  const [skills, setSkills] = useState({ skills:[], summary:'', jobSuggestions:[] });
  const [assignments, setAssignments] = useState([]);
  const [messages, setMessages] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [peers, setPeers] = useState([]);
  const [activeTeacher, setActiveTeacher] = useState(null);
  const [msg, setMsg] = useState('');
  const [activeTab, setActiveTab] = useState('profile'); // profile, certificates, skills, assignments, chat
  const [profileForm, setProfileForm] = useState({ name:'', course:'', branch:'', section:'', email:'', phone:'', password:'', confirmPassword:'' });

  // Load only the current user initially. Other data is fetched on demand when the user clicks a section.
  useEffect(()=>{ (async ()=>{
    const m = await api.get('/auth/me'); setMe(m.user);
    // populate profile form from auth/me immediately so profile tab shows values on first render
    const u = m.user || m;
    setProfileForm({
      name: u.name || '',
      course: u.course || '',
      branch: u.branch || '',
      section: u.section || '',
      registrationNumber: u.registrationNumber || '',
      email: u.email || '',
      phone: u.phone || '',
      password: '',
      confirmPassword: ''
    });
  })(); },[]);

  useEffect(()=>{
    if(!me) return; const s = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000', { auth:{ userId: me.id||me._id } });
    s.on('chat:message', ({ message })=> setMessages(prev=>[...prev, message]));
    return ()=> s.disconnect();
  },[me]);

  // Listen for mascot skill extraction events and refresh skills when they occur
  useEffect(()=>{
    const handler = async ()=>{
      try{
        // refresh certificates and skills from server
        const c = await api.get('/certificates'); setCerts(c.certificates || []);
        if((c.certificates||[]).length === 0){
          setSkills({ skills:[], summary: 'No certificates uploaded.', jobSuggestions: [] });
        } else {
          const s = await api.get('/students/skills'); setSkills(s.skillProfile || { skills:[], summary:'', jobSuggestions:[] });
        }
      }catch(e){}
    };
    window.addEventListener('mascot:skills-updated', handler);
    return ()=> window.removeEventListener('mascot:skills-updated', handler);
  },[]);

  const upload = async (e)=>{
    const file = e.target.files?.[0]; if(!file) return;
    const res = await api.upload('/certificates', file);
    setCerts([res.certificate, ...certs]);
  };

  const runExtraction = async ()=>{
    const r = await api.post('/certificates/extract', {});
    setSkills(r.skillProfile);
  };

  const downloadResume = async ()=>{
    const res = await fetch((import.meta.env.VITE_API_BASE || 'http://localhost:5000/api') + '/resume/generate', { method:'POST', credentials:'include' });
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'resume.pdf'; a.click(); URL.revokeObjectURL(url);
  };

  const openChat = async (teacher)=>{
    setActiveTeacher(teacher);
    const r = await api.get('/chat/' + (teacher._id));
    setMessages(r.messages);
  };
  const send = async ()=>{
    if(!activeTeacher||!msg) return; const r = await api.post('/chat/' + activeTeacher._id, { body: msg }); setMessages(m=>[...m, r.message]); setMsg('');
  };

  return (
    <div className="student-layout">
      <aside className="student-sidebar card">
        <div className="sidebar-head">
          <strong>Student</strong>
          {me && <div className="muted">{me.name}</div>}
        </div>
        <ul className="sidebar-nav">
          <li className={activeTab==='profile' ? 'active' : ''} onClick={async ()=>{
            setActiveTab('profile');
            try{
              const r = await api.get('/students/me');
              const u = r.user || r;
              setMe(u);
              // fallback to previously loaded `me` for any missing fields
              setProfileForm({
                name: u.name || me?.name || '',
                course: u.course || me?.course || '',
                branch: u.branch || me?.branch || '',
                section: u.section || me?.section || '',
                registrationNumber: u.registrationNumber || me?.registrationNumber || '',
                email: u.email || me?.email || '',
                phone: u.phone || me?.phone || '',
                password:'', confirmPassword:''
              });
            }catch(e){ /* ignore */ }
          }}>
            Profile</li>
          <li className={activeTab==='certificates' ? 'active' : ''} onClick={async ()=>{ setActiveTab('certificates'); if(certs.length===0) { const c = await api.get('/certificates'); setCerts(c.certificates); } }}>
            Certificates</li>
          <li className={activeTab==='skills' ? 'active' : ''} onClick={async ()=>{
            setActiveTab('skills');
            try{
              const c = await api.get('/certificates'); setCerts(c.certificates || []);
              if((c.certificates||[]).length === 0){
                setSkills({ skills:[], summary: 'No certificates uploaded.', jobSuggestions: [] });
              } else {
                const s = await api.get('/students/skills'); setSkills(s.skillProfile || { skills:[], summary:'', jobSuggestions:[] });
              }
            }catch(e){ /* ignore */ }
          }}>
            Skills & Jobs</li>
          <li className={activeTab==='assignments' ? 'active' : ''} onClick={async ()=>{ setActiveTab('assignments'); if(assignments.length===0){ const a = await api.get('/students/assignments'); setAssignments(a.assignments); } }}>
            Assignments</li>
          <li className={activeTab==='chat' ? 'active' : ''} onClick={async ()=>{ setActiveTab('chat'); if(teachers.length===0){ const t = await api.get('/directory/teachers'); setTeachers(t.teachers); } if(peers.length===0){ const p = await api.get('/chat/peers'); setPeers(p.peers); } }}>
            Chat</li>
        </ul>
      </aside>

      <main className="student-content">
        <div className="content-inner">
          <h2>Student Dashboard</h2>
          {me && <p className="muted">Hello, {me.name} ({me.registrationNumber})</p>}

          {activeTab==='profile' && (
            <div className="card">
              <h3>Profile</h3>
              <div className="profile-form" style={{maxWidth:900,marginTop:8}}>
                <div className="form-grid">
                  <div className="form-field">
                    <label>Name</label>
                    <input placeholder="Name" value={profileForm.name} onChange={e=>setProfileForm(s=>({...s,name:e.target.value}))} />
                  </div>
                    <div className="form-field">
                      <label>Course</label>
                      <input readOnly className="readonly-input" value={profileForm.course} />
                    </div>
                    <div className="form-field">
                      <label>Branch</label>
                      <input readOnly className="readonly-input" value={profileForm.branch} />
                    </div>
                  <div className="form-field">
                    <label>Section</label>
                    <input placeholder="Section" value={profileForm.section} onChange={e=>setProfileForm(s=>({...s,section:e.target.value}))} />
                  </div>
                  <div className="form-field">
                    <label>Registration Number</label>
                    <input readOnly className="readonly-input" value={profileForm.registrationNumber || ''} />
                  </div>
                  <div className="form-field">
                    <label>Email</label>
                    <input placeholder="Email" value={profileForm.email} onChange={e=>setProfileForm(s=>({...s,email:e.target.value}))} />
                  </div>
                  <div className="form-field">
                    <label>Phone</label>
                    <input placeholder="Phone" value={profileForm.phone} onChange={e=>setProfileForm(s=>({...s,phone:e.target.value}))} />
                  </div>
                  <div className="form-field">
                    <label>New Password</label>
                    <input type="password" placeholder="New Password (leave blank to keep)" value={profileForm.password} onChange={e=>setProfileForm(s=>({...s,password:e.target.value}))} />
                  </div>
                  <div className="form-field">
                    <label>Confirm Password</label>
                    <input type="password" placeholder="Confirm Password" value={profileForm.confirmPassword} onChange={e=>setProfileForm(s=>({...s,confirmPassword:e.target.value}))} />
                  </div>
                </div>
                <div className="form-actions" style={{marginTop:12}}>
                  <button className="btn btn-primary" onClick={async ()=>{
                    // Basic validation
                    if(profileForm.password && profileForm.password !== profileForm.confirmPassword){ alert('Passwords do not match'); return; }
                    try{
                      // The backend currently accepts PUT /students/me to update contact (email, phone).
                      // We'll send name and section as well; backend may ignore unsupported fields.
                      const payload = { name: profileForm.name, section: profileForm.section, email: profileForm.email, phone: profileForm.phone };
                      await api.put('/students/me', payload);
                      // Password change is not supported by the current backend API. If provided, inform the user.
                      if(profileForm.password){
                        alert('Password change is not supported by the backend yet. Contact admin or implement an endpoint to change password.');
                      }
                      // Refresh user info
                      const r = await api.get('/students/me');
                      setMe(r.user || r);
                      alert('Profile updated');
                    }catch(e){ alert(e.message || 'Update failed'); }
                  }}>Save</button>
                </div>
              </div>
            </div>
          )}

          {activeTab==='certificates' && (
            <div className="card">
              <h3>Certificates</h3>
              <div style={{display:'flex',gap:12,alignItems:'center'}}>
                <input type="file" onChange={upload} />
                <button onClick={runExtraction} className="btn btn-primary">Extract Skills</button>
              </div>
              <ul style={{marginTop:12}}>{certs.map(c=> <li key={c._id}>{c.originalName}</li>)}</ul>
            </div>
          )}

          {activeTab==='skills' && (
            <div className="card">
              <h3>Skills & Jobs</h3>
              <p>{skills.summary}</p>
              <p><strong>Skills:</strong> {(skills.skills||[]).join(', ')}</p>
              <p><strong>Jobs:</strong> {(skills.jobSuggestions||[]).join(', ')}</p>
              <button onClick={downloadResume} className="btn btn-primary">Download Resume (PDF)</button>
            </div>
          )}

          {activeTab==='assignments' && (
            <div className="card">
              <h3>Assignments</h3>
              <ul style={{listStyle:'none',padding:0}}>
                {assignments.map(a=> (
                  <li key={a._id} style={{border:'1px solid #eee',borderRadius:8,padding:8,marginBottom:8}}>
                    <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
                      <div>
                        <div style={{fontWeight:600}}>{a.title}</div>
                        <div style={{fontSize:12,color:'#555'}}>Due: {new Date(a.dueDate).toLocaleDateString()} • {a.subject}</div>
                      </div>
                    </div>
                    <AssignmentSubmit assignmentId={a._id} />
                  </li>
                ))}
              </ul>
            </div>
          )}

          {activeTab==='chat' && (
            <div className="card chat-area" style={{display:'flex',gap:12}}>
              <div className="chat-list" style={{width:260,borderRight:'1px solid #eee',paddingRight:12}}>
                <h4>Recent Chats</h4>
                <div style={{maxHeight:140,overflow:'auto',marginBottom:8}}>
                  {peers.length===0 && <div className="muted">No recent chats</div>}
                  {peers.map(t=> (
                    <div key={t._id} className={activeTeacher?._id===t._id? 'chat-item active':'chat-item'} onClick={()=>openChat(t)}>
                      <div style={{fontWeight:600}}>{t.name}</div>
                      <div style={{fontSize:12,color:'#555'}}>{t.subject || t.registrationNumber}</div>
                    </div>
                  ))}
                </div>

                <h4>All Teachers</h4>
                <div style={{maxHeight:220,overflow:'auto'}}>
                  {teachers.map(t=> (
                    <div key={t._id} className={activeTeacher?._id===t._id? 'chat-item active':'chat-item'} onClick={()=>openChat(t)}>
                      <div style={{fontWeight:600}}>{t.name}</div>
                      <div style={{fontSize:12,color:'#555'}}>{t.subject}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{flex:1,display:'flex',flexDirection:'column'}}>
                <h4>Chat {activeTeacher?`with ${activeTeacher.name}`:''}</h4>
                <div className="messages" style={{flex:1,maxHeight:300,overflow:'auto',border:'1px solid #eee',marginTop:8,padding:8}}>
                  {messages.map(m=> <div key={m._id}><b>{m.sender=== (me?.id||me?._id)?'You':'Teacher'}:</b> {m.body}</div>)}
                </div>
                <div style={{display:'flex',gap:8,marginTop:8}}>
                  <input placeholder="Type message" value={msg} onChange={e=>setMsg(e.target.value)} />
                  <button onClick={send} className="btn btn-primary">Send</button>
                </div>
              </div>
            </div>
          )}

        </div>
      </main>
    </div>
  );
}

function AssignmentSubmit({ assignmentId }){
  const [status,setStatus]=useState(null);
  const [text,setText]=useState('');
  const [file,setFile]=useState(null);
  const [message,setMessage]=useState('');
  const [marks,setMarks]=useState(null);

  const load = async()=>{
    try{
      const r = await api.get('/students/submissions');
      const mine = (r.submissions||[]).find(s=>s.assignment?._id===assignmentId);
      if(mine){ setStatus('submitted'); setMarks(mine.marks ?? null); setMessage(mine.feedback || ''); }
      else setStatus('not_submitted');
    }catch{}
  };
  useEffect(()=>{ load(); },[]);

  const submit = async()=>{
    const form = new FormData();
    if(file) form.append('file', file);
    if(text && !file) form.append('text', text);
    await fetch((import.meta.env.VITE_API_BASE || 'http://localhost:5000/api') + `/assignments/${assignmentId}/submit`, { method:'POST', body: form, credentials:'include' });
    setText(''); setFile(null);
    load();
  };

  return (
    <div style={{marginTop:8}}>
      {status==='submitted' ? (
        <div style={{fontSize:14}}>
          <span style={{color:'#16a34a'}}>Submitted</span>{marks!=null?` • Marks: ${marks}`:''}
          {message? <div>Feedback: {message}</div>: null}
        </div>
      ) : (
        <div>
          <div style={{display:'flex',flexDirection:'column',gap:8}}>
            <textarea placeholder="Write your answer (optional if attaching file)" value={text} onChange={e=>setText(e.target.value)} rows={3} />
            <input type="file" accept=".pdf,.jpg,.jpeg,.png,.webp" onChange={e=>setFile(e.target.files?.[0]||null)} />
            <button onClick={submit}>Submit</button>
          </div>
        </div>
      )}
    </div>
  );
}


