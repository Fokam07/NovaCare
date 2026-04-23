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
  History,
  Users,
  Heart,
  CheckCircle2,
  ArrowRight,
  Menu,
  X,
  Smartphone,
  Globe,
  Database
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Home: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);

  return (
    <div className="landing-page" style={{ background: 'var(--bg-dark)', color: 'var(--text-main)', minHeight: '100vh', fontFamily: 'var(--font-main)' }}>
      {/* ── Navbar ────────────────────────────────────────── */}
      <nav style={{
        position: 'fixed', top: 0, width: '100%', background: 'rgba(255, 255, 255, 0.5)',
        backdropFilter: 'blur(15px)', borderBottom: '1px solid rgba(14, 165, 233, 0.1)', zIndex: 1000,
        padding: '0.8rem 0', transition: 'all 0.3s ease'
      }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
            <Heart color="var(--brand-green)" size={40} fill="var(--brand-green)" fillOpacity={0.1} />
            <span style={{ fontSize: '1.8rem', fontWeight: '800', color: 'var(--brand-green)', letterSpacing: '2px', textTransform: 'uppercase', fontFamily: 'var(--font-heading)' }}>
              NOVA CARE
            </span>
          </div>

          <div style={{ display: 'none', gap: '2rem', alignItems: 'center' }} className="nav-links-desktop">
            <a href="#services" style={{ textDecoration: 'none', color: '#64748b', fontWeight: '500' }}>Services</a>
            <a href="#espaces" style={{ textDecoration: 'none', color: '#64748b', fontWeight: '500' }}>Espaces</a>
            <a href="#securite" style={{ textDecoration: 'none', color: '#64748b', fontWeight: '500' }}>Sécurité</a>
            <a href="#parcours" style={{ textDecoration: 'none', color: '#64748b', fontWeight: '500' }}>Parcours</a>
          </div>

          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            {isAuthenticated ? (
              <Link to="/dashboard" className="btn btn-primary btn-glow" style={{ padding: '10px 25px', borderRadius: '12px' }}>Dashboard</Link>
            ) : (
              <Link to="/login" className="btn btn-primary btn-glow" style={{ 
                padding: '8px 25px 8px 10px', 
                borderRadius: '50px', 
                color: 'white', 
                textDecoration: 'none',
                display: 'flex',
                alignItems: 'center',
                gap: '12px'
              }}>
                <div style={{ 
                  width: '36px', 
                  height: '36px', 
                  borderRadius: '50%', 
                  background: 'rgba(255, 255, 255, 0.2)', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center' 
                }}>
                  <User size={20} />
                </div>
                <span style={{ fontWeight: '700' }}>SE CONNECTER</span>
              </Link>
            )}
          </div>
        </div>
      </nav>

      {/* ── Hero Section ───────────────────────────────────── */}
      <header style={{
        padding: '240px 2rem 160px',
        backgroundImage: 'linear-gradient(rgba(255, 255, 255, 0.8), rgba(255, 255, 255, 0.6)), url("/Fond.png")',
        backgroundSize: 'cover',
        backgroundPosition: 'center 20%',
        backgroundAttachment: 'fixed',
        textAlign: 'center',
        position: 'relative',
        marginTop: '0'
      }}>
        <div style={{ maxWidth: '900px', margin: '0 auto' }}>
          <span style={{
            background: 'rgba(5, 150, 105, 0.1)', color: 'var(--brand-green)',
            padding: '6px 16px', borderRadius: '20px', fontSize: '0.85rem', fontWeight: '700',
            textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '1.5rem', display: 'inline-block'
          }}>
            L'excellence médicale 2.0
          </span>
          <h1 style={{ fontSize: '3.5rem', fontWeight: '800', color: 'var(--brand-green)', lineHeight: '1.2', marginBottom: '1.5rem' }}>
            Votre santé, protégée par l'excellence médicale et la <span style={{ color: 'var(--brand-turquoise)' }}>sécurité numérique.</span>
          </h1>
          <p style={{ fontSize: '1.25rem', color: '#64748b', marginBottom: '2.5rem', lineHeight: '1.6' }}>
            Nova Care combine soins de haute qualité, gestion médicale numérique avancée et accès sécurisé à vos données pour un suivi patient intelligent et humain.
          </p>



        </div>
      </header>









      {/* ── Services Cliniques ──────────────────────────────── */}
      <section style={{ padding: '100px 2rem', background: '#f8fafc' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4rem', alignItems: 'center' }}>
            <div>
              <img src="https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&q=80&w=800" alt="Clinique Moderne" style={{ width: '100%', borderRadius: '30px', boxShadow: 'var(--shadow-lg)' }} />
            </div>
            <div>
              <h2 style={{ fontSize: '2.5rem', color: 'var(--brand-green)', marginBottom: '2rem' }}>Nos Spécialités Médicales</h2>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                {[
                  'Médecine Générale', 'Cardiologie', 'Pédiatrie',
                  'Urgences & Triage', 'Suivi Infirmier', 'Radiologie Digitale'
                ].map((s, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#475569', fontWeight: '500' }}>
                    <CheckCircle2 color="var(--brand-turquoise)" size={18} /> {s}
                  </div>
                ))}
              </div>
              <button className="btn btn-primary" style={{ marginTop: '2.5rem', padding: '12px 30px' }}>En savoir plus</button>
            </div>
          </div>
        </div>
      </section>

      {/* ── Témoignages ────────────────────────────────────── */}
      <section style={{ padding: '100px 2rem' }}>
        <div style={{ maxWidth: '1000px', margin: '0 auto', textAlign: 'center' }}>
          <h2 style={{ fontSize: '2.5rem', color: 'var(--brand-green)', marginBottom: '3rem' }}>Ils nous font confiance</h2>
          <div style={{ fontSize: '1.5rem', fontStyle: 'italic', color: '#64748b', lineHeight: '1.6', marginBottom: '2rem' }}>
            "L'expérience chez Nova Care est révolutionnaire. La rapidité de la prise en charge combinée à un accès direct à mon dossier médical sécurisé change la donne."
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px' }}>
            <div style={{ width: '50px', height: '50px', background: '#e2e8f0', borderRadius: '50%' }}></div>
            <div style={{ textAlign: 'left' }}>
              <div style={{ fontWeight: '700', color: 'var(--brand-green)' }}>Marc L.</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Patient chez Nova Care depuis 2024</div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Footer ─────────────────────────────────────────── */}
      <footer style={{
        backgroundImage: 'linear-gradient(rgba(255, 255, 255, 0.6), rgba(255, 255, 255, 0.8)), url("/BAS Footer.png")',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        color: '#1e293b',
        padding: '100px 2rem 40px'
      }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '4rem', marginBottom: '60px' }}>
            <div>
              <p style={{ color: '#475569', fontSize: '0.95rem', lineHeight: '1.7', fontWeight: '500' }}>
                L'innovation au service de la vie. Votre santé, notre engagement quotidien.
              </p>
            </div>
            <div>
              <h4 style={{ marginBottom: '1.5rem', color: 'var(--brand-green)' }}>Liens Rapides</h4>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px', color: '#475569', fontSize: '0.9rem' }}>
                <li>Accueil</li>
                <li>Services</li>
                <li>Espaces</li>
                <li>Sécurité</li>
              </ul>
            </div>
            <div>
              <h4 style={{ marginBottom: '1.5rem', color: 'var(--brand-green)' }}>Contact</h4>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px', color: '#475569', fontSize: '0.9rem' }}>
                <li>contact@novacare.com</li>
                <li>+33 1 23 45 67 89</li>
                <li>12 Rue de l'Innovation, Paris</li>
              </ul>
            </div>
            <div>
              <h4 style={{ marginBottom: '1.5rem', color: 'var(--brand-green)' }}>Horaires</h4>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px', color: '#475569', fontSize: '0.9rem' }}>
                <li>Horaire de visite : 08h00 - 20h00</li>
                <li>Samedi : 09h00 - 18h00</li>
                <li>Urgences : 24h/7j</li>
              </ul>
            </div>
          </div>
          <div style={{ borderTop: '1px solid rgba(15, 150, 105, 0.15)', paddingTop: '40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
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
          background: var(--brand-green);
          color: white;
        }
        .landing-page .btn-primary:hover {
          background: var(--brand-turquoise);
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
