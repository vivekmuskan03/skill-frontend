import { useState } from 'react';
import { api } from '../../lib/api.js';
import { Link, useNavigate } from 'react-router-dom';

export default function LoginStudent({ onAuth }){
  const [registrationNumber, setReg] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const nav = useNavigate();
  const submit = async (e)=>{
    e.preventDefault();
    setError('');
    try{
      const res = await api.post('/auth/student/login', { registrationNumber, password });
  // clear mascot local state to ensure fresh conversation for this user
  try { localStorage.removeItem('mascot_conversation'); localStorage.removeItem('mascot_jobs'); localStorage.removeItem('mascot_missing_last'); } catch(e){}
  onAuth(res.user);
      nav('/student');
    }catch(e){ setError(e.message); }
  };
  return (
    <div className="auth-page">
      <div className="auth-card card">
        <div className="auth-content">
          <h2>Student Login</h2>
          <p className="muted">Sign in with your registration number to continue to your dashboard.</p>

          <form onSubmit={submit} className="auth-form">
            <div className="form-grid">
              <div className="form-field">
                <label className="sr-only">Registration Number</label>
                <input placeholder="Registration Number" value={registrationNumber} onChange={e=>setReg(e.target.value)} />
              </div>
              <div className="form-field">
                <label className="sr-only">Password</label>
                <input type="password" placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)} />
              </div>
            </div>

            <div className="form-actions">
              <button type="submit" className="btn btn-primary">Login</button>
              <Link to="/auth/student/signup" className="btn btn-link">Create account</Link>
            </div>
          </form>

          {error && <p className="form-error">{error}</p>}
        </div>
      </div>
    </div>
  );
}


