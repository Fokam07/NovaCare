import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Loader2, ArrowRight, Mail, Lock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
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
    <div style={{ display: 'flex', minHeight: '100vh', width: '100%' }}>
      {/* Gauche - Formulaire */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 20px', backgroundColor: 'var(--bg-dark)' }} className="animate-fade">
        <div style={{ width: '100%', maxWidth: '420px' }}>
          <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <img src="/logo.png" alt="Nova Care" style={{ width: '120px', height: '120px', marginBottom: '1.5rem', display: 'block', margin: '0 auto 1.5rem', objectFit: 'contain' }} />
            <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem', fontWeight: '700', color: 'var(--brand-green)' }}>Connexion</h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', letterSpacing: '0.2px' }}>Nova Care - Système de Gestion Médicale</p>
          </div>

          {error && (
            <div style={{ 
              background: 'rgba(239, 68, 68, 0.1)', 
              borderLeft: '4px solid var(--danger)', 
              padding: '1rem', 
              borderRadius: '8px',
              marginBottom: '1.75rem',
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
                <Mail size={18} className="input-icon" />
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
              <label className="input-label">Mot de passe</label>
              <div className="input-wrapper">
                <Lock size={18} className="input-icon" />
                <input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '14px', fontSize: '1rem', fontWeight: '600' }} disabled={loading}>
              {loading ? <Loader2 className="animate-spin" /> : (
                <>Se connecter <ArrowRight size={18} /></>
              )}
            </button>
          </form>
        </div>
      </div>

      {/* Droite - Gradient professionnel */}
      <div style={{ 
        flex: 1, 
        background: 'linear-gradient(135deg, var(--brand-green) 0%, var(--brand-turquoise) 50%, #0d9488 100%)',
        backgroundSize: 'cover', 
        backgroundPosition: 'center',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        position: 'relative'
      }} className="animate-fade">
        {/* Overlay texte */}
        <div style={{ 
          textAlign: 'center', 
          color: 'white',
          zIndex: 10,
          padding: '40px'
        }}>
          <h2 style={{ fontSize: '2.5rem', fontWeight: 'bold', marginBottom: '1rem', textShadow: '0 2px 10px rgba(0,0,0,0.2)' }}>
            Nova Care
          </h2>
          <p style={{ fontSize: '1.2rem', marginBottom: '2rem', textShadow: '0 1px 5px rgba(0,0,0,0.2)' }}>
            Système de Gestion Médicale
          </p>
          <div style={{ fontSize: '0.95rem', lineHeight: '1.8', opacity: 0.9, textShadow: '0 1px 3px rgba(0,0,0,0.2)' }}>
            <p>✓ Sécurité Renforcée</p>
            <p>✓ Données Chiffrées</p>
            <p>✓ Accès Sécurisé</p>
          </div>
        </div>
      </div>

      {/* Responsive: masquer droite sur très petit écran */}
      <style>{`
        @media (max-width: 768px) {
          div[style*="backgroundImage"] {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
};

export default Login;
