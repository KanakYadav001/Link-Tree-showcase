import { useState } from 'react';
import './auth.css';
import { ArrowRight, Eye, EyeOff, LoaderCircle, LockKeyhole, ShieldCheck, Sparkles } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { FormField } from '@/components/form/FormField';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/context/AuthContext';
import { submitAdminAuthRequest } from './authApi';

/** /admin/login — Internal Super Admin login and MPIN verification. */
export default function AdminLoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { adminLogin } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [status, setStatus] = useState(
    location.state?.loggedOut
      ? 'logged-out'
      : location.state?.sessionExpired
      ? 'expired'
      : 'idle'
  );
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleChange(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
    setError('');
    if (status !== 'idle' && status !== 'expired') setStatus('idle');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setStatus('idle');
    setIsSubmitting(true);

    try {
      if (adminLogin) {
        await adminLogin(form);
      } else {
        const response = await submitAdminAuthRequest('login', form);
        sessionStorage.setItem('adminSession', JSON.stringify(response.admin));
      }
      const destination = location.state?.from?.pathname || '/admin';
      navigate(destination, { replace: true });
    } catch (requestError) {
      setError(requestError.message);
      setStatus(requestError.status === 403 ? 'locked' : 'unauthorized');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="auth-page admin-auth-page">
      <div className="auth-visual admin-auth-visual" aria-hidden="true">
        <div className="auth-orbit auth-orbit-one" />
        <div className="auth-orbit auth-orbit-two" />
        <div className="auth-visual-copy">
          <div className="auth-brand-mark"><Sparkles size={16} /> Link Tree <span className="admin-auth-badge">Internal</span></div>
          <p className="auth-kicker">Quiet tools for the people behind the platform.</p>
          <h1>Keep the whole garden growing.</h1>
          <div className="auth-quote">“Good systems make good work feel lighter.”</div>
        </div>
      </div>
      <main className="auth-panel">
        <div className="auth-form-wrap">
          <div className="auth-mobile-brand"><Sparkles size={16} /> Link Tree <span className="admin-auth-badge">Internal</span></div>
          <div className="auth-heading">
            <p className="auth-eyebrow">Operations console</p>
            <h2>Welcome back, team.</h2>
            <p>Sign in with your internal admin account to continue.</p>
          </div>
          <div className="auth-form-card">
            {status === 'logged-out' && <p className="auth-success" role="status"><ShieldCheck size={15} /> You’ve been securely signed out.</p>}
            {status === 'expired' && <p className="auth-error" role="alert"><LockKeyhole size={15} /> Administrator session expired. Please sign in again.</p>}
            {status === 'locked' && <div className="admin-auth-notice admin-auth-notice-locked" role="alert"><LockKeyhole size={17} /><span><strong>Access paused.</strong> {error}</span></div>}
            {status === 'unauthorized' && <p className="auth-error" role="alert">{error}</p>}
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <FormField label="Admin email" htmlFor="admin-email" required>
                <Input id="admin-email" type="email" name="email" value={form.email} onChange={handleChange} placeholder="name@linktree.team" autoComplete="username" required autoFocus />
              </FormField>
              <FormField label="Password" htmlFor="admin-password" required>
                <div className="auth-password-field">
                  <Input id="admin-password" type={showPassword ? 'text' : 'password'} name="password" value={form.password} onChange={handleChange} autoComplete="current-password" required />
                  <button type="button" className="auth-password-toggle" onClick={() => setShowPassword((current) => !current)} aria-label={showPassword ? 'Hide password' : 'Show password'}>
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </FormField>
              <Button type="submit" className="auth-submit-button" disabled={isSubmitting}>
                {isSubmitting ? <LoaderCircle className="animate-spin" size={17} /> : <ArrowRight size={17} />}
                {isSubmitting ? 'Verifying access...' : 'Enter admin console'}
              </Button>
            </form>
            <p className="admin-auth-note"><ShieldCheck size={14} /> Admin sessions use a separate security boundary from creator accounts.</p>
          </div>
        </div>
      </main>
    </div>
  );
}
