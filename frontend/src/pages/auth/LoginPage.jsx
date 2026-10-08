import { useState } from 'react';
import './auth.css';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, LoaderCircle, Sparkles, Info } from 'lucide-react';
import { FormField } from '@/components/form/FormField';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/context/AuthContext';
import { getGoogleAuthUrl, submitAuthRequest } from './authApi';

function GoogleIcon(props) {
  return (
    <svg className="h-4 w-4 mr-2" viewBox="0 0 24 24" {...props}>
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
      />
    </svg>
  );
}

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleChange(e) {
    setForm((current) => ({ ...current, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      if (login) {
        await login(form);
      } else {
        await submitAuthRequest('login', form);
      }
      const destination = location.state?.from?.pathname || '/dashboard';
      navigate(destination, { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleGoogleLogin() {
    window.location.href = getGoogleAuthUrl();
  }

  return (
    <div className="auth-page">
      <div className="auth-visual" aria-hidden="true">
        <div className="auth-orbit auth-orbit-one" />
        <div className="auth-orbit auth-orbit-two" />
        <div className="auth-visual-copy">
          <div className="auth-brand-mark"><Sparkles size={16} /> Link Tree</div>
          <p className="auth-kicker">Your digital presence, beautifully yours.</p>
          <h1>Make your corner of the internet feel like home.</h1>
          <div className="auth-quote">“A simple link can open a whole world.”</div>
        </div>
      </div>
      <main className="auth-panel">
        <div className="auth-form-wrap">
          <div className="auth-mobile-brand"><Sparkles size={16} /> Link Tree</div>
          <div className="auth-heading">
            <p className="auth-eyebrow">Welcome back</p>
            <h2>Sign in to your space</h2>
            <p>Pick up where you left off and keep sharing what matters.</p>
          </div>
          <div className="auth-form-card">
          {location.state?.sessionExpired && (
            <div className="mb-4 flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800" role="alert">
              <Info size={14} className="shrink-0" />
              <span>Please sign in with your creator account to continue.</span>
            </div>
          )}
          <Button
            type="button"
            variant="outline"
            className="auth-google-button"
            onClick={handleGoogleLogin}
          >
            <GoogleIcon />
            Continue with Google
          </Button>

          <div className="relative my-2">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="auth-divider-label">Or continue with email</span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <FormField label="Email address" htmlFor="email" required>
              <Input id="email" type="email" name="email" value={form.email} onChange={handleChange} placeholder="you@example.com" autoComplete="email" required />
            </FormField>
            <FormField label="Password" htmlFor="password" required>
              <div className="auth-password-field">
                <Input id="password" type={showPassword ? 'text' : 'password'} name="password" value={form.password} onChange={handleChange} autoComplete="current-password" required />
                <button type="button" className="auth-password-toggle" onClick={() => setShowPassword((current) => !current)} aria-label={showPassword ? 'Hide password' : 'Show password'}>
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              <Link to="/forgot-password" className="auth-forgot-link">Forgot password?</Link>
            </FormField>
            {error && <p className="auth-error" role="alert">{error}</p>}
            <Button type="submit" className="auth-submit-button" disabled={isSubmitting}>
              {isSubmitting ? <LoaderCircle className="animate-spin" size={17} /> : <ArrowRight size={17} />}
              {isSubmitting ? 'Signing in...' : 'Sign in'}
            </Button>
          </form>
          </div>
          <p className="auth-switch">New to Link Tree? <Link to="/signup">Create an account <ArrowRight size={14} /></Link></p>
        </div>
      </main>
    </div>
  );
}
