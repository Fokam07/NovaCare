import React, { useState, useEffect } from 'react';
import { Plus, Users, Heart, Search, AlertCircle, CheckCircle2, Clock, UserPlus, Loader2 } from 'lucide-react';
import api from '../../api';

interface Patient {
  id: string;
  nom: string;
  prenom: string;
  dateNaissance: string;
  sexe: string;
  telephone: string;
  adresse: string;
  specialtyId?: string;
}

interface Doctor {
  id: string;
  user?: {
    nom: string;
    prenom: string;
    email: string;
  };
  speciality_id: string;
  is_available?: boolean;
  specialty?: {
    name: string;
  };
}

interface Specialty {
  id: string;
  name: string;
  description?: string;
}

interface WaitingListItem {
  patientId: string;
  patientNom: string;
  status: string;
}

const SecretaryDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'create' | 'assign' | 'waiting'>('create');
  const [patients, setPatients] = useState<Patient[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [specialties, setSpecialties] = useState<Specialty[]>([]);
  const [waitingList, setWaitingList] = useState<WaitingListItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  // Form states
  const [formData, setFormData] = useState({
    nom: '',
    prenom: '',
    sexe: 'M',
    dateNaissance: '',
    telephone: '',
    adresse: ''
  });

  const [assignData, setAssignData] = useState({
    doctorId: '',
    specialtyId: ''
  });

  // Fetch data on mount
  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    setLoading(true);
    try {
      const [specRes, patRes] = await Promise.all([
        api.get('/secretary/specialties'),
        api.get('/patients')
      ]);
      // API returns specialties in response.data.data
      setSpecialties(specRes.data.data || specRes.data || []);
      setPatients(patRes.data.data || []);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePatient = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await api.post('/secretary/patients', {
        nom: formData.nom,
        prenom: formData.prenom,
        sexe: formData.sexe,
        date_naissance: formData.dateNaissance,
        telephone: formData.telephone,
        adresse: formData.adresse
      });

      // API returns patient in response.data.patient or response.data.data
      const newPatient = response.data.patient || response.data.data;
      if (newPatient) {
        // Map the response to our Patient interface
        const mappedPatient: Patient = {
          id: newPatient.id,
          nom: newPatient.nom,
          prenom: newPatient.prenom,
          dateNaissance: newPatient.date_naissance || '',
          sexe: newPatient.sexe,
          telephone: newPatient.telephone,
          adresse: newPatient.adresse
        };
        setPatients([...patients, mappedPatient]);
      }
      
      setFormData({
        nom: '',
        prenom: '',
        sexe: 'M',
        dateNaissance: '',
        telephone: '',
        adresse: ''
      });
      alert('✅ Patient créé avec succès!');
      setActiveTab('assign');
    } catch (error: any) {
      alert('❌ Erreur: ' + (error.response?.data?.error || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleAssignDoctor = async () => {
    if (!selectedPatient || !assignData.doctorId) {
      alert('Sélectionnez un patient et un médecin');
      return;
    }

    setLoading(true);
    try {
      const response = await api.post(
        `/secretary/patients/${selectedPatient.id}/doctor`,
        { doctor_id: assignData.doctorId }
      );

      alert('✅ Médecin assigné avec succès!');
      setSelectedPatient(null);
      setAssignData({ doctorId: '', specialtyId: '' });
      // Refresh patients list
      const patRes = await api.get('/patients');
      setPatients(patRes.data.data || []);
    } catch (error: any) {
      alert('❌ Erreur: ' + (error.response?.data?.error || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleFetchAvailableDoctors = async () => {
    if (!assignData.specialtyId) {
      alert('Sélectionnez une spécialité');
      return;
    }

    setLoading(true);
    try {
      const response = await api.get('/secretary/doctors/available', {
        params: { specialty_id: assignData.specialtyId }
      });
      // API returns doctors in response.data.data or response.data.doctors
      const doctorsList = response.data.data || response.data.doctors || [];
      setDoctors(doctorsList);
    } catch (error) {
      console.error('Error fetching doctors:', error);
      alert('Erreur lors du chargement des médecins');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveFromWaitingList = async (patientId: string) => {
    setLoading(true);
    try {
      await api.delete(`/secretary/waiting-list/${patientId}`);
      setWaitingList(waitingList.filter(item => item.patientId !== patientId));
      alert('✅ Patient retiré de la liste d\'attente');
    } catch (error: any) {
      alert('❌ Erreur: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const filteredPatients = patients.filter(p =>
    `${p.prenom} ${p.nom}`.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="animate-fade" style={{ padding: '2rem' }}>
      {/* Header avec Logo */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2.5rem', paddingBottom: '2rem', borderBottom: '2px solid var(--glass-border)' }}>
        <div>
          <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem', fontWeight: 'bold', color: 'var(--text-main)' }}>
            📋 Gestion Patients
          </h1>
          <p style={{ color: 'var(--text-muted)' }}>Créer, assigner et gérer les patients</p>
        </div>
        <img src="/logo.png" alt="Nova Care" style={{ height: '80px', width: 'auto', objectFit: 'contain' }} />
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
        {(['create', 'assign', 'waiting'] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              padding: '10px 20px',
              background: activeTab === tab ? 'var(--sky-blue)' : 'var(--glass)',
              color: 'white',
              border: '1px solid var(--glass-border)',
              borderRadius: '12px',
              cursor: 'pointer',
              fontWeight: 600,
              transition: 'all 0.3s'
            }}
          >
            {tab === 'create' && '➕ Créer Patient'}
            {tab === 'assign' && '🔗 Assigner Médecin'}
            {tab === 'waiting' && '⏳ Liste d\'Attente'}
          </button>
        ))}
      </div>

      {/* CREATE TAB */}
      {activeTab === 'create' && (
        <div className="glass-panel" style={{ padding: '2rem', maxWidth: '600px' }}>
          <h2 style={{ marginBottom: '2rem', fontSize: '1.5rem' }}>Créer un nouveau patient</h2>
          <form onSubmit={handleCreatePatient}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="input-group">
                <label className="input-label">Nom</label>
                <input
                  type="text"
                  value={formData.nom}
                  onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
                  placeholder="Dupont"
                  required
                />
              </div>
              <div className="input-group">
                <label className="input-label">Prénom</label>
                <input
                  type="text"
                  value={formData.prenom}
                  onChange={(e) => setFormData({ ...formData, prenom: e.target.value })}
                  placeholder="Jean"
                  required
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="input-group">
                <label className="input-label">Sexe</label>
                <select
                  value={formData.sexe}
                  onChange={(e) => setFormData({ ...formData, sexe: e.target.value })}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', background: 'var(--white)', color: 'var(--text-main)', border: '1px solid #e2e8f0' }}
                >
                  <option value="M">Homme</option>
                  <option value="F">Femme</option>
                </select>
              </div>
              <div className="input-group">
                <label className="input-label">Date de Naissance</label>
                <input
                  type="date"
                  value={formData.dateNaissance}
                  onChange={(e) => setFormData({ ...formData, dateNaissance: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="input-group">
              <label className="input-label">Téléphone</label>
              <input
                type="tel"
                value={formData.telephone}
                onChange={(e) => setFormData({ ...formData, telephone: e.target.value })}
                placeholder="+33612345678"
              />
            </div>

            <div className="input-group">
              <label className="input-label">Adresse</label>
              <input
                type="text"
                value={formData.adresse}
                onChange={(e) => setFormData({ ...formData, adresse: e.target.value })}
                placeholder="123 Rue de la Paix, Paris"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%',
                padding: '12px',
                background: loading ? 'var(--text-muted)' : 'linear-gradient(135deg, var(--sky-blue), var(--brand-blue))',
                color: 'white',
                border: 'none',
                borderRadius: '12px',
                fontWeight: 'bold',
                cursor: loading ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px'
              }}
            >
              {loading ? <Loader2 className="animate-spin" size={18} /> : <Plus size={18} />}
              {loading ? 'Création...' : 'Créer Patient'}
            </button>
          </form>
        </div>
      )}

      {/* ASSIGN TAB */}
      {activeTab === 'assign' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: '2rem' }}>
          {/* Patient Selection */}
          <div className="glass-panel" style={{ padding: '2rem', height: 'fit-content' }}>
            <h3 style={{ marginBottom: '1rem' }}>Sélectionner Patient</h3>
            <div className="input-group">
              <div style={{ position: 'relative' }}>
                <Search className="input-icon" size={18} />
                <input
                  type="text"
                  placeholder="Rechercher..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={{ paddingLeft: '40px' }}
                />
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '400px', overflowY: 'auto' }}>
              {filteredPatients.map(p => (
                <div
                  key={p.id}
                  onClick={() => setSelectedPatient(p)}
                  style={{
                    padding: '1rem',
                    background: selectedPatient?.id === p.id ? 'rgba(42, 168, 224, 0.2)' : 'var(--glass)',
                    border: selectedPatient?.id === p.id ? '2px solid var(--sky-blue)' : '1px solid var(--glass-border)',
                    borderRadius: '12px',
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                >
                  <div style={{ fontWeight: 600 }}>{p.prenom} {p.nom}</div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{p.id}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Doctor Assignment */}
          {selectedPatient && (
            <div className="glass-panel" style={{ padding: '2rem', animation: 'fadeIn 0.3s' }}>
              <h3 style={{ marginBottom: '1.5rem' }}>Assigner Médecin à {selectedPatient.prenom}</h3>

              <div className="input-group">
                <label className="input-label">Spécialité Requise</label>
                <select
                  value={assignData.specialtyId}
                  onChange={(e) => setAssignData({ ...assignData, specialtyId: e.target.value })}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', background: 'var(--white)', color: 'var(--text-main)', border: '1px solid #e2e8f0' }}
                >
                  <option value="">-- Sélectionner --</option>
                  {specialties.map(s => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>

              <button
                onClick={handleFetchAvailableDoctors}
                disabled={loading || !assignData.specialtyId}
                style={{
                  width: '100%',
                  padding: '10px',
                  background: loading || !assignData.specialtyId ? 'var(--text-muted)' : 'var(--sky-blue)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  marginBottom: '1.5rem',
                  cursor: loading || !assignData.specialtyId ? 'not-allowed' : 'pointer',
                  fontWeight: 600
                }}
              >
                {loading ? '⏳ Recherche...' : '🔍 Médecins Disponibles'}
              </button>

              {doctors.length > 0 && (
                <>
                  <div className="input-group">
                    <label className="input-label">Sélectionner Médecin</label>
                    <select
                      value={assignData.doctorId}
                      onChange={(e) => setAssignData({ ...assignData, doctorId: e.target.value })}
                      style={{ width: '100%', padding: '10px', borderRadius: '8px', background: 'var(--white)', color: 'var(--text-main)', border: '1px solid #e2e8f0' }}
                    >
                      <option value="">-- Sélectionner --</option>
                      {doctors.map(d => (
                        <option key={d.id} value={d.id}>
                          {d.user?.prenom} {d.user?.nom} {d.is_available ? '✓ Disponible' : '(Indisponible)'}
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    onClick={handleAssignDoctor}
                    disabled={loading || !assignData.doctorId}
                    style={{
                      width: '100%',
                      padding: '12px',
                      background: loading || !assignData.doctorId ? 'var(--text-muted)' : 'linear-gradient(135deg, var(--turquoise), var(--sky-blue))',
                      color: 'white',
                      border: 'none',
                      borderRadius: '12px',
                      fontWeight: 'bold',
                      cursor: loading || !assignData.doctorId ? 'not-allowed' : 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px'
                    }}
                  >
                    {loading ? <Loader2 className="animate-spin" size={18} /> : <CheckCircle2 size={18} />}
                    {loading ? 'Assignation...' : 'Assigner Médecin'}
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      )}

      {/* WAITING LIST TAB */}
      {activeTab === 'waiting' && (
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <h2 style={{ marginBottom: '2rem' }}>⏳ Liste d'Attente</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>Patients en attente d'assignation à un médecin</p>

          {waitingList.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem' }}>
              <CheckCircle2 size={48} style={{ color: 'var(--turquoise)', margin: '0 auto 1rem' }} />
              <p style={{ color: 'var(--text-muted)' }}>Aucun patient en attente</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {waitingList.map((item, idx) => (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '1rem',
                    background: 'var(--glass)',
                    borderRadius: '12px',
                    border: '1px solid var(--glass-border)'
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600 }}>{item.patientNom}</div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Status: {item.status}</div>
                  </div>
                  <button
                    onClick={() => handleRemoveFromWaitingList(item.patientId)}
                    disabled={loading}
                    style={{
                      padding: '8px 16px',
                      background: 'var(--danger)',
                      color: 'white',
                      border: 'none',
                      borderRadius: '8px',
                      cursor: loading ? 'not-allowed' : 'pointer'
                    }}
                  >
                    Retirer
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SecretaryDashboard;
