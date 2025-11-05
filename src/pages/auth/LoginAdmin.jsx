import { useState } from 'react';
import { api } from '../../lib/api.js';
import { useNavigate } from 'react-router-dom';

export default function LoginAdmin({ onAuth }){
  const [username, setU] = useState('');
  const [password, setP] = useState('');
  const [error, setError] = useState('');
  const nav = useNavigate();
  const submit = async (e)=>{
    e.preventDefault(); setError('');
    try{
      const res = await api.post('/auth/admin/login', { username, password });
      try { localStorage.removeItem('mascot_conversation'); localStorage.removeItem('mascot_jobs'); localStorage.removeItem('mascot_missing_last'); } catch(e){}
      onAuth(res.user);
      nav('/admin');
    }catch(e){ setError(e.message);} }
  return (
    <div className="auth-page">
      <div className="auth-card card">
        <div className="auth-content">
          <h2>Admin Login</h2>
          <p className="muted">Sign in to manage the platform and view system analytics.</p>

          <form onSubmit={submit} className="auth-form">
            <div className="form-grid">
              <div className="form-field"><input placeholder="Username" value={username} onChange={e=>setU(e.target.value)} /></div>
              <div className="form-field"><input type="password" placeholder="Password" value={password} onChange={e=>setP(e.target.value)} /></div>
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


