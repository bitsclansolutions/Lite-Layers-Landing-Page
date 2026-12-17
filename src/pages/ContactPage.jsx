import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import {
  ArrowLeft, Mail, Clock, Smartphone, CreditCard, Trash2, ShieldCheck,
  CheckCircle, AlertCircle, Send,
} from 'lucide-react';
import { db } from '../firebase';
import { useT } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { useIsMobile } from '../hooks/useIsMobile';
import { PLAY_STORE_URL } from '../constants/links';
import { SUPPORT_EMAIL, CONTACT_TOPICS, CONTACT_LIMITS } from '../constants/contact';
import Navbar from '../components/Navbar';
import Select from '../components/Select';
import FooterSection from '../sections/FooterSection';

const PINK = '#E91E8C';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const HELP_LINKS = [
  { Icon: CreditCard,  title: 'Plans & pricing',   text: 'Compare Free, Pro and Business.',        to: '/pricing'          },
  { Icon: Trash2,      title: 'Delete my account', text: 'How to remove your account and data.',   to: '/account-deletion' },
  { Icon: ShieldCheck, title: 'Privacy policy',    text: 'What we collect and how we protect it.', to: '/privacy-policy'   },
];

function InfoCard({ t, Icon, title, children }) {
  return (
    <div style={{
      display: 'flex', gap: 14, padding: '18px 20px', borderRadius: 16,
      background: t.bgCard, border: `1px solid ${t.border}`,
    }}>
      <div style={{
        width: 38, height: 38, borderRadius: 10, flexShrink: 0,
        background: 'rgba(233,30,140,0.12)', color: PINK,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <Icon size={18} strokeWidth={2} />
      </div>
      <div style={{ minWidth: 0 }}>
        <div style={{ fontSize: 14, fontWeight: 700, color: t.text, marginBottom: 4 }}>{title}</div>
        <div style={{ fontSize: 14, lineHeight: 1.6, color: t.textMuted }}>{children}</div>
      </div>
    </div>
  );
}

function Field({ t, label, htmlFor, hint, children }) {
  return (
    <div style={{ marginBottom: 18 }}>
      <label htmlFor={htmlFor} style={{ display: 'block', fontSize: 13, fontWeight: 600, color: t.text, marginBottom: 8 }}>
        {label}
      </label>
      {children}
      {hint && <div style={{ fontSize: 12, color: t.textMuted, marginTop: 6 }}>{hint}</div>}
    </div>
  );
}

export default function ContactPage() {
  const { t } = useT();
  const { user, userData } = useAuth();
  const mob = useIsMobile();

  const [form, setForm]       = useState({ name: '', email: '', topic: 'general', message: '', website: '' });
  const [status, setStatus]   = useState('idle'); // idle | sending | sent | error
  const [error, setError]     = useState('');

  // Pre-fill name and email for signed-in users (without overwriting typing).
  useEffect(() => {
    if (!user) return;
    setForm(f => ({
      ...f,
      name:  f.name  || userData?.displayName || user.displayName || '',
      email: f.email || user.email || '',
    }));
  }, [user, userData]);

  const set = key => e => setForm(f => ({ ...f, [key]: e?.target ? e.target.value : e }));

  async function handleSubmit(e) {
    e.preventDefault();
    if (status === 'sending') return;
    setError('');

    const name    = form.name.trim();
    const email   = form.email.trim().toLowerCase();
    const message = form.message.trim();

    if (!name)                                  return setError('Please enter your name.');
    if (!EMAIL_RE.test(email))                  return setError('Please enter a valid email address.');
    if (message.length < CONTACT_LIMITS.messageMin)
      return setError(`Please tell us a little more (at least ${CONTACT_LIMITS.messageMin} characters).`);

    // Honeypot: real people never see or fill the "website" field.
    if (form.website) { setStatus('sent'); return; }

    setStatus('sending');
    try {
      await addDoc(collection(db, 'contact_messages'), {
        name, email, message,
        topic:     form.topic,
        uid:       user?.uid ?? null,
        status:    'new',
        createdAt: serverTimestamp(),
      });
      setStatus('sent');
      setForm(f => ({ ...f, message: '', topic: 'general' }));
    } catch (err) {
      console.error('[contact] submit failed:', err?.code || err);
      setStatus('error');
      setError(`We couldn't send your message. Please try again, or email us at ${SUPPORT_EMAIL}.`);
    }
  }

  const input = {
    width: '100%', boxSizing: 'border-box', padding: '12px 14px', borderRadius: 12,
    fontSize: 15, fontFamily: "'Inter',sans-serif", color: t.text,
    background: t.bgAlt, border: `1px solid ${t.outlineBtnBorder}`, outline: 'none',
  };
  const focus = e => { e.currentTarget.style.borderColor = PINK; };
  const blur  = e => { e.currentTarget.style.borderColor = t.outlineBtnBorder; };

  return (
    <>
      <Navbar />
      <main style={{ background: t.bg, minHeight: '100vh', paddingTop: mob ? 80 : 100 }}>
        <div style={{ maxWidth: 1120, margin: '0 auto', padding: mob ? '40px 16px 80px' : '60px 48px 100px' }}>

          <Link to="/" style={{
            display: 'inline-flex', alignItems: 'center', gap: 8, textDecoration: 'none',
            color: t.textMuted, fontSize: 14, fontWeight: 500, marginBottom: 40,
          }}
            onMouseEnter={e => e.currentTarget.style.color = PINK}
            onMouseLeave={e => e.currentTarget.style.color = t.textMuted}>
            <ArrowLeft size={16} strokeWidth={2} />
            Back to Home
          </Link>

          <div style={{ marginBottom: mob ? 32 : 48, maxWidth: 640 }}>
            <p style={{ fontSize: 13, fontWeight: 700, letterSpacing: 2, color: PINK, textTransform: 'uppercase', marginBottom: 12 }}>
              Help &amp; Support
            </p>
            <h1 style={{ fontSize: mob ? 32 : 44, fontWeight: 900, letterSpacing: '-1.5px', color: t.text, marginBottom: 14 }}>
              Contact us
            </h1>
            <p style={{ fontSize: 16, lineHeight: 1.7, color: t.textSub }}>
              Questions about the app, your plan or your account? Send us a message and our team will get back to you by email.
            </p>
          </div>

          <div style={{
            display: 'grid', gap: mob ? 32 : 48, alignItems: 'start',
            gridTemplateColumns: mob ? '1fr' : 'minmax(0, 1.4fr) minmax(0, 1fr)',
          }}>

            {/* Form */}
            <section aria-label="Contact form" style={{
              background: t.bgCard, border: `1px solid ${t.border}`, borderRadius: 24,
              padding: mob ? '24px 18px' : '36px 36px 32px', boxShadow: t.shadow,
            }}>
              {status === 'sent' ? (
                <div role="status" style={{ textAlign: 'center', padding: mob ? '24px 0' : '40px 0' }}>
                  <CheckCircle size={44} color="#4ade80" strokeWidth={1.8} style={{ marginBottom: 16 }} />
                  <h2 style={{ fontSize: 22, fontWeight: 800, color: t.text, marginBottom: 10 }}>Message sent</h2>
                  <p style={{ fontSize: 15, lineHeight: 1.7, color: t.textSub, marginBottom: 24 }}>
                    Thanks for reaching out. We&rsquo;ll reply to <strong style={{ color: t.text }}>{form.email}</strong>, usually within 1–2 business days.
                  </p>
                  <button type="button" onClick={() => setStatus('idle')} style={{
                    padding: '11px 22px', borderRadius: 30, fontSize: 14, fontWeight: 600, cursor: 'pointer',
                    background: t.outlineBtn, border: `1px solid ${t.outlineBtnBorder}`, color: t.text,
                    fontFamily: "'Inter',sans-serif",
                  }}>Send another message</button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate>
                  <div style={{ display: 'grid', gridTemplateColumns: mob ? '1fr' : '1fr 1fr', gap: mob ? 0 : 16 }}>
                    <Field t={t} label="Your name" htmlFor="c-name">
                      <input id="c-name" value={form.name} onChange={set('name')} onFocus={focus} onBlur={blur}
                        autoComplete="name" maxLength={CONTACT_LIMITS.name} required style={input} />
                    </Field>
                    <Field t={t} label="Email" htmlFor="c-email">
                      <input id="c-email" type="email" value={form.email} onChange={set('email')} onFocus={focus} onBlur={blur}
                        autoComplete="email" maxLength={CONTACT_LIMITS.email} required style={input} />
                    </Field>
                  </div>

                  <Field t={t} label="Topic">
                    <Select value={form.topic} onChange={set('topic')} options={CONTACT_TOPICS}
                      ariaLabel="Topic" style={{ width: '100%' }} />
                  </Field>

                  <Field t={t} label="Message" htmlFor="c-message"
                    hint={`${form.message.length} / ${CONTACT_LIMITS.message}`}>
                    <textarea id="c-message" value={form.message} onChange={set('message')} onFocus={focus} onBlur={blur}
                      rows={mob ? 6 : 7} maxLength={CONTACT_LIMITS.message} required
                      placeholder="How can we help? If it's about your account, include the email you signed up with."
                      style={{ ...input, resize: 'vertical', minHeight: 140, lineHeight: 1.6 }} />
                  </Field>

                  {/* Honeypot for bots; hidden from people and screen readers */}
                  <div aria-hidden="true" style={{ position: 'absolute', left: -10000, width: 1, height: 1, overflow: 'hidden' }}>
                    <label htmlFor="c-website">Website</label>
                    <input id="c-website" tabIndex={-1} autoComplete="off" value={form.website} onChange={set('website')} />
                  </div>

                  {error && (
                    <div role="alert" style={{
                      display: 'flex', gap: 10, alignItems: 'flex-start', marginBottom: 18,
                      padding: '12px 14px', borderRadius: 12, fontSize: 14, lineHeight: 1.5,
                      background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', color: '#f87171',
                    }}>
                      <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 1 }} />
                      <span>{error}</span>
                    </div>
                  )}

                  <button type="submit" disabled={status === 'sending'} className="llb gb" style={{
                    display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                    width: mob ? '100%' : 'auto', padding: '13px 28px', borderRadius: 30, border: 'none',
                    fontSize: 15, fontWeight: 700, color: '#fff', cursor: status === 'sending' ? 'default' : 'pointer',
                    background: 'linear-gradient(135deg,#FF6B35,#E91E8C)', fontFamily: "'Inter',sans-serif",
                    opacity: status === 'sending' ? 0.7 : 1,
                  }}>
                    <Send size={16} strokeWidth={2.2} />
                    {status === 'sending' ? 'Sending…' : 'Send message'}
                  </button>
                </form>
              )}
            </section>

            {/* Contact info */}
            <aside aria-label="Contact information" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <InfoCard t={t} Icon={Mail} title="Email us">
                <a href={`mailto:${SUPPORT_EMAIL}`} style={{ color: PINK, textDecoration: 'none', fontWeight: 600, wordBreak: 'break-all' }}>
                  {SUPPORT_EMAIL}
                </a>
              </InfoCard>
              <InfoCard t={t} Icon={Clock} title="Response time">
                We usually reply within 1–2 business days. Pro and Business customers get priority.
              </InfoCard>
              <InfoCard t={t} Icon={Smartphone} title="Get the app">
                Lite Layers is available on{' '}
                <a href={PLAY_STORE_URL} target="_blank" rel="noopener noreferrer" style={{ color: PINK, textDecoration: 'none', fontWeight: 600 }}>
                  Google Play
                </a>.
              </InfoCard>

              <div style={{ fontSize: 13, fontWeight: 700, color: t.text, margin: '18px 0 2px' }}>Quick answers</div>
              {HELP_LINKS.map(({ Icon, title, text, to }) => (
                <Link key={to} to={to} style={{
                  display: 'flex', gap: 12, alignItems: 'center', textDecoration: 'none',
                  padding: '14px 16px', borderRadius: 14, border: `1px solid ${t.border}`, background: t.bgAlt,
                }}
                  onMouseEnter={e => e.currentTarget.style.borderColor = PINK}
                  onMouseLeave={e => e.currentTarget.style.borderColor = t.border}>
                  <Icon size={17} color={PINK} style={{ flexShrink: 0 }} />
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 600, color: t.text }}>{title}</div>
                    <div style={{ fontSize: 13, color: t.textMuted }}>{text}</div>
                  </div>
                </Link>
              ))}
            </aside>
          </div>
        </div>
      </main>
      <FooterSection />
    </>
  );
}
