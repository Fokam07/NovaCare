import React from 'react';
import { 
  Users, 
  UserPlus, 
  ShieldAlert, 
  MoreVertical, 
  Edit, 
  Trash2,
  Lock,
  Mail
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const users = [
    { id: '1', name: 'Alice Admin', email: 'alice@novacare.com', role: 'ADMIN', status: 'Actif' },
    { id: '2', name: 'Bob Doctor', email: 'bob@novacare.com', role: 'DOCTOR', status: 'Actif' },
    { id: '3', name: 'Charlie Nurse', email: 'charlie@novacare.com', role: 'NURSE', status: 'En congé' },
    { id: '4', name: 'David Patient', email: 'david@gmail.com', role: 'PATIENT', status: 'Inactif' },
  ];

  return (
    <div className="animate-fade">
      <div className="stat-grid">
        <div className="glass-panel stat-card">
          <div className="stat-icon" style={{ background: 'rgba(42, 168, 224, 0.1)', color: 'var(--sky-blue)' }}>
            <Users size={28} />
          </div>
          <div>
            <p className="input-label" style={{ marginBottom: 4 }}>Total Utilisateurs</p>
            <h3 style={{ fontSize: '1.5rem' }}>142</h3>
          </div>
        </div>
        <div className="glass-panel stat-card">
          <div className="stat-icon" style={{ background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)' }}>
            <ShieldAlert size={28} />
          </div>
          <div>
            <p className="input-label" style={{ marginBottom: 4 }}>Alertes Sécurité</p>
            <h3 style={{ fontSize: '1.5rem' }}>0</h3>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <button 
            onClick={() => navigate('/admin/add-user')}
            className="btn btn-primary" 
            style={{ height: 'fit-content' }}
          >
            <UserPlus size={20} /> Ajouter un Utilisateur
          </button>
        </div>
      </div>

      <div className="glass-panel" style={{ padding: '2rem' }}>
        <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem' }}>Gestion des Comptes</h2>
        
        <table className="data-table">
          <thead>
            <tr>
              <th>Utilisateur</th>
              <th>Email</th>
              <th>Rôle</th>
              <th>Statut</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map(u => (
              <tr key={u.id}>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ 
                      width: '32px', 
                      height: '32px', 
                      borderRadius: '50%', 
                      background: 'var(--glass)', 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'center' 
                    }}>
                      {u.name.charAt(0)}
                    </div>
                    <span style={{ fontWeight: 600 }}>{u.name}</span>
                  </div>
                </td>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-muted)' }}>
                    <Mail size={14} /> {u.email}
                  </div>
                </td>
                <td>
                  <span className={`badge ${u.role === 'ADMIN' ? 'badge-danger' : 'badge-success'}`} style={{ fontSize: '0.65rem' }}>
                    {u.role}
                  </span>
                </td>
                <td>
                   <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                     <div style={{ 
                       width: '8px', 
                       height: '8px', 
                       borderRadius: '50%', 
                       background: u.status === 'Actif' ? 'var(--turquoise)' : '#64748b' 
                     }}></div>
                     {u.status}
                   </div>
                </td>
                <td style={{ textAlign: 'right' }}>
                  <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                    <button style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                      <Edit size={18} />
                    </button>
                    <button style={{ background: 'none', border: 'none', color: '#fca5a5', cursor: 'pointer' }}>
                      <Trash2 size={18} />
                    </button>
                    <button style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                      <Lock size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminDashboard;
