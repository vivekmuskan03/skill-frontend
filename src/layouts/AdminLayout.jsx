import { NavLink, Outlet } from 'react-router-dom';

export default function AdminLayout(){
  return (
    <div className="layout">
      <aside className="sidebar">
        <h3>Admin</h3>
        <NavLink className={({isActive})=>`navlink ${isActive?'active':''}`} to="/admin/overview">Overview</NavLink>
        <NavLink className={({isActive})=>`navlink ${isActive?'active':''}`} to="/admin/teachers">Teachers</NavLink>
        <NavLink className={({isActive})=>`navlink ${isActive?'active':''}`} to="/admin/students">Students</NavLink>
        <NavLink className={({isActive})=>`navlink ${isActive?'active':''}`} to="/admin/analytics">Analytics</NavLink>
      </aside>
      <main className="content">
        <Outlet />
      </main>
    </div>
  );
}


