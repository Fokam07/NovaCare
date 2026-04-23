import React from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  User,
  Stethoscope,
  Activity,
  Zap,
  Lock,
  EyeOff,
  FileText,
  Users,
  CheckCircle2,
  Smartphone,
  Database
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Home: React.FC = () => {
  const { isAuthenticated } = useAuth();

  return (
    <div className="landing-page" style={{ background: '#f8fafc', color: '#1e293b', minHeight: '100vh', fontFamily: 'var(--font-main)' }}>
      {/* ── Navbar ────────────────────────────────────────── */}
      <nav style={{
        position: 'fixed', top: 0, width: '100%', background: 'rgba(255, 255, 255, 0.95)',
        backdropFilter: 'blur(10px)', borderBottom: '1px solid #e2e8f0', zIndex: 1000,
        padding: '1rem 2rem'
      }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <img src="/logo.png" alt="Nova Care" style={{ width: '120px', height: '120px', objectFit: 'contain' }} />
          </div>

          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            {isAuthenticated ? (
              <Link to="/dashboard" className="btn btn-primary" style={{ padding: '10px 24px', borderRadius: '8px', fontSize: '0.95rem' }}>Dashboard</Link>
            ) : (
              <Link to="/login" className="btn btn-primary" style={{ padding: '10px 24px', borderRadius: '8px', fontSize: '0.95rem' }}>Se connecter</Link>
            )}
          </div>
        </div>
      </nav>

      {/* ── Hero Section ───────────────────────────────────── */}
      <header style={{
        padding: '140px 2rem 80px',
        background: 'linear-gradient(135deg, rgba(15, 61, 142, 0.9), rgba(5, 150, 105, 0.8)), url(/Fond.png)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed',
        textAlign: 'center'
      }}>
        <div style={{ maxWidth: '900px', margin: '0 auto' }}>
          <span style={
            {
              background: 'rgba(42, 168, 224, 0.1)', 
              color: 'var(--sky-blue)',
              padding: '6px 16px', 
              borderRadius: '20px', 
              fontSize: '0.85rem', 
              fontWeight: 700,
              textTransform: 'uppercase', 
              letterSpacing: '1px', 
              marginBottom: '1.5rem', 
              display: 'inline-block'
            }
          }>
           
          </span>
          <h1 style={{ fontSize: '3.5rem', fontWeight: '800', color: 'var(--brand-blue)', lineHeight: '1.2', marginBottom: '1.5rem' }}>
            Système de Gestion Médicale <span style={{ color: 'var(--sky-blue)' }}>Nova Care</span>
          </h1>
          <p style={{ fontSize: '1.25rem', color: '#64748b', marginBottom: '2.5rem', lineHeight: '1.6' }}>
            Plateforme de gestion interne pour l'administration médicale, le suivi patient et la coordination des équipes de santé.
          </p>
          <div style={{ display: 'flex', gap: '1.5rem', justifyContent: 'center' }}>
            {!isAuthenticated && (
              <Link to="/login" className="btn btn-primary" style={{ padding: '15px 35px', fontSize: '1.1rem', borderRadius: '14px' }}>
                Accéder au Système
              </Link>
            )}
          </div>

          {/* Dashboard Preview / Health Statistics */}
          <div style={{
            marginTop: '5rem', background: 'white', borderRadius: '24px', padding: '2.5rem',
            boxShadow: '0 30px 60px -12px rgba(15, 61, 142, 0.15)', border: '1px solid #f1f5f9'
          }}>
            <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
              <h3 style={{ fontSize: '1.3rem', color: 'var(--brand-blue)', fontWeight: '600', marginBottom: '0.5rem' }}>Plateforme en Temps Réel</h3>
              <p style={{ color: '#64748b', fontSize: '0.95rem' }}>Statistiques d'activité et de santé du système</p>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '2rem' }}>
              {[
                { icon: '🏥', label: 'Patients Traités', value: '1,250+', color: 'var(--brand-blue)' },
                { icon: '📋', label: 'Consultations', value: '890+', color: 'var(--sky-blue)' },
                { icon: '⭐', label: 'Satisfaction', value: '98%', color: 'var(--turquoise)' },
                { icon: '👨‍⚕️', label: 'Médecins Actifs', value: '25+', color: '#059669' }
              ].map((stat, i) => (
                <div key={i} style={{
                  background: 'linear-gradient(135deg, rgba(5, 150, 105, 0.05), rgba(42, 168, 224, 0.05))',
                  borderRadius: '16px',
                  padding: '2rem',
                  border: '1px solid #e2e8f0',
                  textAlign: 'center',
                  transition: 'transform 0.3s',
                  cursor: 'pointer'
                }}
                onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-5px)'}
                onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}>
                  <div style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>{stat.icon}</div>
                  <div style={{ fontSize: '1.8rem', fontWeight: '700', color: stat.color, marginBottom: '0.5rem' }}>{stat.value}</div>
                  <div style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: '500' }}>{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </header>

      {/* ── Pourquoi Nova Care ──────────────────────────────── */}
      <section id="services" style={{ padding: '100px 2rem', maxWidth: '1200px', margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
          <h2 style={{ fontSize: '2.5rem', color: 'var(--brand-blue)', marginBottom: '1rem' }}>Caractéristiques du Système</h2>
          <p style={{ color: '#64748b', fontSize: '1.1rem' }}>Une solution complète pour la gestion interne des établissements de santé.</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2rem' }}>
          {[
            { icon: <Zap color="white" />, title: 'Gestion Efficace', text: 'Triage intelligent et optimisation du flux patient.' },
            { icon: <Users color="white" />, title: 'Coordination d\'Équipe', text: 'Communication fluide entre tous les professionnels de santé.' },
            { icon: <ShieldCheck color="white" />, title: 'Sécurité des Données', text: 'Chiffrement AES-256 et authentification multi-niveaux.' },
            { icon: <FileText color="white" />, title: 'Documentation Complète', text: 'Gestion centralisée des dossiers médicaux électroniques.' }
          ].map((item, i) => (
            <div key={i} className="glass-panel" style={{
              padding: '2.5rem', background: 'white', border: '1px solid #e2e8f0',
              boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.05)', transition: 'transform 0.3s'
            }} onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-10px)'} onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}>
              <div style={{ width: '50px', height: '50px', background: 'var(--sky-blue)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.5rem' }}>
                {item.icon}
              </div>
              <h3 style={{ marginBottom: '1rem', color: 'var(--brand-blue)' }}>{item.title}</h3>
              <p style={{ color: '#64748b', lineHeight: '1.6' }}>{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── User Spaces ────────────────────────────────────── */}
      <section id="espaces" style={{ padding: '100px 2rem', background: '#f1f5f9' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
            <h2 style={{ fontSize: '2.5rem', color: 'var(--brand-blue)', marginBottom: '1rem' }}>Plateforme Adaptée à Chaque Profil</h2>
            <p style={{ color: '#64748b', fontSize: '1.1rem' }}>Des interfaces dédiées pour une efficacité médicale optimisée.</p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '2rem' }}>
            {[
              {
                role: 'Patient', icon: <User />, color: 'var(--sky-blue)',
                desc: 'Consultez votre historique et vos ordonnances en toute sécurité.',
                actions: ['Diagnostics', 'Prescriptions', 'Signes vitaux']
              },
              {
                role: 'Docteur', icon: <Stethoscope />, color: 'var(--brand-blue)',
                desc: 'Gérez vos consultations et le suivi thérapeutique de vos patients.',
                actions: ['Dossiers patients', 'Consultations', 'Diagnostics']
              },
              {
                role: 'Infirmier', icon: <Activity />, color: 'var(--turquoise)',
                desc: 'Assurez le triage et la prise des constantes vitales.',
                actions: ['Signes vitaux', 'Triage', 'Orientation']
              },
              {
                role: 'Admin', icon: <ShieldCheck />, color: '#1e293b',
                desc: 'Supervisez l\'infrastructure et gérez les accès sécurisés.',
                actions: ['Gestion rôles', 'Logs d’audit', 'Maintenance']
              }
            ].map((card, i) => (
              <div key={i} style={{ background: 'white', borderRadius: '20px', padding: '2rem', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column' }}>
                <div style={{ width: '50px', height: '50px', background: card.color, color: 'white', borderRadius: '15px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.5rem' }}>
                  {card.icon}
                </div>
                <h3 style={{ marginBottom: '0.75rem', color: 'var(--brand-blue)' }}>{card.role}</h3>
                <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '1.5rem', flex: 1 }}>{card.desc}</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '1.5rem' }}>
                  {card.actions.map((act, j) => (
                    <div key={j} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', color: '#475569' }}>
                      <CheckCircle2 size={14} color="var(--turquoise)" /> {act}
                    </div>
                  ))}
                </div>
                <Link to="/login" style={{
                  padding: '10px', textAlign: 'center', borderRadius: '10px', background: '#f8fafc',
                  color: 'var(--brand-blue)', fontWeight: '600', textDecoration: 'none', border: '1px solid #e2e8f0', fontSize: '0.9rem'
                }}>
                  Accéder à l'espace
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Sécurité & Confidentialité ────────────────────────── */}
      <section id="securite" style={{ padding: '100px 2rem', background: 'var(--brand-blue)', color: 'white' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4rem', alignItems: 'center' }}>
          <div>
            <span style={{ color: 'var(--sky-blue)', fontWeight: '700', textTransform: 'uppercase', fontSize: '0.85rem', letterSpacing: '1px' }}>Zéro Compromis</span>
            <h2 style={{ fontSize: '2.5rem', marginTop: '1rem', marginBottom: '1.5rem' }}>Votre confidentialité est notre priorité absolue</h2>
            <p style={{ fontSize: '1.1rem', color: 'rgba(255, 255, 255, 0.7)', lineHeight: '1.7', marginBottom: '2.5rem' }}>
              Nous utilisons les standards bancaires les plus élevés pour protéger vos données de santé. Aucune donnée sensible n'est accessible sans autorisation stricte.
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
              {[
                { icon: <Lock size={20} />, title: 'AES-256', text: 'Chiffrement des données sensibles.' },
                { icon: <Smartphone size={20} />, title: 'JWT', text: 'Authentification sécurisée par jeton.' },
                { icon: <Database size={20} />, title: 'Audit Trail', text: 'Traçabilité totale des accès.' },
                { icon: <EyeOff size={20} />, title: 'IDOR Prot', text: 'Protection contre les fuites.' }
              ].map((item, i) => (
                <div key={i} style={{ display: 'flex', gap: '12px' }}>
                  <div style={{ color: 'var(--sky-blue)' }}>{item.icon}</div>
                  <div>
                    <h4 style={{ fontSize: '1rem', marginBottom: '4px' }}>{item.title}</h4>
                    <p style={{ fontSize: '0.8rem', color: 'rgba(255, 255, 255, 0.5)' }}>{item.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div style={{ position: 'relative' }}>
            <div style={{
              background: 'rgba(255, 255, 255, 0.05)', borderRadius: '30px', padding: '3rem',
              border: '1px solid rgba(255, 255, 255, 0.1)', backdropFilter: 'blur(20px)'
            }}>
              <ShieldCheck size={120} color="var(--sky-blue)" style={{ margin: '0 auto 2rem', display: 'block' }} />
              <div style={{ textAlign: 'center' }}>
                <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>Certifié Sécurisé</h3>
                <p style={{ color: 'rgba(255, 255, 255, 0.6)', fontSize: '0.9rem' }}>
                  Nova Care respecte les normes RGPD et les standards internationaux de sécurité healthtech.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Footer ─────────────────────────────────────────── */}
      <footer style={{ background: '#0f172a', color: 'white', padding: '80px 2rem 40px' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '4rem', marginBottom: '60px' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '1.5rem' }}>
                <img src="/logo.png" alt="Nova Care" style={{ width: '30px', height: '30px' }} />
                <span style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>Nova Care</span>
              </div>
              <p style={{ color: '#94a3b8', fontSize: '0.9rem', lineHeight: '1.6' }}>
                L'innovation au service de la vie. Votre santé, notre engagement quotidien.
              </p>
            </div>
            <div>
              <h4 style={{ marginBottom: '1.5rem' }}>Liens Rapides</h4>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px', color: '#94a3b8', fontSize: '0.9rem' }}>
                <li>Accueil</li>
                <li>Services</li>
                <li>Espaces</li>
                <li>Sécurité</li>
              </ul>
            </div>
            <div>
              <h4 style={{ marginBottom: '1.5rem' }}>Contact</h4>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px', color: '#94a3b8', fontSize: '0.9rem' }}>
                <li>contact@novacare.com</li>
                <li>+33 1 23 45 67 89</li>
                <li>12 Rue de l'Innovation, Paris</li>
              </ul>
            </div>
            <div>
              <h4 style={{ marginBottom: '1.5rem' }}>Horaires</h4>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px', color: '#94a3b8', fontSize: '0.9rem' }}>
                <li>Lun - Ven : 08h00 - 20h00</li>
                <li>Samedi : 09h00 - 18h00</li>
                <li>Urgences : 24h/7j</li>
              </ul>
            </div>
          </div>
          <img src="/BAS Footer.png" alt="Nova Care Footer" style={{ width: '100%', maxHeight: '200px', objectFit: 'cover', marginBottom: '40px', borderRadius: '12px' }} />
          <div style={{ borderTop: '1px solid rgba(255, 255, 255, 0.1)', paddingTop: '40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
            <p style={{ color: '#64748b', fontSize: '0.85rem' }}>© 2026 Nova Care Digital Clinic. Tous droits réservés.</p>
            <div style={{ display: 'flex', gap: '2rem', color: '#64748b', fontSize: '0.85rem' }}>
              <span>Confidentialité</span>
              <span>Conditions d'utilisation</span>
            </div>
          </div>
        </div>
      </footer>

      {/* Global CSS Inject for landing page specifics */}
      <style>{`
        .landing-page .btn-primary {
          background: var(--brand-blue);
          color: white;
        }
        .landing-page .btn-primary:hover {
          background: var(--sky-blue);
          transform: translateY(-2px);
        }
        @media (max-width: 768px) {
          .nav-links-desktop { display: none !important; }
          h1 { fontSize: 2.5rem !important; }
        }
      `}</style>
    </div>
  );
};

export default Home;
