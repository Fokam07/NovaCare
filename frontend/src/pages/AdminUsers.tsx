import React, { useState, useEffect } from 'react';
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
import { useNavigate } from 'react-router-dom';
import api from '../api';

interface User {
  id: string;
  nom: string;
  prenom: string;
  email: string;
  role: string;
  created_at: string;
}

const AdminUsers: React.FC = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('Tous les rôles');
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [formData, setFormData] = useState({ nom: '', prenom: '', email: '', role: '' });

  // Fetch users from API
  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await api.get('/admin/users');
      setUsers(response.data || []);
      setError(null);
    } catch (err: any) {
      console.error('Error fetching users:', err);
      setError('Erreur lors du chargement des utilisateurs');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (user: User) => {
    setEditingUser(user);
    setFormData({ nom: user.nom, prenom: user.prenom, email: user.email, role: user.role });
    setShowModal(true);
  };

  const handleSaveEdit = async () => {
    if (!editingUser) return;
    try {
      await api.put(`/admin/users/${editingUser.id}`, formData);
      setUsers(users.map(u => u.id === editingUser.id ? { ...u, ...formData } : u));
      setShowModal(false);
      setEditingUser(null);
    } catch (err) {
      console.error('Error updating user:', err);
      setError('Erreur lors de la mise à jour');
    }
  };

  const handleDelete = async (userId: string) => {
    if (confirm('Êtes-vous sûr de vouloir supprimer cet utilisateur?')) {
      try {
        await api.delete(`/admin/users/${userId}`);
        setUsers(users.filter(u => u.id !== userId));
      } catch (err) {
        console.error('Error deleting user:', err);
        setError('Erreur lors de la suppression');
      }
    }
  };

  const handleResetPassword = async () => {
    if (!editingUser || !newPassword) {
      setError('Veuillez entrer un nouveau mot de passe');
      return;
    }

    if (newPassword.length < 8) {
      setError('Le mot de passe doit contenir au moins 8 caractères');
      return;
    }

    try {
      await api.put(`/admin/users/${editingUser.id}/reset-password`, { newPassword });
      setError(null);
      alert('Mot de passe réinitialisé avec succès!');
      setNewPassword('');
    } catch (err: any) {
      console.error('Error resetting password:', err);
      setError('Erreur lors de la réinitialisation du mot de passe');
    }
  };

  const filteredUsers = users.filter(u => {
    const roleMatches = roleFilter === 'Tous les rôles' || u.role === roleFilter;
    const fullName = `${u.nom} ${u.prenom}`;
    const searchMatches = 
      fullName.toLowerCase().includes(searchTerm.toLowerCase()) || 
      u.email.toLowerCase().includes(searchTerm.toLowerCase());
    return roleMatches && searchMatches;
  });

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

  if (loading) {
    return (
      <div className="animate-fade" style={{ padding: '2rem', textAlign: 'center' }}>
        <div>Chargement...</div>
        {error && <div style={{ color: 'red', marginTop: '1rem' }}>Erreur: {error}</div>}
      </div>
    );
  }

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
          <button 
            onClick={() => navigate('/admin/add-user')}
            className="btn btn-primary"
          >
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
              background: 'var(--white)', 
              border: '1px solid #e2e8f0', 
              borderRadius: '12px',
              color: 'var(--text-main)',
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
              <th style={{ padding: '1rem' }}>Date de Création</th>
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
                      {`${u.nom.substring(0, 1)}${u.prenom.substring(0, 1)}`.toUpperCase()}
                    </div>
                    <div>
                      <div style={{ fontWeight: '600', color: 'var(--text-main)' }}>{u.nom} {u.prenom}</div>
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
                    <Clock size={14} /> {new Date(u.created_at).toLocaleDateString('fr-FR')}
                  </div>
                </td>
                <td style={{ padding: '1rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <CheckCircle size={14} style={{ color: 'var(--turquoise)' }} />
                    <span style={{ fontSize: '0.85rem', color: 'var(--turquoise)', fontWeight: '600' }}>ACTIF</span>
                  </div>
                </td>
                <td style={{ padding: '1rem', textAlign: 'right', paddingRight: '1.5rem' }}>
                  <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                    <button 
                      className="btn btn-secondary" 
                      onClick={() => handleEdit(u)}
                      style={{ padding: '8px 12px', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '6px' }}
                      title="Éditer"
                    >
                      <Edit size={16} />
                    </button>
                    <button 
                      className="btn btn-secondary" 
                      onClick={() => handleDelete(u.id)}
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

      {/* Modal d'édition */}
      {showModal && (
        <div style={{ 
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, 
          background: 'rgba(0,0,0,0.5)', 
          display: 'flex', alignItems: 'center', justifyContent: 'center', 
          zIndex: 1000 
        }}>
          <div style={{ 
            background: 'var(--bg-dark)', 
            borderRadius: '16px', 
            padding: '2rem', 
            maxWidth: '500px', 
            width: '90%',
            border: '1px solid rgba(255,255,255,0.1)'
          }}>
            <h2 style={{ marginBottom: '1.5rem', color: 'var(--brand-green)' }}>Éditer l'utilisateur</h2>
            
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>Prénom</label>
              <input 
                type="text" 
                value={formData.prenom} 
                onChange={(e) => setFormData({...formData, prenom: e.target.value})}
                style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.05)', color: '#000' }}
              />
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>Nom</label>
              <input 
                type="text" 
                value={formData.nom} 
                onChange={(e) => setFormData({...formData, nom: e.target.value})}
                style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.05)', color: '#000' }}
              />
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>Email</label>
              <input 
                type="email" 
                value={formData.email} 
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.05)', color: '#000' }}
              />
            </div>

            <div style={{ marginBottom: '2rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>Rôle</label>
              <select 
                value={formData.role} 
                onChange={(e) => setFormData({...formData, role: e.target.value})}
                style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.05)', color: '#000' }}
              >
                <option value="ADMIN">Admin</option>
                <option value="DOCTOR">Médecin</option>
                <option value="NURSE">Infirmier</option>
                <option value="SECRETARY">Secrétaire</option>
                <option value="PATIENT">Patient</option>
              </select>
            </div>

            <hr style={{ border: 'none', borderTop: '1px solid rgba(255,255,255,0.1)', margin: '2rem 0' }} />

            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--danger)', fontSize: '0.9rem', fontWeight: '600' }}>🔐 Réinitialiser le mot de passe</label>
              <input 
                type="password" 
                placeholder="Nouveau mot de passe (min. 8 caractères)" 
                value={newPassword} 
                onChange={(e) => setNewPassword(e.target.value)}
                style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.05)', color: '#000' }}
              />
            </div>

            {error && (
              <div style={{ padding: '0.75rem', borderRadius: '8px', background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)', marginBottom: '1rem', fontSize: '0.9rem' }}>
                {error}
              </div>
            )}

            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              <button 
                onClick={() => setShowModal(false)}
                style={{ flex: 1, padding: '0.75rem', borderRadius: '8px', border: 'none', background: 'rgba(255,255,255,0.1)', color: 'white', cursor: 'pointer', minWidth: '100px' }}
              >
                Annuler
              </button>
              {newPassword && (
                <button 
                  onClick={handleResetPassword}
                  style={{ flex: 1, padding: '0.75rem', borderRadius: '8px', border: 'none', background: 'var(--danger)', color: 'white', cursor: 'pointer', fontWeight: '600', minWidth: '100px' }}
                >
                  🔐 Réinitialiser MDP
                </button>
              )}
              <button 
                onClick={handleSaveEdit}
                style={{ flex: 1, padding: '0.75rem', borderRadius: '8px', border: 'none', background: 'var(--brand-green)', color: 'white', cursor: 'pointer', fontWeight: '600', minWidth: '100px' }}
              >
                ✓ Enregistrer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminUsers;
