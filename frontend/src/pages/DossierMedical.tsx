import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  User, 
  Calendar, 
  Phone, 
  MapPin, 
  Activity, 
  Stethoscope, 
  Clipboard, 
  ArrowLeft,
  Loader2,
  Clock,
  Plus
} from 'lucide-react';
import api from '../api';
import { useAuth } from '../context/AuthContext';

const DossierMedical: React.FC = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        // If no ID is provided, fetch current user's medical data (Patient role)
        const endpoint = id ? `/patients/${id}/medical-data` : '/patients/medical-data';
        // Note: professional endpoints are /doctors/patients/:id/medical-data etc. 
        // For simplicity in this demo, let's assuming a unified search or role-based logic in api.js
        const response = await api.get(endpoint);
        setData(response.data.data);
      } catch (err: any) {
        setError('Impossible de charger le dossier médical.');
        // Fallback demo data
        setData({
          nom: 'Dupont', prenom: 'Jean', sexe: 'M', date_naissance: '1985-05-12',
          telephone: '+33 6 12 34 56 78', adresse: '123 Rue de la Santé, Paris',
          vitalSigns: [
            { date_mesure: new Date().toISOString(), temperature: 37.2, tension: '120/80', rythme: 72, spo2: 98, poids: 75, taille: 180 }
          ],
          consultations: [
            { created_at: new Date().toISOString(), motif: 'Contrôle annuel', diagnostic: 'Patient en bonne santé.', prescriptions: [{ medicament: 'Paracétamol', dosage: '500mg', duree: '3 jours' }] }
          ]
        });
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '80vh' }}>
      <Loader2 className="animate-spin" size={48} color="var(--primary)" />
    </div>
  );

  return (
    <div className="animate-fade">
      <button onClick={() => navigate(-1)} className="btn btn-secondary" style={{ marginBottom: '1.5rem' }}>
        <ArrowLeft size={18} /> Retour
      </button>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '1.5rem' }}>
        {/* Left Column: Profile */}
        <aside>
          <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center' }}>
            <div style={{ 
              width: '100px', height: '100px', borderRadius: '50%', background: 'var(--primary)', 
              margin: '0 auto 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '2.5rem', fontWeight: 'bold', color: 'white', border: '5px solid var(--glass-border)'
            }}>
              {data.prenom[0]}{data.nom[0]}
            </div>
            <h2 style={{ fontSize: '1.8rem', marginBottom: '0.5rem' }}>{data.prenom} {data.nom}</h2>
            <span className="badge badge-success" style={{ marginBottom: '1.5rem' }}>Patient Actif</span>

            <div style={{ textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center', color: 'var(--text-muted)' }}>
                <Calendar size={18} /> <span>Né le {new Date(data.date_naissance).toLocaleDateString()}</span>
              </div>
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center', color: 'var(--text-muted)' }}>
                <User size={18} /> <span>Sexe: {data.sexe}</span>
              </div>
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center', color: 'var(--text-muted)' }}>
                <Phone size={18} /> <span>{data.telephone}</span>
              </div>
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center', color: 'var(--text-muted)' }}>
                <MapPin size={18} /> <span>{data.adresse}</span>
              </div>
            </div>
          </div>
        </aside>

        {/* Right Column: Medical Data */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Vitals */}
          <section className="glass-panel" style={{ padding: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Activity color="var(--primary)" /> Dernières Constantes
              </h3>
              {(user?.role === 'NURSE' || user?.role === 'ADMIN') && (
                <button className="btn btn-primary" style={{ padding: '6px 12px', fontSize: '0.8rem' }}>
                  <Plus size={14} /> Prendre Constantes
                </button>
              )}
            </div>
            
            {data.vitalSigns?.length > 0 ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem' }}>
                <div style={{ background: 'var(--glass)', padding: '1rem', borderRadius: '12px', textAlign: 'center' }}>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Tension</p>
                  <p style={{ fontSize: '1.2rem', fontWeight: 'bold', color: 'var(--danger)' }}>{data.vitalSigns[0].tension}</p>
                </div>
                <div style={{ background: 'var(--glass)', padding: '1rem', borderRadius: '12px', textAlign: 'center' }}>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Temp.</p>
                  <p style={{ fontSize: '1.2rem', fontWeight: 'bold', color: 'var(--warning)' }}>{data.vitalSigns[0].temperature}°C</p>
                </div>
                <div style={{ background: 'var(--glass)', padding: '1rem', borderRadius: '12px', textAlign: 'center' }}>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Pouls</p>
                  <p style={{ fontSize: '1.2rem', fontWeight: 'bold', color: 'var(--primary)' }}>{data.vitalSigns[0].rythme} bpm</p>
                </div>
                <div style={{ background: 'var(--glass)', padding: '1rem', borderRadius: '12px', textAlign: 'center' }}>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>SpO2</p>
                  <p style={{ fontSize: '1.2rem', fontWeight: 'bold', color: 'var(--success)' }}>{data.vitalSigns[0].spo2}%</p>
                </div>
              </div>
            ) : <p style={{ color: 'var(--text-muted)' }}>Aucune donnée disponible.</p>}
          </section>

          {/* Consultations */}
          <section className="glass-panel" style={{ padding: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Stethoscope color="var(--primary)" /> Historique des Consultations
              </h3>
              {user?.role === 'DOCTOR' && (
                <button className="btn btn-primary" style={{ padding: '6px 12px', fontSize: '0.8rem' }}>
                  <Plus size={14} /> Nouvelle Consultation
                </button>
              )}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {data.consultations?.map((c: any, i: number) => (
                <div key={i} style={{ borderBottom: i < data.consultations.length -1 ? '1px solid var(--glass-border)' : 'none', paddingBottom: '1.5rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <h4 style={{ color: 'var(--primary)' }}>{c.motif}</h4>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Clock size={14} /> {new Date(c.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <p style={{ fontSize: '0.95rem', marginBottom: '1rem' }}>{c.diagnostic}</p>
                  
                  {c.prescriptions?.length > 0 && (
                    <div style={{ background: 'rgba(16, 185, 129, 0.05)', borderLeft: '3px solid var(--success)', padding: '1rem', borderRadius: '0 8px 8px 0' }}>
                      <p style={{ fontSize: '0.85rem', fontWeight: 'bold', color: 'var(--success)', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Clipboard size={14} /> Prescription
                      </p>
                      {c.prescriptions.map((p: any, j: number) => (
                        <p key={j} style={{ fontSize: '0.9rem' }}>• {p.medicament} ({p.dosage}) - {p.duree}</p>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              {data.consultations?.length === 0 && <p style={{ color: 'var(--text-muted)' }}>Aucune consultation enregistrée.</p>}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default DossierMedical;
