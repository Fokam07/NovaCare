import React, { useState, useEffect } from 'react';
import { 
  Activity, 
  Users,
  Loader2,
  Thermometer
} from 'lucide-react';
import api from '../../api';
import NurseVitalSigns from './NurseVitalSigns';

interface Patient {
  id: string;
  nom: string;
  prenom: string;
  sexe: string;
  date_naissance: string;
  telephone: string;
  adresse: string;
  assigned_doctor_id?: string;
}

const NurseDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'vitals' | 'workload'>('vitals');
  const [myPatients, setMyPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch assigned patients
  useEffect(() => {
    fetchMyPatients();
  }, []);

  const fetchMyPatients = async () => {
    try {
      setLoading(true);
      const response = await api.get('/nurses/patients');
      const patients = Array.isArray(response.data.data) ? response.data.data : 
                       Array.isArray(response.data) ? response.data : [];
      setMyPatients(patients);
      console.log('✅ Patients assignés à l\'infirmière:', patients);
    } catch (error) {
      console.error('❌ Erreur lors de la récupération des patients:', error);
      setMyPatients([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade">
      {/* Header avec Logo */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2.5rem', paddingBottom: '2rem', borderBottom: '2px solid var(--glass-border)' }}>
        <div>
          <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem', fontWeight: 'bold', color: 'var(--text-main)' }}>
            👩‍⚕️ Dashboard Infirmière
          </h1>
          <p style={{ color: 'var(--text-muted)' }}>Suivi des patients et enregistrement des signes vitaux</p>
        </div>
        <img src="/logo.png" alt="Nova Care" style={{ height: '80px', width: 'auto', objectFit: 'contain' }} />
      </div>

      {/* Tab Navigation */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
        {[
          { id: 'vitals', icon: Activity, label: 'Signes Vitaux' },
          { id: 'workload', icon: Users, label: 'Mes Patients' }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            style={{
              padding: '10px 20px',
              background: activeTab === tab.id ? 'linear-gradient(135deg, var(--sky-blue), var(--brand-blue))' : 'var(--glass)',
              color: 'white',
              border: '1px solid var(--glass-border)',
              borderRadius: '12px',
              cursor: 'pointer',
              fontWeight: 600,
              transition: 'all 0.3s',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '0.95rem'
            }}
          >
            <Activity size={18} />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'vitals' && (
        <NurseVitalSigns />
      )}

      {activeTab === 'workload' && (
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <h2 style={{ marginBottom: '1.5rem' }}>👥 Ma Charge de Travail</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>Patients assignés par les docteurs pour suivi</p>
          
          {loading ? (
            <div style={{ textAlign: 'center', padding: '2rem' }}>
              <Loader2 className="animate-spin" size={24} style={{ margin: '0 auto' }} />
              <p style={{ marginTop: '1rem', color: 'var(--text-muted)' }}>Chargement des patients...</p>
            </div>
          ) : myPatients.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
              <Users size={48} style={{ opacity: 0.3, margin: '0 auto' }} />
              <p>Aucun patient assigné</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {myPatients.map((patient) => (
                <div
                  key={patient.id}
                  style={{
                    padding: '1.5rem',
                    background: 'var(--glass)',
                    borderRadius: '12px',
                    border: '1px solid var(--glass-border)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}
                >
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, marginBottom: '0.25rem', fontSize: '1rem' }}>
                      {patient.prenom} {patient.nom}
                    </div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                      ID: {patient.id}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      📍 {patient.adresse}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.25rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Thermometer size={14} />
                        Signes vitaux
                      </div>
                      <div style={{ fontWeight: 600 }}>À enregistrer</div>
                    </div>
                    <div style={{
                      padding: '0.5rem 1rem',
                      background: 'rgba(34, 197, 94, 0.2)',
                      color: 'var(--success)',
                      borderRadius: '8px',
                      fontSize: '0.85rem',
                      fontWeight: 600
                    }}>
                      ✓ Assigné
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default NurseDashboard;
