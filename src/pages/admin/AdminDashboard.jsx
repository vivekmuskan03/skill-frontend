import { useEffect, useState } from 'react';
import { api } from '../../lib/api.js';

export default function AdminDashboard(){
  const [overview,setOverview]=useState({students:0,teachers:0,certificates:0});
  const [teachers,setTeachers]=useState([]);
  const [form,setForm]=useState({ name:'', subject:'', teacherId:'', email:'', phone:'', password:'' });
  const [students, setStudents] = useState([]);
  const [sections, setSections] = useState([]);
  const [selectedSection, setSelectedSection] = useState('');
  const [activeTab, setActiveTab] = useState('overview');

  const load = async ()=>{ const o=await api.get('/admin/overview'); setOverview(o); const t=await api.get('/admin/teachers'); setTeachers(t.teachers); };
  useEffect(()=>{ load(); },[]);

  const create=async(e)=>{ e.preventDefault(); await api.post('/admin/teachers', form); setForm({ name:'', subject:'', teacherId:'', email:'', phone:'', password:'' }); load(); };
  const remove=async(id)=>{ await api.del('/admin/teachers/'+id); load(); };

  const loadStudents = async (section) => {
    const q = section ? `?section=${encodeURIComponent(section)}` : '';
    const r = await api.get('/admin/students' + q);
    setStudents(r.students || []);
    // derive sections list
    const secs = Array.from(new Set((r.students || []).map(s => s.section).filter(Boolean)));
    setSections(secs);
  };

  useEffect(()=>{ if(activeTab==='students') loadStudents(selectedSection); },[activeTab, selectedSection]);

  return (
    <div className="student-layout" style={{padding:24}}>
      <aside className="student-sidebar card">
        <div className="sidebar-head"><strong>Admin</strong></div>
        <ul className="sidebar-nav">
          <li className={activeTab==='overview' ? 'active' : ''} onClick={()=>setActiveTab('overview')}>Overview</li>
          <li className={activeTab==='create' ? 'active' : ''} onClick={()=>setActiveTab('create')}>Create Teacher</li>
          <li className={activeTab==='students' ? 'active' : ''} onClick={()=>setActiveTab('students')}>Students</li>
          <li className={activeTab==='teachers' ? 'active' : ''} onClick={()=>setActiveTab('teachers')}>Teachers</li>
        </ul>
      </aside>

      <main className="student-content">
        <div className="content-inner">
          <h2>Admin Dashboard</h2>

          {activeTab==='overview' && (
            <div className="card">
              <h3>Overview</h3>
              <div style={{display:'flex',gap:24}}>
                <div style={{flex:1}}><strong>{overview.students}</strong><div className="muted">Students</div></div>
                <div style={{flex:1}}><strong>{overview.teachers}</strong><div className="muted">Teachers</div></div>
                <div style={{flex:1}}><strong>{overview.certificates}</strong><div className="muted">Certificates</div></div>
              </div>
            </div>
          )}

          {activeTab==='create' && (
            <div className="card">
              <h3>Create Teacher</h3>
              <form onSubmit={create} className="row">
                <input placeholder="Name" value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))}/>
                <input placeholder="Subject" value={form.subject} onChange={e=>setForm(f=>({...f,subject:e.target.value}))}/>
                <input placeholder="Teacher ID" value={form.teacherId} onChange={e=>setForm(f=>({...f,teacherId:e.target.value}))}/>
                <input placeholder="Email" value={form.email} onChange={e=>setForm(f=>({...f,email:e.target.value}))}/>
                <input placeholder="Phone" value={form.phone} onChange={e=>setForm(f=>({...f,phone:e.target.value}))}/>
                <input type="password" placeholder="Password" value={form.password} onChange={e=>setForm(f=>({...f,password:e.target.value}))}/>
                <button type="submit">Create</button>
              </form>
            </div>
          )}

          {activeTab==='students' && (
            <div className="card">
              <h3>Students</h3>
              <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:12}}>
                <label className="muted">Filter by section:</label>
                <select value={selectedSection} onChange={e=>setSelectedSection(e.target.value)}>
                  <option value="">All</option>
                  {sections.map(s=> <option key={s} value={s}>{s}</option>)}
                </select>
                <button onClick={()=>loadStudents(selectedSection)} className="btn btn-secondary">Refresh</button>
              </div>
              {students.length===0 ? <div className="muted">No students found.</div> : (
                <table className="table">
                  <thead><tr><th>Registration</th><th>Name</th><th>Section</th><th>Course</th><th>Actions</th></tr></thead>
                  <tbody>
                    {students.map(s => (
                      <tr key={s._id}>
                        <td>{s.registrationNumber}</td>
                        <td>{s.name}</td>
                        <td>{s.section}</td>
                        <td>{s.course}</td>
                        <td><button className="btn btn-primary" onClick={()=>window.open(`/admin/students/${s._id}`,'_blank')}>Details</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {activeTab==='teachers' && (
            <div className="card">
              <h3>Teachers</h3>
              <ul>
                {teachers.map(t=> <li key={t._id} style={{marginBottom:8}}>{t.name} ({t.subject}) - {t.teacherId} <button style={{marginLeft:8}} onClick={()=>remove(t._id)}>Delete</button></li>)}
              </ul>
            </div>
          )}

        </div>
      </main>
    </div>
  );
}


