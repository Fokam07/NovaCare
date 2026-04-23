import React, { useState } from 'react';
import { 
  Users, 
  UserPlus, 
  Search, 
  Edit, 
  Trash2, 
  Shield, 
  Mail,
  Clock,
  CheckCircle,
  XCircle
} from 'lucide-react';

const AdminUsers: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('Tous les rôles');
  
  const users = [
    { id: '1', name: 'Alice Admin', email: 'alice@novacare.com', role: 'ADMIN', lastLogin: 'Maintenant', status: 'ACTIF' },
    { id: '2', name: 'Bob Doctor', email: 'bob@novacare.com', role: 'DOCTOR', lastLogin: '2 heures', status: 'ACTIF' },
    { id: '3', name: 'Charlie Nurse', email: 'charlie@novacare.com', role: 'NURSE', lastLogin: 'Hier', status: 'ACTIF' },
    { id: '4', name: 'David Patient', email: 'david@gmail.com', role: 'PATIENT', lastLogin: 'Il y a 1 semaine', status: 'INACTIF' },
    { id: '5', name: 'Eve Secretary', email: 'eve@novacare.com', role: 'SECRETARY', lastLogin: '30 min', status: 'ACTIF' },
  ];

  const filteredUsers = users.filter(u => 
    (roleFilter === 'Tous les rôles' || u.role === roleFilter) &&
    (u.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
     u.email.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const getRoleColor = (role: string) => {
    const roleColors: Record<string, string> = {
      'ADMIN': 'var(--danger)',
      'DOCTOR': 'var(--sky-blue)',
      'NURSE': 'var(--turquoise)',
      'SECRETARY': '#8b5cf6',
      'PATIENT': '#ec4899'
    };
    return roleColors[role] || 'var(--text-muted)';
  };

  const userCounts = {
    total: users.length,
    admin: users.filter(u => u.role === 'ADMIN').length,
    doctors: users.filter(u => u.role === 'DOCTOR').length,
    nurses: users.filter(u => u.role === 'NURSE').length
  };

  return (
    <div className="animate-fade" style={{ padding: '2rem' }}>
      <div style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '0.5rem' }}>
              <Users size={32} style={{ color: 'var(--brand-blue)' }} />
              <h1 style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--text-main)' }}>👥 Gestion des Utilisateurs</h1>
            </div>
            <p style={{ color: 'var(--text-muted)' }}>Administrez les comptes et les accès du personnel et des patients</p>
          </div>
          <button className="btn btn-primary">
            <UserPlus size={20} /> Nouvel Utilisateur
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        <div className="glass-panel" style={{ padding: '1.5rem', borderLeft: '4px solid var(--sky-blue)' }}>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '0.5rem' }}>Utilisateurs Totaux</div>
          <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: 'var(--text-main)' }}>{userCounts.total}</div>
        </div>
        <div className="glass-panel" style={{ padding: '1.5rem', borderLeft: '4px solid var(--danger)' }}>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '0.5rem' }}>Administrateurs</div>
          <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: 'var(--text-main)' }}>{userCounts.admin}</div>
        </div>
        <div className="glass-panel" style={{ padding: '1.5rem', borderLeft: '4px solid var(--turquoise)' }}>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '0.5rem' }}>Médecins</div>
          <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: 'var(--text-main)' }}>{userCounts.doctors}</div>
        </div>
        <div className="glass-panel" style={{ padding: '1.5rem', borderLeft: '4px solid #8b5cf6' }}>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '0.5rem' }}>Infirmiers</div>
          <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: 'var(--text-main)' }}>{userCounts.nurses}</div>
        </div>
      </div>

      {/* Filters */}
      <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', flex: 1, minWidth: '250px' }}>
            <Search className="input-icon" size={18} />
            <input 
              type="text" 
              placeholder="Rechercher par nom, email..." 
              style={{ width: '100%', padding: '12px 12px 12px 42px' }}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <select 
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            style={{ 
              padding: '12px 1rem', 
              background: 'var(--glass)', 
              border: '1px solid var(--glass-border)', 
              borderRadius: '12px',
              color: 'white',
              minWidth: '180px'
            }}>
            <option>Tous les rôles</option>
            <option>ADMIN</option>
            <option>DOCTOR</option>
            <option>NURSE</option>
            <option>SECRETARY</option>
            <option>PATIENT</option>
          </select>
        </div>
      </div>

      {/* Users Table */}
      <div className="glass-panel">
        <table className="data-table" style={{ width: '100%' }}>
          <thead>
            <tr style={{ background: 'rgba(15, 23, 42, 0.4)', borderBottom: '1px solid var(--glass-border)' }}>
              <th style={{ padding: '1rem 1.5rem', textAlign: 'left', fontWeight: '600' }}>Utilisateur</th>
              <th style={{ padding: '1rem' }}>Rôle</th>
              <th style={{ padding: '1rem' }}>Dernier Accès</th>
              <th style={{ padding: '1rem' }}>Statut</th>
              <th style={{ padding: '1rem', textAlign: 'right', paddingRight: '1.5rem' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.map((u, idx) => (
              <tr 
                key={u.id}
                style={{
                  borderBottom: idx < filteredUsers.length - 1 ? '1px solid rgba(255,255,255,0.05)' : 'none',
                  background: idx % 2 === 0 ? 'rgba(15, 23, 42, 0.2)' : 'transparent',
                }}
                onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(42, 168, 224, 0.1)'}
                onMouseLeave={(e) => e.currentTarget.style.background = idx % 2 === 0 ? 'rgba(15, 23, 42, 0.2)' : 'transparent'}
              >
                <td style={{ padding: '1rem 1.5rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ 
                      width: '40px', 
                      height: '40px', 
                      borderRadius: '50%', 
                      background: `linear-gradient(135deg, var(--sky-blue), var(--brand-blue))`,
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'center',
                      fontSize: '0.9rem',
                      fontWeight: '700',
                      color: 'white'
                    }}>
                      {u.name.substring(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <div style={{ fontWeight: '600', color: 'var(--text-main)' }}>{u.name}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{u.email}</div>
                    </div>
                  </div>
                </td>
                <td style={{ padding: '1rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Shield size={14} style={{ color: getRoleColor(u.role) }} />
                    <span style={{ fontSize: '0.9rem', color: getRoleColor(u.role), fontWeight: '500' }}>{u.role}</span>
                  </div>
                </td>
                <td style={{ padding: '1rem', color: 'var(--text-muted)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.9rem' }}>
                    <Clock size={14} /> {u.lastLogin}
                  </div>
                </td>
                <td style={{ padding: '1rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    {u.status === 'ACTIF' ? (
                      <>
                        <CheckCircle size={14} style={{ color: 'var(--turquoise)' }} />
                        <span style={{ fontSize: '0.85rem', color: 'var(--turquoise)', fontWeight: '600' }}>ACTIF</span>
                      </>
                    ) : (
                      <>
                        <XCircle size={14} style={{ color: 'var(--text-muted)' }} />
                        <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: '600' }}>INACTIF</span>
                      </>
                    )}
                  </div>
                </td>
                <td style={{ padding: '1rem', textAlign: 'right', paddingRight: '1.5rem' }}>
                  <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                    <button 
                      className="btn btn-secondary" 
                      style={{ padding: '8px 12px', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '6px' }}
                      title="Éditer"
                    >
                      <Edit size={16} />
                    </button>
                    <button 
                      className="btn btn-secondary" 
                      style={{ padding: '8px 12px', fontSize: '0.9rem', color: 'var(--danger)', display: 'flex', alignItems: 'center', gap: '6px' }}
                      title="Supprimer"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {filteredUsers.length === 0 && (
        <div style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          <Users size={48} style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
          <p>Aucun utilisateur ne correspond à votre recherche</p>
        </div>
      )}
    </div>
  );
};

export default AdminUsers;
