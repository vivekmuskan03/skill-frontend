import { NavLink, Outlet } from 'react-router-dom';

export default function TeacherLayout(){
  return (
    <div className="layout">
      <aside className="sidebar">
        <h3>Teacher</h3>
        <NavLink className={({isActive})=>`navlink ${isActive?'active':''}`} to="/teacher/overview">Overview</NavLink>
        <NavLink className={({isActive})=>`navlink ${isActive?'active':''}`} to="/teacher/assignments">Assignments</NavLink>
        <NavLink className={({isActive})=>`navlink ${isActive?'active':''}`} to="/teacher/students">Students</NavLink>
        <NavLink className={({isActive})=>`navlink ${isActive?'active':''}`} to="/teacher/chat">Chat</NavLink>
        <NavLink className={({isActive})=>`navlink ${isActive?'active':''}`} to="/teacher/profile">Profile</NavLink>
      </aside>
      <main className="content">
        <Outlet />
      </main>
    </div>
  );
}


