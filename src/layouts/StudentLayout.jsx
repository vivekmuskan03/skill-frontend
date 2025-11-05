import { NavLink, Outlet } from 'react-router-dom';

export default function StudentLayout(){
  return (
    <div className="layout">
      <aside className="sidebar">
        <h3>Student</h3>
        <NavLink className={({isActive})=>`navlink ${isActive?'active':''}`} to="/student/overview">Overview</NavLink>
        <NavLink className={({isActive})=>`navlink ${isActive?'active':''}`} to="/student/certificates">Certificates</NavLink>
        <NavLink className={({isActive})=>`navlink ${isActive?'active':''}`} to="/student/skills">Skills</NavLink>
        <NavLink className={({isActive})=>`navlink ${isActive?'active':''}`} to="/student/assignments">Assignments</NavLink>
        <NavLink className={({isActive})=>`navlink ${isActive?'active':''}`} to="/student/chat">Chat</NavLink>
        <NavLink className={({isActive})=>`navlink ${isActive?'active':''}`} to="/student/profile">Profile</NavLink>
      </aside>
      <main className="content">
        <Outlet />
      </main>
    </div>
  );
}


