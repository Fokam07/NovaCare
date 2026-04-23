import React from 'react';
import { 
  Calendar, 
  FileText, 
  History, 
  Clock,
  ArrowRight
} from 'lucide-react';

const PatientDashboard: React.FC = () => {
  // Mock data for demo
  const consultations = [
    { id: '1', date: '21/04/2026', doctor: 'Dr. Smith', reason: 'Contrôle annuel', status: 'Terminé' },
    { id: '2', date: '15/03/2026', doctor: 'Dr. Jones', reason: 'Grippe saisonnière', status: 'Terminé' },
  ];

  const prescriptions = [
    { id: '1', date: '21/04/2026', medicine: 'Amoxicilline', dosage: '500mg, 3x/jour', duration: '7 jours' },
    { id: '2', date: '15/03/2026', medicine: 'Doliprane', dosage: '1000mg, si douleur', duration: '5 jours' },
  ];

  return (
    <div className="animate-fade">
      {/* Header avec Logo */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2.5rem', paddingBottom: '2rem', borderBottom: '2px solid var(--glass-border)' }}>
        <div>
          <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem', fontWeight: 'bold', color: 'var(--text-main)' }}>
            🏥 Mon Espace Santé
          </h1>
          <p style={{ color: 'var(--text-muted)' }}>Consultation de votre historique médical</p>
        </div>
        <img src="/logo.png" alt="Nova Care" style={{ height: '80px', width: 'auto', objectFit: 'contain' }} />
      </div>
      <div className="stat-grid">
        <div className="glass-panel stat-card">
          <div className="stat-icon" style={{ background: 'rgba(42, 168, 224, 0.1)', color: 'var(--sky-blue)' }}>
            <Calendar size={28} />
          </div>
          <div>
            <p className="input-label" style={{ marginBottom: 4 }}>Prochain RDV</p>
            <h3 style={{ fontSize: '1.25rem' }}>28 Avril 2026</h3>
          </div>
        </div>
        <div className="glass-panel stat-card">
          <div className="stat-icon" style={{ background: 'rgba(38, 191, 165, 0.1)', color: 'var(--turquoise)' }}>
            <FileText size={28} />
          </div>
          <div>
            <p className="input-label" style={{ marginBottom: 4 }}>Ordonnances Actives</p>
            <h3 style={{ fontSize: '1.25rem' }}>2 nouvelles</h3>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h2 style={{ fontSize: '1.25rem' }}>Historique des Consultations</h2>
            <button className="btn btn-secondary" style={{ fontSize: '0.8rem', padding: '6px 12px' }}>Voir tout</button>
          </div>
          
          <table className="data-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Médecin</th>
                <th>Motif</th>
                <th>Statut</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {consultations.map(c => (
                <tr key={c.id}>
                  <td>{c.date}</td>
                  <td style={{ fontWeight: 600 }}>{c.doctor}</td>
                  <td>{c.reason}</td>
                  <td>
                    <span className="badge badge-success">{c.status}</span>
                  </td>
                  <td>
                    <button style={{ background: 'none', border: 'none', color: 'var(--sky-blue)', cursor: 'pointer' }}>
                      <ArrowRight size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="glass-panel" style={{ padding: '2rem' }}>
          <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem' }}>Mes Prescriptions</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {prescriptions.map(p => (
              <div key={p.id} style={{ 
                padding: '1rem', 
                background: 'rgba(15, 23, 42, 0.4)', 
                borderRadius: '12px',
                borderLeft: '4px solid var(--sky-blue)'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span style={{ fontWeight: 600 }}>{p.medicine}</span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{p.date}</span>
                </div>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>{p.dosage} • {p.duration}</p>
              </div>
            ))}
          </div>
          <button className="btn btn-primary" style={{ width: '100%', marginTop: '1.5rem' }}>
            Télécharger le dossier PDF
          </button>
        </div>
      </div>
    </div>
  );
};

export default PatientDashboard;
