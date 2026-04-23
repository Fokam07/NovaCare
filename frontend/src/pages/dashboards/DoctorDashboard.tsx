import React, { useState } from 'react';
import { 
  Users, 
  Stethoscope, 
  FileEdit, 
  Clock,
  Search,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

const DoctorDashboard: React.FC = () => {
  const [selectedPatient, setSelectedPatient] = useState<any>(null);

  const assignedPatients = [
    { id: 'PAT-001', name: 'Jean Dupont', age: 45, status: 'En attente', priority: 'CODE JAUNE' },
    { id: 'PAT-002', name: 'Marie Curie', age: 32, status: 'Urgent', priority: 'CODE ORANGE' },
    { id: 'PAT-003', name: 'Paul Atreides', age: 28, status: 'En attente', priority: 'CODE VERT' },
  ];

  return (
    <div className="animate-fade">
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: '2rem' }}>
        
        {/* Patient List Section */}
        <div className="glass-panel" style={{ padding: '2rem', height: 'fit-content' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h2 style={{ fontSize: '1.25rem' }}>Ma File d'Attente</h2>
            <span className="badge badge-warning">{assignedPatients.length} Patients</span>
          </div>

          <div className="input-group">
            <div className="input-wrapper">
              <Search className="input-icon" size={18} />
              <input type="text" placeholder="Rechercher..." style={{ padding: '10px 10px 10px 40px' }} />
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {assignedPatients.map(p => (
              <div 
                key={p.id} 
                onClick={() => setSelectedPatient(p)}
                style={{ 
                  padding: '1rem', 
                  background: selectedPatient?.id === p.id ? 'rgba(5, 150, 105, 0.15)' : 'var(--bg-dark)', 
                  borderRadius: '12px',
                  cursor: 'pointer',
                  border: selectedPatient?.id === p.id ? '1px solid var(--brand-green)' : '1px solid transparent',
                  transition: 'all 0.2s'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                  <span style={{ fontWeight: 600 }}>{p.name}</span>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{p.id}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.85rem' }}>{p.age} ans</span>
                  <span style={{ 
                    fontSize: '0.75rem', 
                    color: p.priority.includes('ORANGE') ? '#f97316' : '#eab308',
                    fontWeight: 700 
                  }}>{p.priority}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Consultation Form Section */}
        <div className="glass-panel" style={{ padding: '2rem' }}>
          {selectedPatient ? (
            <div className="animate-fade">
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem' }}>
                <div>
                  <h2 style={{ fontSize: '1.5rem' }}>Consultation : {selectedPatient.name}</h2>
                  <p style={{ color: 'var(--text-muted)' }}>Saisie du compte-rendu et des prescriptions</p>
                </div>
                <button className="btn btn-secondary" onClick={() => setSelectedPatient(null)}>Fermer</button>
              </div>

              <div className="input-group">
                <label className="input-label">Diagnostic & Observations</label>
                <textarea style={{ 
                  width: '100%', 
                  padding: '14px', 
                  background: 'var(--bg-dark)', 
                  border: '1px solid var(--glass-border)',
                  borderRadius: '12px',
                  color: 'var(--text-main)',
                  minHeight: '150px'
                }} placeholder="Résultats de l'examen clinique..."></textarea>
              </div>

              <div style={{ borderTop: '1px solid var(--glass-border)', margin: '2rem 0', paddingTop: '2rem' }}>
                <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>Prescription Médicale</h3>
                <div className="input-group">
                  <label className="input-label">Médicaments & Posologie</label>
                  <textarea style={{ 
                    width: '100%', 
                    padding: '14px', 
                    background: 'var(--bg-dark)', 
                    border: '1px solid var(--glass-border)',
                    borderRadius: '12px',
                    color: 'var(--text-main)',
                    minHeight: '100px'
                  }} placeholder="Nom médicament, dosage, fréquence..."></textarea>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem' }}>
                <button className="btn btn-primary" style={{ flex: 1 }}>
                  <CheckCircle2 size={20} /> Valider la Consultation
                </button>
                <button className="btn btn-secondary">
                  <AlertCircle size={20} /> Demander des examens Bio
                </button>
              </div>
            </div>
          ) : (
            <div style={{ 
              height: '400px', 
              display: 'flex', 
              flexDirection: 'column', 
              alignItems: 'center', 
              justifyContent: 'center',
              color: 'var(--text-muted)',
              textAlign: 'center'
            }}>
              <Stethoscope size={64} style={{ marginBottom: '1rem', opacity: 0.2 }} />
              <h3>Sélectionnez un patient</h3>
              <p>Choisissez un patient dans la file d'attente pour démarrer la consultation.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DoctorDashboard;
