import React, { useState, useEffect } from 'react';
import { UserPlus, ArrowLeft, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../api';

interface FormData {
  nom: string;
  prenom: string;
  email: string;
  password: string;
  confirmPassword: string;
  role: 'ADMIN' | 'DOCTOR' | 'NURSE' | 'PATIENT' | 'SECRETARY' | '';
  specialite?: string;
  numero_ordre?: string;
  service?: string;
  sexe?: string;
  date_naissance?: string;
  telephone?: string;
  adresse?: string;
}

interface Specialty {
  id: string;
  name: string;
}

const AddUser: React.FC = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState<FormData>({
    nom: '',
    prenom: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: '',
    specialite: '',
    numero_ordre: '',
    service: '',
    sexe: 'M',
    date_naissance: '',
    telephone: '',
    adresse: '',
  });

  const [specialties, setSpecialties] = useState<Specialty[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    fetchSpecialties();
  }, []);

  const fetchSpecialties = async () => {
    try {
      const response = await api.get('/specialties');
      setSpecialties(response.data || []);
    } catch (err) {
      console.error('Error fetching specialties:', err);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
    if (error) setError(null);
  };

  const validateForm = (): boolean => {
    if (!formData.nom || !formData.prenom || !formData.email || !formData.password || !formData.role) {
      setError('Tous les champs obligatoires doivent être remplis');
      return false;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Les mots de passe ne correspondent pas');
      return false;
    }

    if (formData.password.length < 8) {
      setError('Le mot de passe doit contenir au moins 8 caractères');
      return false;
    }

    if (formData.email.indexOf('@') === -1) {
      setError('Email invalide');
      return false;
    }

    if ((formData.role === 'DOCTOR' || formData.role === 'NURSE') && !formData.specialite) {
      setError('La spécialité est requise pour les médecins et infirmiers');
      return false;
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!validateForm()) return;

    setLoading(true);
    try {
      const payload: any = {
        nom: formData.nom,
        prenom: formData.prenom,
        email: formData.email,
        password: formData.password,
        role: formData.role,
      };

      if (formData.role === 'DOCTOR') {
        payload.specialite = formData.specialite;
        if (formData.numero_ordre) payload.numero_ordre = formData.numero_ordre;
      } else if (formData.role === 'NURSE') {
        payload.specialite = formData.specialite;
        if (formData.service) payload.service = formData.service;
      } else if (formData.role === 'PATIENT') {
        payload.sexe = formData.sexe;
        payload.date_naissance = formData.date_naissance;
        if (formData.telephone) payload.telephone = formData.telephone;
        if (formData.adresse) payload.adresse = formData.adresse;
      }

      await api.post('/admin/users', payload);
      setSuccess(true);
      
      setTimeout(() => {
        navigate('/admin/users');
      }, 1500);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Erreur lors de la création de l\'utilisateur');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade" style={{ padding: '2rem' }}>
      <button
        onClick={() => navigate(-1)}
        style={{
          background: 'none',
          border: 'none',
          color: 'var(--sky-blue)',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          marginBottom: '2rem',
          fontSize: '1rem',
          fontWeight: '500',
        }}
      >
        <ArrowLeft size={20} /> Retour
      </button>

      <div style={{ maxWidth: '600px', margin: '0 auto' }}>
        <div style={{ marginBottom: '2rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '0.5rem' }}>
            <UserPlus size={32} style={{ color: 'var(--sky-blue)' }} />
            <h1 style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--text-main)' }}>
              ➕ Ajouter un Utilisateur
            </h1>
          </div>
          <p style={{ color: 'var(--text-muted)' }}>Créer un nouveau compte utilisateur</p>
        </div>

        {error && (
          <div
            style={{
              padding: '1rem',
              marginBottom: '1.5rem',
              borderRadius: '8px',
              background: '#ef444420',
              border: '1px solid #fca5a5',
              color: '#fca5a5',
            }}
          >
            {error}
          </div>
        )}

        {success && (
          <div
            style={{
              padding: '1rem',
              marginBottom: '1.5rem',
              borderRadius: '8px',
              background: '#22c55e20',
              border: '1px solid #86efac',
              color: '#86efac',
            }}
          >
            ✅ Utilisateur créé avec succès! Redirection en cours...
          </div>
        )}

        <form onSubmit={handleSubmit} className="glass-panel" style={{ padding: '2rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                Prénom *
              </label>
              <input
                type="text"
                name="prenom"
                value={formData.prenom}
                onChange={handleChange}
                placeholder="Jean"
                required
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '1px solid var(--glass-border)',
                  borderRadius: '6px',
                  background: 'var(--glass)',
                  color: 'var(--text-main)',
                }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                Nom *
              </label>
              <input
                type="text"
                name="nom"
                value={formData.nom}
                onChange={handleChange}
                placeholder="Smith"
                required
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '1px solid var(--glass-border)',
                  borderRadius: '6px',
                  background: 'var(--glass)',
                  color: 'var(--text-main)',
                }}
              />
            </div>
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
              Email *
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="user@example.com"
              required
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1px solid var(--glass-border)',
                borderRadius: '6px',
                background: 'var(--glass)',
                color: 'var(--text-main)',
              }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                Mot de passe *
              </label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
                required
                minLength={8}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '1px solid var(--glass-border)',
                  borderRadius: '6px',
                  background: 'var(--glass)',
                  color: 'var(--text-main)',
                }}
              />
              <small style={{ color: 'var(--text-muted)' }}>Min. 8 caractères</small>
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                Confirmer *
              </label>
              <input
                type="password"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="••••••••"
                required
                minLength={8}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '1px solid var(--glass-border)',
                  borderRadius: '6px',
                  background: 'var(--glass)',
                  color: 'var(--text-main)',
                }}
              />
            </div>
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
              Rôle *
            </label>
            <select
              name="role"
              value={formData.role}
              onChange={handleChange}
              required
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1px solid var(--glass-border)',
                borderRadius: '6px',
                background: 'var(--glass)',
                color: 'var(--text-main)',
              }}
            >
              <option value="">Sélectionner un rôle</option>
              <option value="ADMIN">Admin</option>
              <option value="SECRETARY">Secrétaire</option>
              <option value="DOCTOR">Médecin</option>
              <option value="NURSE">Infirmier</option>
              <option value="PATIENT">Patient</option>
            </select>
          </div>

          {/* Role-specific fields */}
          {(formData.role === 'DOCTOR' || formData.role === 'NURSE') && (
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                Spécialité *
              </label>
              <select
                name="specialite"
                value={formData.specialite}
                onChange={handleChange}
                required
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '1px solid var(--glass-border)',
                  borderRadius: '6px',
                  background: 'var(--glass)',
                  color: 'var(--text-main)',
                }}
              >
                <option value="">Sélectionner une spécialité</option>
                {specialties.map(spec => (
                  <option key={spec.id} value={spec.name}>
                    {spec.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {formData.role === 'DOCTOR' && (
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                Numéro d'Ordre
              </label>
              <input
                type="text"
                name="numero_ordre"
                value={formData.numero_ordre}
                onChange={handleChange}
                placeholder="C12345"
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '1px solid var(--glass-border)',
                  borderRadius: '6px',
                  background: 'var(--glass)',
                  color: 'var(--text-main)',
                }}
              />
            </div>
          )}

          {formData.role === 'NURSE' && (
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                Service
              </label>
              <input
                type="text"
                name="service"
                value={formData.service}
                onChange={handleChange}
                placeholder="Urgences"
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '1px solid var(--glass-border)',
                  borderRadius: '6px',
                  background: 'var(--glass)',
                  color: 'var(--text-main)',
                }}
              />
            </div>
          )}

          {formData.role === 'PATIENT' && (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                    Sexe
                  </label>
                  <select
                    name="sexe"
                    value={formData.sexe}
                    onChange={handleChange}
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      border: '1px solid var(--glass-border)',
                      borderRadius: '6px',
                      background: 'var(--glass)',
                      color: 'var(--text-main)',
                    }}
                  >
                    <option value="M">Masculin</option>
                    <option value="F">Féminin</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                    Date de Naissance
                  </label>
                  <input
                    type="date"
                    name="date_naissance"
                    value={formData.date_naissance}
                    onChange={handleChange}
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      border: '1px solid var(--glass-border)',
                      borderRadius: '6px',
                      background: 'var(--glass)',
                      color: 'var(--text-main)',
                    }}
                  />
                </div>
              </div>
              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                  Téléphone
                </label>
                <input
                  type="tel"
                  name="telephone"
                  value={formData.telephone}
                  onChange={handleChange}
                  placeholder="06 12 34 56 78"
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid var(--glass-border)',
                    borderRadius: '6px',
                    background: 'var(--glass)',
                    color: 'var(--text-main)',
                  }}
                />
              </div>
              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                  Adresse
                </label>
                <input
                  type="text"
                  name="adresse"
                  value={formData.adresse}
                  onChange={handleChange}
                  placeholder="123 Rue de Paris, 75000 Paris"
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid var(--glass-border)',
                    borderRadius: '6px',
                    background: 'var(--glass)',
                    color: 'var(--text-main)',
                  }}
                />
              </div>
            </>
          )}

          <button
            type="submit"
            disabled={loading || success}
            className="btn btn-primary"
            style={{ width: '100%' }}
          >
            {loading ? (
              <>
                <Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} /> Création...
              </>
            ) : success ? (
              <>✅ Créé avec succès!</>
            ) : (
              <>
                <UserPlus size={18} /> Créer l'Utilisateur
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AddUser;
