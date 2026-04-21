import React from 'react';
import { Link } from 'react-router-dom';

const Register: React.FC = () => {
  return (
    <div className="auth-page">
      <div className="glass-panel card-auth">
        <h1>Inscription</h1>
        <p>Rejoignez Nova Care</p>
        <Link to="/login" style={{ color: 'var(--sky-blue)' }}>Déjà un compte ? Connectez-vous</Link>
      </div>
    </div>
  );
};

export default Register;
