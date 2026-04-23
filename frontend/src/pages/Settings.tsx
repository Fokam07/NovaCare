import React, { useState } from 'react';
import { Settings, Lock, Bell, Shield, Save, AlertCircle, CheckCircle2 } from 'lucide-react';
import api from '../api';
import { useAuth } from '../context/AuthContext';

interface FormState {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

interface NotificationSettings {
  emailNotifications: boolean;
  smsNotifications: boolean;
  appointmentReminders: boolean;
}

const SettingsPage: React.FC = () => {
  const { user } = useAuth();
  const [formState, setFormState] = useState<FormState>({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [notifications, setNotifications] = useState<NotificationSettings>({
    emailNotifications: true,
    smsNotifications: false,
    appointmentReminders: true,
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);

    if (formState.newPassword !== formState.confirmPassword) {
      setMessage({ type: 'error', text: 'Les mots de passe ne correspondent pas' });
      return;
    }

    if (formState.newPassword.length < 8) {
      setMessage({ type: 'error', text: 'Le mot de passe doit contenir au moins 8 caractères' });
      return;
    }

    setLoading(true);
    try {
      await api.post('/auth/change-password', {
        currentPassword: formState.currentPassword,
        newPassword: formState.newPassword,
      });

      setMessage({ type: 'success', text: 'Mot de passe changé avec succès!' });
      setFormState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });
    } catch (error: any) {
      setMessage({
        type: 'error',
        text: error.response?.data?.error || 'Erreur lors du changement de mot de passe',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleNotificationToggle = (key: keyof NotificationSettings) => {
    setNotifications(prev => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const saveNotifications = async () => {
    setLoading(true);
    try {
      // This would call an API endpoint to save preferences
      // For now, just show success
      setMessage({ type: 'success', text: 'Préférences mises à jour!' });
    } catch (error) {
      setMessage({ type: 'error', text: 'Erreur lors de la sauvegarde' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade" style={{ padding: '2rem' }}>
      <div style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '0.5rem' }}>
          <Settings size={32} style={{ color: 'var(--sky-blue)' }} />
          <h1 style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--text-main)' }}>⚙️ Paramètres</h1>
        </div>
        <p style={{ color: 'var(--text-muted)' }}>Gérez votre compte et vos préférences</p>
        <div style={{ marginTop: '0.5rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
          Connecté en tant que: <strong>{user?.prenom} {user?.nom}</strong> ({user?.role})
        </div>
      </div>

      {message && (
        <div
          style={{
            padding: '1rem',
            marginBottom: '2rem',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            background: message.type === 'success' ? '#22c55e20' : '#ef444420',
            border: `1px solid ${message.type === 'success' ? '#86efac' : '#fca5a5'}`,
          }}
        >
          {message.type === 'success' ? (
            <CheckCircle2 size={20} style={{ color: '#86efac' }} />
          ) : (
            <AlertCircle size={20} style={{ color: '#fca5a5' }} />
          )}
          <span style={{ color: message.type === 'success' ? '#86efac' : '#fca5a5' }}>
            {message.text}
          </span>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(500px, 1fr))', gap: '2rem' }}>
        {/* Change Password Section */}
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '1.5rem' }}>
            <Lock size={24} style={{ color: 'var(--sky-blue)' }} />
            <h2 style={{ fontSize: '1.25rem', fontWeight: '600' }}>Changer le Mot de Passe</h2>
          </div>

          <form onSubmit={handlePasswordChange} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                Mot de passe actuel
              </label>
              <input
                type="password"
                value={formState.currentPassword}
                onChange={e => setFormState(prev => ({ ...prev, currentPassword: e.target.value }))}
                required
                placeholder="Entrez votre mot de passe actuel"
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '1px solid var(--glass-border)',
                  borderRadius: '6px',
                  background: 'var(--glass)',
                  color: 'var(--text-main)',
                  fontFamily: 'inherit',
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                Nouveau mot de passe
              </label>
              <input
                type="password"
                value={formState.newPassword}
                onChange={e => setFormState(prev => ({ ...prev, newPassword: e.target.value }))}
                required
                placeholder="Entrez le nouveau mot de passe"
                minLength={8}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '1px solid var(--glass-border)',
                  borderRadius: '6px',
                  background: 'var(--glass)',
                  color: 'var(--text-main)',
                  fontFamily: 'inherit',
                }}
              />
              <small style={{ color: 'var(--text-muted)', display: 'block', marginTop: '0.25rem' }}>
                Minimum 8 caractères
              </small>
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                Confirmer le mot de passe
              </label>
              <input
                type="password"
                value={formState.confirmPassword}
                onChange={e => setFormState(prev => ({ ...prev, confirmPassword: e.target.value }))}
                required
                placeholder="Confirmez le nouveau mot de passe"
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '1px solid var(--glass-border)',
                  borderRadius: '6px',
                  background: 'var(--glass)',
                  color: 'var(--text-main)',
                  fontFamily: 'inherit',
                }}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary"
              style={{ width: '100%', marginTop: '1rem' }}
            >
              <Lock size={18} /> {loading ? 'Mise à jour...' : 'Changer le Mot de Passe'}
            </button>
          </form>
        </div>

        {/* Notification Preferences */}
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '1.5rem' }}>
            <Bell size={24} style={{ color: 'var(--turquoise)' }} />
            <h2 style={{ fontSize: '1.25rem', fontWeight: '600' }}>Préférences de Notifications</h2>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {[
              { key: 'emailNotifications' as const, label: 'Notifications par Email' },
              { key: 'smsNotifications' as const, label: 'Notifications par SMS' },
              { key: 'appointmentReminders' as const, label: 'Rappels de Rendez-vous' },
            ].map(pref => (
              <label key={pref.key} style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={notifications[pref.key]}
                  onChange={() => handleNotificationToggle(pref.key)}
                  style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                />
                <span style={{ fontWeight: '500' }}>{pref.label}</span>
              </label>
            ))}

            <button
              onClick={saveNotifications}
              disabled={loading}
              className="btn btn-primary"
              style={{ width: '100%', marginTop: '1rem' }}
            >
              <Save size={18} /> {loading ? 'Sauvegarde...' : 'Sauvegarder les Préférences'}
            </button>
          </div>
        </div>

        {/* Account Info */}
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '1.5rem' }}>
            <Shield size={24} style={{ color: 'var(--danger)' }} />
            <h2 style={{ fontSize: '1.25rem', fontWeight: '600' }}>Informations du Compte</h2>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>
                Prénom
              </div>
              <div style={{ fontWeight: '500' }}>{user?.prenom}</div>
            </div>

            <div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>
                Nom
              </div>
              <div style={{ fontWeight: '500' }}>{user?.nom}</div>
            </div>

            <div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>
                Email
              </div>
              <div style={{ fontWeight: '500' }}>{user?.email}</div>
            </div>

            <div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>
                Rôle
              </div>
              <div style={{ fontWeight: '500', color: 'var(--sky-blue)' }}>{user?.role}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
