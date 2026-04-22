import React, { useState, useEffect } from 'react';
import { 
  Users, 
  UserPlus, 
  Search, 
  Edit, 
  Trash2, 
  Shield, 
  Mail,
  UserCheck,
  Loader2,
  X,
  Save
} from 'lucide-react';
import api from '../api';

interface User {
  id: string;
  nom: string;
  prenom: string;
  email: string;
  role: string;
  createdAt?: string;
}

const AdminUsers: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [formData, setFormData] = useState({
    nom: '',
    prenom: '',
    email: '',
    password: '',
    role: 'PATIENT'
  });

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await api.get('/admin/users');
      setUsers(response.data.users || []);
    } catch (error) {
      console.error('Failed to fetch users:', error);
      // Fallback demo data
      setUsers([
        { id: '1', nom: 'Admin', prenom: 'Alice', email: 'alice@novacare.com', role: 'ADMIN' },
        { id: '2', nom: 'Doctor', prenom: 'Bob', email: 'bob@novacare.com', role: 'DOCTOR' },
        { id: '3', nom: 'Nurse', prenom: 'Charlie', email: 'charlie@novacare.com', role: 'NURSE' },
        { id: '4', nom: 'Patient', prenom: 'David', email: 'david@gmail.com', role: 'PATIENT' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!formData.nom || !formData.prenom || !formData.email || !formData.password) {
      setError('Tous les champs sont requis');
      return;
    }

    try {
      await api.post('/admin/users', {
        nom: formData.nom,
        prenom: formData.prenom,
        email: formData.email,
        password: formData.password,
        role: formData.role
      });

      setSuccess('Utilisateur créé avec succès!');
      setFormData({ nom: '', prenom: '', email: '', password: '', role: 'PATIENT' });
      setShowCreateModal(false);
      fetchUsers();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Erreur lors de la création');
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer cet utilisateur?')) {
      return;
    }

    try {
      await api.delete(`/admin/users/${userId}`);
      setSuccess('Utilisateur supprimé!');
      fetchUsers();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Erreur lors de la suppression');
    }
  };

  const handleEditUser = (user: User) => {
    setEditingUser(user);
    setFormData({
      nom: user.nom,
      prenom: user.prenom,
      email: user.email,
      password: '',
      role: user.role
    });
    setShowCreateModal(true);
  };

  const handleUpdateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;

    setError('');
    setSuccess('');

    try {
      const updateData: any = {
        nom: formData.nom,
        prenom: formData.prenom,
        email: formData.email,
        role: formData.role
      };
      
      if (formData.password) {
        updateData.password = formData.password;
      }

      await api.put(`/admin/users/${editingUser.id}`, updateData);

      setSuccess('Utilisateur mis à jour!');
      setFormData({ nom: '', prenom: '', email: '', password: '', role: 'PATIENT' });
      setShowCreateModal(false);
      setEditingUser(null);
      fetchUsers();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Erreur lors de la mise à jour');
    }
  };

  const filteredUsers = users.filter(u =>
    `${u.prenom} ${u.nom}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="animate-fade">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
        <div>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 600 }}>Gestion des Utilisateurs</h2>
          <p style={{ color: 'var(--text-muted)' }}>Administrez les comptes et les accès du personnel et des patients.</p>
        </div>
        <button 
          onClick={() => {
            setEditingUser(null);
            setFormData({ nom: '', prenom: '', email: '', password: '', role: 'PATIENT' });
            setShowCreateModal(true);
          }}
          className="btn btn-primary"
        >
          <UserPlus size={20} /> Nouvel Utilisateur
        </button>
      </div>

      {error && (
        <div style={{
          background: 'rgba(239, 68, 68, 0.1)',
          borderLeft: '4px solid var(--danger)',
          padding: '1rem',
          borderRadius: '8px',
          marginBottom: '1.5rem',
          color: '#fca5a5'
        }}>
          {error}
        </div>
      )}

      {success && (
        <div style={{
          background: 'rgba(34, 197, 94, 0.1)',
          borderLeft: '4px solid var(--success)',
          padding: '1rem',
          borderRadius: '8px',
          marginBottom: '1.5rem',
          color: '#86efac'
        }}>
          {success}
        </div>
      )}

      <div className="glass-panel" style={{ padding: '1rem' }}>
        <div style={{ padding: '1rem', borderBottom: '1px solid var(--glass-border)', display: 'flex', gap: '1rem' }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <Search className="input-icon" size={18} />
            <input
              type="text"
              placeholder="Rechercher par nom, email..."
              style={{ width: '100%', padding: '12px 12px 12px 42px' }}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <div style={{ padding: '4rem', textAlign: 'center' }}>
            <Loader2 className="animate-spin" size={40} style={{ margin: '0 auto' }} />
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th style={{ paddingLeft: '1.5rem' }}>Utilisateur</th>
                <th>Rôle</th>
                <th>Email</th>
                <th style={{ textAlign: 'right', paddingRight: '1.5rem' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map(u => (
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
                        {u.prenom[0]}{u.nom[0]}
                      </div>
                      <div>
                        <div style={{ fontWeight: 600 }}>{u.prenom} {u.nom}</div>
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
                  <td>{u.email}</td>
                  <td style={{ textAlign: 'right', paddingRight: '1.5rem' }}>
                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                      <button
                        className="btn btn-secondary"
                        style={{ padding: '8px' }}
                        onClick={() => handleEditUser(u)}
                      >
                        <Edit size={16} />
                      </button>
                      <button
                        className="btn btn-secondary"
                        style={{ padding: '8px', color: '#fca5a5' }}
                        onClick={() => handleDeleteUser(u.id)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Modal Create/Edit */}
      {showCreateModal && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0, 0, 0, 0.8)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }} onClick={() => setShowCreateModal(false)}>
          <div
            className="glass-panel"
            style={{ maxWidth: '500px', width: '90%', padding: '2rem' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h2 style={{ fontSize: '1.3rem' }}>
                {editingUser ? 'Modifier Utilisateur' : 'Créer Utilisateur'}
              </h2>
              <button
                onClick={() => setShowCreateModal(false)}
                className="btn btn-secondary"
                style={{ padding: '8px', minWidth: 'auto' }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={editingUser ? handleUpdateUser : handleCreateUser}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="input-group">
                  <label className="input-label">Nom</label>
                  <input
                    type="text"
                    placeholder="Dupont"
                    value={formData.nom}
                    onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
                    required
                  />
                </div>
                <div className="input-group">
                  <label className="input-label">Prénom</label>
                  <input
                    type="text"
                    placeholder="Jean"
                    value={formData.prenom}
                    onChange={(e) => setFormData({ ...formData, prenom: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="input-group">
                <label className="input-label">Email</label>
                <input
                  type="email"
                  placeholder="user@novacare.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                />
              </div>

              <div className="input-group">
                <label className="input-label">Mot de Passe {editingUser && '(laisser vide pour garder)'}</label>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  required={!editingUser}
                />
              </div>

              <div className="input-group">
                <label className="input-label">Rôle</label>
                <select
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '12px',
                    background: 'rgba(15, 23, 42, 0.6)',
                    border: '1px solid var(--glass-border)',
                    borderRadius: '12px',
                    color: 'white',
                    cursor: 'pointer'
                  }}
                >
                  <option value="PATIENT">Patient</option>
                  <option value="NURSE">Infirmier(e)</option>
                  <option value="DOCTOR">Médecin</option>
                  <option value="ADMIN">Administrateur</option>
                </select>
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="btn btn-secondary"
                  style={{ flex: 1 }}
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ flex: 1 }}
                >
                  <Save size={18} /> {editingUser ? 'Mettre à jour' : 'Créer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminUsers;
