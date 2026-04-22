import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, ArrowLeft, Check, AlertCircle, Loader2 } from 'lucide-react';
import api from '../api';

const ChangePasswordPage: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [formData, setFormData] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!formData.oldPassword || !formData.newPassword || !formData.confirmPassword) {
      setError('Tous les champs sont requis');
      return;
    }

    if (formData.newPassword !== formData.confirmPassword) {
      setError('Les nouveaux mots de passe ne correspondent pas');
      return;
    }

    if (formData.newPassword.length < 6) {
      setError('Le nouveau mot de passe doit contenir au moins 6 caractères');
      return;
    }

    if (formData.oldPassword === formData.newPassword) {
      setError('Le nouveau mot de passe doit être différent du mot de passe actuel');
      return;
    }

    setLoading(true);

    try {
      await api.post('/auth/change-password', {
        oldPassword: formData.oldPassword,
        newPassword: formData.newPassword
      });

      setSuccess('Mot de passe changé avec succès! Redirection...');
      setTimeout(() => navigate('/dashboard'), 1500);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Erreur lors du changement de mot de passe');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade">
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '2rem' }}>
        <button
          onClick={() => navigate(-1)}
          className="btn btn-secondary"
          style={{ padding: '8px', minWidth: 'auto' }}
        >
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 style={{ fontSize: '1.8rem', margin: 0 }}>Changement de Mot de Passe</h1>
          <p style={{ color: 'var(--text-muted)', margin: '4px 0 0 0' }}>
            Sécurisez votre compte en changeant votre mot de passe
          </p>
        </div>
      </div>

      <div style={{ maxWidth: '600px', margin: '0 auto' }}>
        {error && (
          <div style={{
            background: 'rgba(239, 68, 68, 0.1)',
            borderLeft: '4px solid var(--danger)',
            padding: '1rem',
            borderRadius: '8px',
            marginBottom: '1.5rem',
            color: '#fca5a5',
            display: 'flex',
            gap: '12px',
            alignItems: 'flex-start'
          }}>
            <AlertCircle size={20} style={{ marginTop: '2px', flexShrink: 0 }} />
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
            color: '#86efac',
            display: 'flex',
            gap: '12px',
            alignItems: 'center'
          }}>
            <Check size={20} />
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="glass-panel" style={{ padding: '2rem' }}>
          <div className="input-group">
            <label className="input-label">Mot de Passe Actuel *</label>
            <div className="input-wrapper">
              <Lock className="input-icon" size={20} />
              <input
                type="password"
                name="oldPassword"
                placeholder="••••••••"
                value={formData.oldPassword}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div style={{ borderTop: '1px solid var(--glass-border)', margin: '2rem 0', paddingTop: '2rem' }}>
            <h3 style={{ fontSize: '1.1rem', marginBottom: '1.5rem' }}>Nouveau Mot de Passe</h3>

            <div className="input-group">
              <label className="input-label">Nouveau Mot de Passe *</label>
              <div className="input-wrapper">
                <Lock className="input-icon" size={20} />
                <input
                  type="password"
                  name="newPassword"
                  placeholder="••••••••"
                  value={formData.newPassword}
                  onChange={handleChange}
                  required
                />
              </div>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                Minimum 6 caractères
              </p>
            </div>

            <div className="input-group">
              <label className="input-label">Confirmer le Nouveau Mot de Passe *</label>
              <div className="input-wrapper">
                <Lock className="input-icon" size={20} />
                <input
                  type="password"
                  name="confirmPassword"
                  placeholder="••••••••"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="btn btn-secondary"
              style={{ flex: 1 }}
            >
              Annuler
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              style={{ flex: 1 }}
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="animate-spin" size={18} /> Changement...
                </>
              ) : (
                <>
                  <Check size={18} /> Changer le Mot de Passe
                </>
              )}
            </button>
          </div>
        </form>

        <div className="glass-panel" style={{ marginTop: '2rem', padding: '1.5rem', borderLeft: '4px solid var(--sky-blue)' }}>
          <h4 style={{ color: 'var(--sky-blue)', marginBottom: '0.5rem' }}>💡 Conseils de Sécurité</h4>
          <ul style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0, paddingLeft: '1.5rem' }}>
            <li>Utilisez un mot de passe unique et complexe</li>
            <li>Incluez des majuscules, minuscules et chiffres</li>
            <li>Ne partagez jamais votre mot de passe</li>
            <li>Changez régulièrement votre mot de passe</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default ChangePasswordPage;
