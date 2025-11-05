import { Routes, Route, Navigate, Link } from 'react-router-dom';
import Landing from './pages/Landing.jsx';
import StudentDashboard from './pages/student/StudentDashboard.jsx';
import TeacherDashboard from './pages/teacher/TeacherDashboard.jsx';
import AdminDashboard from './pages/admin/AdminDashboard.jsx';
import AdminStudentDetail from './pages/admin/AdminStudentDetail.jsx';
import LoginStudent from './pages/auth/LoginStudent.jsx';
import LoginTeacher from './pages/auth/LoginTeacher.jsx';
import LoginAdmin from './pages/auth/LoginAdmin.jsx';
import SignupStudent from './pages/auth/SignupStudent.jsx';
import { useEffect, useState } from 'react';
import { api } from './lib/api.js';
import MascotChat from './components/MascotChat.jsx';

function NavBar({ user, onLogout }) {
  const [open, setOpen] = useState(false);
  return (
    <header className={`navbar ${open ? 'nav-open' : ''}`}>
      <div className="navbar-inner">
        <div className="navbar-brand">
          <Link to="/" className="brand-link">SkillTrack</Link>
        </div>

        <button className="hamburger" aria-label="Toggle menu" onClick={() => setOpen((s) => !s)}>
          <span className="hamburger-box">
            <span className="hamburger-inner" />
          </span>
        </button>

        <nav className="nav-links" onClick={() => setOpen(false)}>
          <Link className="nav-item" to="/">Home</Link>
          <Link className="nav-item" to="/student">Student</Link>
          <Link className="nav-item" to="/teacher">Teacher</Link>
          <Link className="nav-item" to="/admin">Admin</Link>
        </nav>

        <div className="nav-cta">
          {user ? (
            <>
              <span className="user-pill">{user.name} <small className="user-role">{user.role}</small></span>
              <button className="btn logout" onClick={onLogout}>Logout</button>
            </>
          ) : (
            <>
              <Link className="btn btn-link" to="/auth/student/login">Student Login</Link>
              <Link className="btn btn-link" to="/auth/teacher/login">Teacher Login</Link>
              <Link className="btn btn-primary" to="/auth/admin/login">Admin Login</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);
  useEffect(() => {
    api.get('/auth/me').then((res) => setUser(res.user)).catch(() => setUser(null)).finally(() => setAuthChecked(true));
  }, []);

  const handleLogout = async () => {
    try {
      await api.post('/auth/logout', {});
    } catch {}
    // clear local mascot state on logout
    try { localStorage.removeItem('mascot_conversation'); localStorage.removeItem('mascot_jobs'); localStorage.removeItem('mascot_missing_last'); } catch (e) {}
    try { await api.delete('/mascot/conversation'); } catch (e) {}
    setUser(null);
    window.location.assign('/');
  };

  return (
    <div>
      <NavBar user={user} onLogout={handleLogout} />
  {/* Only show mascot to authenticated users */}
  {user ? <MascotChat user={user} /> : null}
      <Routes>
        <Route path="/" element={<Landing />} />
    <Route path="/student" element={!authChecked ? <div /> : (user?.role === 'STUDENT' ? <StudentDashboard /> : <Navigate to="/auth/student/login" />)} />
    <Route path="/teacher" element={!authChecked ? <div /> : (user?.role === 'TEACHER' ? <TeacherDashboard /> : <Navigate to="/auth/teacher/login" />)} />
    <Route path="/admin" element={!authChecked ? <div /> : (user?.role === 'ADMIN' ? <AdminDashboard /> : <Navigate to="/auth/admin/login" />)} />
  <Route path="/admin/students/:id" element={!authChecked ? <div /> : (user?.role === 'ADMIN' ? <AdminStudentDetail /> : <Navigate to="/auth/admin/login" />)} />

        <Route path="/auth/student/login" element={<LoginStudent onAuth={setUser} />} />
        <Route path="/auth/teacher/login" element={<LoginTeacher onAuth={setUser} />} />
        <Route path="/auth/admin/login" element={<LoginAdmin onAuth={setUser} />} />
        <Route path="/auth/student/signup" element={<SignupStudent onAuth={setUser} />} />
      </Routes>
    </div>
  );
}


