import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { User, LogOut, ShieldCheck, Search, Activity, FileText } from 'lucide-react';
import api from '../api';

interface Patient {
  id: string;
  name: string;
  age: number;
  condition: string;
  risk: 'High' | 'Low' | 'Moderate';
  lastVisit: string;
}

const Dashboard: React.FC = () => {
  const { logout } = useAuth();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchPatients = async () => {
      try {
        const response = await api.get('/patients');
        setPatients(response.data);
      } catch (err: any) {
        setError("Impossible de récupérer les données médicales. Vérifiez votre connexion.");
        // Pour la démo si le backend n'est pas prêt, on met des données de simulation
        setPatients([
          { id: '1', name: 'Alice Martin', age: 45, condition: 'Hypertension', risk: 'Moderate', lastVisit: '2024-03-12' },
          { id: '2', name: 'Jean Dupont', age: 62, condition: 'Diabète Type 2', risk: 'High', lastVisit: '2024-03-15' },
          { id: '3', name: 'Sophie Laurent', age: 29, condition: 'Examen de routine', risk: 'Low', lastVisit: '2024-03-10' },
          { id: '4', name: 'Marc Bernard', age: 54, condition: 'Asthme', risk: 'Low', lastVisit: '2024-03-18' },
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchPatients();
  }, []);

  return (
    <div>
      <nav>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <ShieldCheck color="var(--primary)" size={28} />
          <h1 style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>Nova Care <span style={{ fontWeight: 300, fontSize: '0.8rem', opacity: 0.7 }}>Secure Portal</span></h1>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Dr. Administrateur</span>
          <button onClick={logout} style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'transparent', color: 'var(--text-muted)' }}>
            <LogOut size={18} /> Quitter
          </button>
        </div>
      </nav>

      <div className="container">
        <header style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <div>
            <h2 style={{ fontSize: '1.875rem' }}>Tableau de Bord</h2>
            <p style={{ color: 'var(--text-muted)' }}>Gestion sécurisée des dossiers patients sous chiffrement JWT.</p>
          </div>
          <div style={{ position: 'relative', width: '300px' }}>
            <Search size={18} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-muted)' }} />
            <input type="text" placeholder="Rechercher un dossier..." style={{ paddingLeft: '40px'}} />
          </div>
        </header>

        {error && <div className="error-msg">{error}</div>}

        {loading ? (
          <div style={{ textAlign: 'center', padding: '3rem' }}>Chargement des données sécurisées...</div>
        ) : (
          <div className="patient-grid">
            {patients.map((patient) => (
              <div key={patient.id} className="patient-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                  <div style={{ background: 'var(--primary)', padding: '10px', borderRadius: '8px' }}>
                    <User size={20} color="white" />
                  </div>
                  <span className={`badge ${patient.risk === 'High' ? 'badge-risk' : 'badge-stable'}`}>
                    {patient.risk} Risk
                  </span>
                </div>
                
                <h3 style={{ marginBottom: '0.25rem' }}>{patient.name}</h3>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                  {patient.age} ans • {patient.condition}
                </p>

                <div style={{ borderTop: '1px solid var(--glass-border)', paddingTop: '1rem', marginTop: '1rem', display: 'flex', gap: '1rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    <Activity size={14} /> Stable
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    <FileText size={14} /> Dossier complet
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
