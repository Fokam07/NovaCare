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
    <div className="landing-page" style={{ background: '#f8fafc', color: '#1e293b', minHeight: '100vh', fontFamily: 'var(--font-main)' }}>
      {/* ── Navbar ────────────────────────────────────────── */}
      <nav style={{ 
        position: 'fixed', top: 0, width: '100%', background: 'rgba(255, 255, 255, 0.9)', 
        backdropFilter: 'blur(10px)', borderBottom: '1px solid #e2e8f0', zIndex: 1000,
        padding: '1rem 0'
      }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ width: '36px', height: '36px', background: 'var(--brand-blue)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Activity color="white" size={20} />
            </div>
            <span style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--brand-blue)', fontFamily: 'var(--font-heading)' }}>Nova Care</span>
          </div>

          <div style={{ display: 'none', gap: '2rem', alignItems: 'center' }} className="nav-links-desktop">
            <a href="#services" style={{ textDecoration: 'none', color: '#64748b', fontWeight: '500' }}>Services</a>
            <a href="#espaces" style={{ textDecoration: 'none', color: '#64748b', fontWeight: '500' }}>Espaces</a>
            <a href="#securite" style={{ textDecoration: 'none', color: '#64748b', fontWeight: '500' }}>Sécurité</a>
            <a href="#parcours" style={{ textDecoration: 'none', color: '#64748b', fontWeight: '500' }}>Parcours</a>
          </div>

          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            {isAuthenticated ? (
              <Link to="/dashboard" className="btn btn-primary" style={{ padding: '8px 20px', borderRadius: '10px' }}>Dashboard</Link>
            ) : (
              <>
                <Link to="/login" style={{ textDecoration: 'none', color: 'var(--brand-blue)', fontWeight: '600' }}>Se connecter</Link>
                <Link to="/register" className="btn btn-primary" style={{ padding: '8px 20px', borderRadius: '10px' }}>Rejoindre</Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* ── Hero Section ───────────────────────────────────── */}
      <header style={{ 
        padding: '160px 2rem 100px', 
        background: 'radial-gradient(circle at top right, rgba(42, 168, 224, 0.05), transparent), radial-gradient(circle at bottom left, rgba(38, 191, 165, 0.05), transparent)',
        textAlign: 'center'
      }}>
        <div style={{ maxWidth: '900px', margin: '0 auto' }}>
          <span style={{ 
            background: 'rgba(42, 168, 224, 0.1)', color: 'var(--sky-blue)', 
            padding: '6px 16px', borderRadius: '20px', fontSize: '0.85rem', fontWeight: '700',
            textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '1.5rem', display: 'inline-block'
          }}>
            L'excellence médicale 2.0
          </span>
          <h1 style={{ fontSize: '3.5rem', fontWeight: '800', color: 'var(--brand-blue)', lineHeight: '1.2', marginBottom: '1.5rem' }}>
            Votre santé, protégée par l'excellence médicale et la <span style={{ color: 'var(--sky-blue)' }}>sécurité numérique.</span>
          </h1>
          <p style={{ fontSize: '1.25rem', color: '#64748b', marginBottom: '2.5rem', lineHeight: '1.6' }}>
            Nova Care combine soins de haute qualité, gestion médicale numérique avancée et accès sécurisé à vos données pour un suivi patient intelligent et humain.
          </p>
          <div style={{ display: 'flex', gap: '1.5rem', justifyContent: 'center' }}>
            <button className="btn btn-primary" style={{ padding: '15px 35px', fontSize: '1.1rem', borderRadius: '14px' }}>
              Découvrir nos services
            </button>
            <Link to="/register" className="btn btn-secondary" style={{ padding: '15px 35px', fontSize: '1.1rem', borderRadius: '14px', background: 'white', color: 'var(--brand-blue)', border: '1px solid #e2e8f0' }}>
              Créer un dossier patient
            </Link>
          </div>
          
          {/* Dashboard Preview / Illustration */}
          <div style={{ 
            marginTop: '5rem', background: 'white', borderRadius: '24px', padding: '1rem', 
            boxShadow: '0 30px 60px -12px rgba(15, 61, 142, 0.15)', border: '1px solid #f1f5f9'
          }}>
            <div style={{ background: '#f8fafc', borderRadius: '16px', height: '400px', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
               <div style={{ padding: '2rem', textAlign: 'left', width: '100%' }}>
                  <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
                    <div style={{ width: '120px', height: '10px', background: '#e2e8f0', borderRadius: '5px' }}></div>
                    <div style={{ width: '80px', height: '10px', background: '#e2e8f0', borderRadius: '5px' }}></div>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem' }}>
                    {[1,2,3].map(i => (
                      <div key={i} style={{ height: '100px', background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '1rem' }}>
                        <div style={{ width: '30px', height: '30px', background: 'rgba(42, 168, 224, 0.1)', borderRadius: '6px', marginBottom: '10px' }}></div>
                        <div style={{ width: '60%', height: '8px', background: '#f1f5f9', borderRadius: '4px' }}></div>
                      </div>
                    ))}
                  </div>
                  <div style={{ marginTop: '2rem', height: '150px', background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0' }}></div>
               </div>
            </div>
          </div>
        </div>
      </header>

      {/* ── Pourquoi Nova Care ──────────────────────────────── */}
      <section id="services" style={{ padding: '100px 2rem', maxWidth: '1200px', margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
          <h2 style={{ fontSize: '2.5rem', color: 'var(--brand-blue)', marginBottom: '1rem' }}>L'excellence à chaque étape</h2>
          <p style={{ color: '#64748b', fontSize: '1.1rem' }}>Une clinique florissante pour une prise en charge globale et moderne.</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2rem' }}>
          {[
            { icon: <Zap color="white" />, title: 'Rapidité de Soins', text: 'Accès prioritaire via notre système de triage intelligent.' },
            { icon: <Users color="white" />, title: 'Coordination Équipe', text: 'Fluidité totale entre infirmiers, médecins et patients.' },
            { icon: <ShieldCheck color="white" />, title: 'Sécurité Maximale', text: 'Chiffrement AES-256 et hashage Bcrypt pour vos données.' },
            { icon: <Heart color="white" />, title: 'Approche Humaine', text: 'L\'innovation technologique au service du soin bienveillant.' }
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

      {/* ── Parcours de Soin ───────────────────────────────── */}
      <section id="parcours" style={{ padding: '100px 2rem', maxWidth: '1200px', margin: '0 auto', textAlign: 'center' }}>
        <h2 style={{ fontSize: '2.5rem', color: 'var(--brand-blue)', marginBottom: '4rem' }}>Un Parcours de Soin Digitalisé</h2>
        
        <div style={{ display: 'flex', justifyContent: 'space-between', position: 'relative', flexWrap: 'wrap', gap: '2rem' }}>
          <div style={{ position: 'absolute', top: '40px', left: '10%', right: '10%', height: '2px', background: '#e2e8f0', zIndex: -1 }}></div>
          {[
            { step: '1', title: 'Accueil', icon: <User /> },
            { step: '2', title: 'Signes Vitaux', icon: <Activity /> },
            { step: '3', title: 'Triage', icon: <Zap /> },
            { step: '4', title: 'Consultation', icon: <Stethoscope /> },
            { step: '5', title: 'Prescription', icon: <FileText /> },
            { step: '6', title: 'Suivi', icon: <History /> }
          ].map((item, i) => (
            <div key={i} style={{ flex: '1 1 150px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <div style={{ 
                width: '80px', height: '80px', background: 'white', borderRadius: '50%', 
                border: '4px solid #f8fafc', boxShadow: '0 10px 20px rgba(0,0,0,0.05)', 
                display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.5rem',
                color: 'var(--brand-blue)'
              }}>
                {item.icon}
              </div>
              <h4 style={{ color: 'var(--brand-blue)', fontSize: '1rem' }}>{item.title}</h4>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Étape {item.step}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ── Services Cliniques ──────────────────────────────── */}
      <section style={{ padding: '100px 2rem', background: '#f8fafc' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
           <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4rem', alignItems: 'center' }}>
             <div>
                <img src="https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&q=80&w=800" alt="Clinique Moderne" style={{ width: '100%', borderRadius: '30px', boxShadow: 'var(--shadow-lg)' }} />
             </div>
             <div>
               <h2 style={{ fontSize: '2.5rem', color: 'var(--brand-blue)', marginBottom: '2rem' }}>Nos Spécialités Médicales</h2>
               <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                 {[
                   'Médecine Générale', 'Cardiologie', 'Pédiatrie', 
                   'Urgences & Triage', 'Suivi Infirmier', 'Radiologie Digitale'
                 ].map((s, i) => (
                   <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#475569', fontWeight: '500' }}>
                     <CheckCircle2 color="var(--sky-blue)" size={18} /> {s}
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
          <h2 style={{ fontSize: '2.5rem', color: 'var(--brand-blue)', marginBottom: '3rem' }}>Ils nous font confiance</h2>
          <div style={{ fontSize: '1.5rem', fontStyle: 'italic', color: '#64748b', lineHeight: '1.6', marginBottom: '2rem' }}>
            "L'expérience chez Nova Care est révolutionnaire. La rapidité de la prise en charge combinée à un accès direct à mon dossier médical sécurisé change la donne."
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px' }}>
            <div style={{ width: '50px', height: '50px', background: '#e2e8f0', borderRadius: '50%' }}></div>
            <div style={{ textAlign: 'left' }}>
              <div style={{ fontWeight: '700', color: 'var(--brand-blue)' }}>Marc L.</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Patient chez Nova Care depuis 2024</div>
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
                 <Activity color="var(--sky-blue)" size={24} />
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
