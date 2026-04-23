import React, { useState } from 'react';
import { 
  Users, 
  UserPlus, 
  Search, 
  Edit, 
  Trash2, 
  Shield, 
  Mail,
  UserCheck
} from 'lucide-react';

const AdminUsers: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  
  // Mock data
  const users = [
    { id: '1', name: 'Alice Admin', email: 'alice@novacare.com', role: 'ADMIN', lastLogin: '10 min ago' },
    { id: '2', name: 'Bob Doctor', email: 'bob@novacare.com', role: 'DOCTOR', lastLogin: '2 hours ago' },
    { id: '3', name: 'Charlie Nurse', email: 'charlie@novacare.com', role: 'NURSE', lastLogin: 'Yesterday' },
    { id: '4', name: 'David Patient', email: 'david@gmail.com', role: 'PATIENT', lastLogin: '1 week ago' },
  ];

  return (
    <div className="animate-fade">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
        <div>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 600 }}>Gestion des Utilisateurs</h2>
          <p style={{ color: 'var(--text-muted)' }}>Administrez les comptes et les accès du personnel et des patients.</p>
        </div>
        <button className="btn btn-primary">
          <UserPlus size={20} /> Nouvel Utilisateur
        </button>
      </div>

      <div className="glass-panel" style={{ padding: '1rem' }}>
        <div style={{ padding: '1rem', borderBottom: '1px solid var(--glass-border)', display: 'flex', gap: '1rem' }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <Search className="input-icon" size={18} />
            <input 
              type="text" 
              placeholder="Rechercher par nom, email ou rôle..." 
              style={{ width: '100%', padding: '12px 12px 12px 42px' }}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <select style={{ 
            padding: '0 1rem', 
            background: 'var(--glass)', 
            border: '1px solid var(--glass-border)', 
            borderRadius: '12px',
            color: 'white'
          }}>
            <option>Tous les rôles</option>
            <option>Médecins</option>
            <option>Infirmiers</option>
            <option>Patients</option>
            <option>Admins</option>
          </select>
        </div>

        <table className="data-table">
          <thead>
            <tr>
              <th style={{ paddingLeft: '1.5rem' }}>Utilisateur</th>
              <th>Rôle</th>
              <th>Dernière Connexion</th>
              <th>Statut</th>
              <th style={{ textAlign: 'right', paddingRight: '1.5rem' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map(u => (
              <tr key={u.id}>
                <td style={{ paddingLeft: '1.5rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ 
                      width: '40px', 
                      height: '40px', 
                      borderRadius: '50%', 
                      background: 'var(--brand-blue)', 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'center',
                      fontSize: '0.9rem',
                      fontWeight: 600
                    }}>
                      {u.name.substring(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <div style={{ fontWeight: 600 }}>{u.name}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{u.email}</div>
                    </div>
                  </div>
                </td>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Shield size={14} color={u.role === 'ADMIN' ? 'var(--danger)' : 'var(--sky-blue)'} />
                    <span style={{ fontSize: '0.9rem' }}>{u.role}</span>
                  </div>
                </td>
                <td>{u.lastLogin}</td>
                <td>
                  <span className="badge badge-success">ACTIF</span>
                </td>
                <td style={{ textAlign: 'right', paddingRight: '1.5rem' }}>
                   <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                     <button className="btn btn-secondary" style={{ padding: '8px' }}><Edit size={16} /></button>
                     <button className="btn btn-secondary" style={{ padding: '8px', color: '#fca5a5' }}><Trash2 size={16} /></button>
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

export default AdminUsers;
