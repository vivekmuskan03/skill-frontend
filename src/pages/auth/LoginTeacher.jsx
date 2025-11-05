import { useState } from 'react';
import { api } from '../../lib/api.js';
import { useNavigate } from 'react-router-dom';

export default function LoginTeacher({ onAuth }){
  const [teacherId, setId] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const nav = useNavigate();
  const submit = async (e)=>{
    e.preventDefault(); setError('');
    try{
      const res = await api.post('/auth/teacher/login', { teacherId, password });
      try { localStorage.removeItem('mascot_conversation'); localStorage.removeItem('mascot_jobs'); localStorage.removeItem('mascot_missing_last'); } catch(e){}
      onAuth(res.user);
      nav('/teacher');
    }catch(e){ setError(e.message);} }
  return (
    <div className="auth-page">
      <div className="auth-card card">
        <div className="auth-content">
          <h2>Teacher Login</h2>
          <p className="muted">Use your staff id to access teacher tools and assignments.</p>

          <form onSubmit={submit} className="auth-form">
            <div className="form-grid">
              <div className="form-field"><input placeholder="Teacher ID" value={teacherId} onChange={e=>setId(e.target.value)} /></div>
              <div className="form-field"><input type="password" placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)} /></div>
            </div>

            <div className="form-actions">
              <button type="submit" className="btn btn-primary">Login</button>
            </div>
          </form>

          {error && <p className="form-error">{error}</p>}
        </div>
      </div>
    </div>
  );
}


