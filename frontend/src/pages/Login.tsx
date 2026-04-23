import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Loader2, ArrowRight } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api';

const Login: React.FC = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await api.post('/auth/login', { email, password });
      login(response.data.accessToken, response.data.user);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Connexion impossible. Vérifiez vos identifiants.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page animate-fade">
      <div className="glass-panel card-auth">
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <img src="/logo.png" alt="Nova Care" style={{ width: '180px', height: '180px', marginBottom: '2rem', display: 'block', margin: '0 auto 2rem', objectFit: 'contain' }} />
          <h1 style={{ fontSize: '2.2rem', marginBottom: '0.75rem', fontWeight: 'bold', color: 'var(--brand-blue)' }}>Bienvenue</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1rem', letterSpacing: '0.3px' }}>Connectez-vous à Nova Care</p>
        </div>

        {error && (
          <div style={{ 
            background: 'rgba(239, 68, 68, 0.1)', 
            borderLeft: '4px solid var(--danger)', 
            padding: '1rem', 
            borderRadius: '8px',
            marginBottom: '1.5rem',
            color: '#fca5a5',
            fontSize: '0.9rem'
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label className="input-label">Adresse E-mail</label>
            <div className="input-wrapper">
              <input
                type="email"
                placeholder="medecin@nova.care"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="input-group" style={{ marginBottom: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
              <label className="input-label" style={{ marginBottom: 0 }}>Mot de passe</label>
              <a href="#" style={{ fontSize: '0.8rem', color: 'var(--sky-blue)', textDecoration: 'none' }}>Oublié ?</a>
            </div>
            <div className="input-wrapper">
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '14px' }} disabled={loading}>
            {loading ? <Loader2 className="animate-spin" /> : (
              <>Se connecter <ArrowRight size={18} /></>
            )}
          </button>
        </form>


      </div>
    </div>
  );
};

export default Login;
