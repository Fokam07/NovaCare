import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  BarChart3, 
  Users, 
  Stethoscope, 
  Activity, 
  Settings, 
  LogOut, 
  ClipboardList,
  User as UserIcon,
  Bell,
  Shield,
  FileText
} from 'lucide-react';

const Layout: React.FC = () => {
  const { user, logout } = useAuth();

  return (
    <div className="dashboard-layout">
      <aside className="sidebar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '3.5rem', paddingLeft: '8px' }}>
          <div style={{ 
            width: '40px', 
            height: '40px', 
            background: 'var(--brand-blue)', 
            borderRadius: '10px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 10px rgba(15, 61, 142, 0.4)'
          }}>
            <Activity color="white" size={24} />
          </div>
          <span style={{ fontSize: '1.4rem', fontWeight: 'bold', fontFamily: 'var(--font-heading)' }}>NovaCare</span>
        </div>

        <nav className="sidebar-nav">
          <NavLink to="/dashboard" className={({isActive}) => isActive ? 'nav-link active' : 'nav-link'}>
            <BarChart3 size={20} /> Dashboard
          </NavLink>
          
          {(user?.role === 'ADMIN' || user?.role === 'DOCTOR' || user?.role === 'NURSE') && (
            <NavLink to="/patients" className={({isActive}) => isActive ? 'nav-link active' : 'nav-link'}>
              <Users size={20} /> Patients
            </NavLink>
          )}

          {user?.role === 'NURSE' && (
            <NavLink to="/triage" className={({isActive}) => isActive ? 'nav-link active' : 'nav-link'}>
              <Activity size={20} /> Triage & Urgences
            </NavLink>
          )}

          {user?.role === 'ADMIN' && (
            <>
              <NavLink to="/admin/logs" className={({isActive}) => isActive ? 'nav-link active' : 'nav-link'}>
                <Shield size={20} /> Journaux d'Audit
              </NavLink>
              <NavLink to="/admin/users" className={({isActive}) => isActive ? 'nav-link active' : 'nav-link'}>
                <Users size={20} /> Gestion Utilisateurs
              </NavLink>
            </>
          )}

          {(user?.role === 'DOCTOR' || user?.role === 'PATIENT') && (
            <NavLink to="/consultations" className={({isActive}) => isActive ? 'nav-link active' : 'nav-link'}>
              <Stethoscope size={20} /> Consultations
            </NavLink>
          )}

          {user?.role === 'PATIENT' && (
            <NavLink to="/profile" className={({isActive}) => isActive ? 'nav-link active' : 'nav-link'}>
              <FileText size={20} /> Mon Dossier
            </NavLink>
          )}

          <div style={{ marginTop: 'auto', paddingTop: '2rem' }}>
            <NavLink to="/settings" className={({isActive}) => isActive ? 'nav-link active' : 'nav-link'}>
              <Settings size={20} /> Paramètres
            </NavLink>
            <button onClick={logout} className="nav-link" style={{ width: '100%', background: 'none', cursor: 'pointer', color: '#fca5a5' }}>
              <LogOut size={20} /> Déconnexion
            </button>
          </div>
        </nav>
      </aside>

      <main className="main-content">
        <header className="header">
          <div>
            <h2 style={{ fontSize: '1.5rem', fontWeight: '600' }}>Tableau de Bord</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Bienvenue, {user?.prenom} {user?.nom} • {user?.role}</p>
          </div>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <button className="btn btn-secondary" style={{ padding: '8px' }}>
              <Bell size={20} />
            </button>
            <div style={{ 
              width: '40px', 
              height: '40px', 
              borderRadius: '50%', 
              background: 'var(--glass)', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              border: '1px solid var(--glass-border)'
            }}>
              <UserIcon size={20} />
            </div>
          </div>
        </header>

        <Outlet />
      </main>
    </div>
  );
};

export default Layout;
