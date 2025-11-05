import { useState } from 'react';
import { api } from '../../lib/api.js';
import { useNavigate } from 'react-router-dom';

export default function SignupStudent({ onAuth }){
  const [form, setForm] = useState({ name:'', registrationNumber:'', course:'', branch:'CSE', section:'A', email:'', phone:'', password:'', confirmPassword:'' });
  const [error, setError] = useState('');
  const nav = useNavigate();
  const update = (k,v)=> setForm(s=>({...s,[k]:v}));
  const submit = async (e)=>{
    e.preventDefault(); setError('');
  try{ const res = await api.post('/auth/student/signup', form); try { localStorage.removeItem('mascot_conversation'); localStorage.removeItem('mascot_jobs'); localStorage.removeItem('mascot_missing_last'); } catch(e){}; onAuth(res.user); nav('/student'); }catch(e){ setError(e.message);} }
  return (
    <div className="auth-page">
      <div className="auth-card card">
        <div className="auth-content">
          <h2>Student Signup</h2>
          <p className="muted">Create your student account. We'll keep your credentials secure.</p>

          <form onSubmit={submit} className="auth-form">
            <div className="form-grid">
              <div className="form-field"><input placeholder="Name" value={form.name} onChange={e=>update('name', e.target.value)} /></div>
              <div className="form-field"><input placeholder="Registration Number" value={form.registrationNumber} onChange={e=>update('registrationNumber', e.target.value)} /></div>
              <div className="form-field"><input placeholder="Course" value={form.course} onChange={e=>update('course', e.target.value)} /></div>
              <div className="form-field"><select value={form.branch} onChange={e=>update('branch', e.target.value)}>{['CSE','Civil','Mech','ACSE','BioTech','EEE','ECE'].map(b=> <option key={b} value={b}>{b}</option>)}</select></div>
              <div className="form-field"><input placeholder="Section" value={form.section} onChange={e=>update('section', e.target.value)} /></div>
              <div className="form-field"><input placeholder="Email" value={form.email} onChange={e=>update('email', e.target.value)} /></div>
              <div className="form-field"><input placeholder="Phone" value={form.phone} onChange={e=>update('phone', e.target.value)} /></div>
              <div className="form-field"><input type="password" placeholder="Password" value={form.password} onChange={e=>update('password', e.target.value)} /></div>
              <div className="form-field"><input type="password" placeholder="Confirm Password" value={form.confirmPassword} onChange={e=>update('confirmPassword', e.target.value)} /></div>
            </div>

            <div className="form-actions">
              <button type="submit" className="btn btn-primary">Create Account</button>
            </div>
          </form>

          {error && <p className="form-error">{error}</p>}
        </div>
      </div>
    </div>
  );
}


