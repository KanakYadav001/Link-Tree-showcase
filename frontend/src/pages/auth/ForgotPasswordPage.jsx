import { useEffect, useState } from 'react';
import './auth.css';
import { ArrowLeft, ArrowRight, CheckCircle2, Eye, EyeOff, LoaderCircle, ShieldCheck, Sparkles } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { FormField } from '@/components/form/FormField';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { submitAuthRequest } from './authApi';

const initialForm = { email: '', otp: '', password: '', confirmPassword: '' };

/** /forgot-password — Password recovery and email OTP verification. */
export default function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState('request');
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resendIn, setResendIn] = useState(0);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (!resendIn) return undefined;
    const timer = window.setInterval(() => {
      setResendIn((current) => Math.max(0, current - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [resendIn]);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: name === 'otp' ? value.replace(/\D/g, '').slice(0, 6) : value }));
    setError('');
    setSuccess('');
  }

  function validateStep() {
    if (step === 'request' && !/^\S+@\S+\.\S+$/.test(form.email)) return 'Enter a valid email address.';
    if (step === 'verify' && form.otp.length !== 6) return 'Enter the six-digit code from your email.';
    if (step === 'reset' && form.password.length < 8) return 'Your new password must be at least 8 characters.';
    if (step === 'reset' && form.password !== form.confirmPassword) return 'Your passwords do not match.';
    return '';
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const validationError = validateStep();
    if (validationError) {
      setError(validationError);
      return;
    }

    setError('');
    setSuccess('');
    setIsSubmitting(true);
    try {
      if (step === 'request') {
        await submitAuthRequest('password/forgot', { email: form.email });
        setStep('verify');
        setResendIn(30);
        setSuccess(`We sent a six-digit code to ${form.email}.`);
      } else if (step === 'verify') {
        setStep('reset');
        setSuccess('Code verified. Choose a new password for your account.');
      } else {
        await submitAuthRequest('password/reset', {
          email: form.email,
          otp: form.otp,
          newPassword: form.password,
        });
        setSuccess('Your password has been updated. You can sign in now.');
      }
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleResend() {
    if (resendIn || isSubmitting) return;
    setError('');
    setIsSubmitting(true);
    try {
      await submitAuthRequest('password/forgot', { email: form.email });
      setSuccess('A new code is on its way.');
      setResendIn(30);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  function goBack() {
    setError('');
    setSuccess('');
    if (step === 'request') navigate('/login');
    else setStep(step === 'reset' ? 'verify' : 'request');
  }

  const isComplete = step === 'reset' && success.startsWith('Your password');
  const stepNumber = step === 'request' ? '01' : step === 'verify' ? '02' : '03';
  const heading = step === 'request' ? 'Find your way back in.' : step === 'verify' ? 'Check your inbox.' : 'Make it memorable.';
  const description = step === 'request'
    ? 'Enter your email and we’ll send a one-time code to help you get back to your page.'
    : step === 'verify'
      ? 'Enter the code we sent you. It expires shortly for your security.'
      : 'Use at least eight characters. You’ll be ready to sign in as soon as you save it.';

  return (
    <div className="auth-page">
      <div className="auth-visual auth-visual-recovery" aria-hidden="true">
        <div className="auth-orbit auth-orbit-one" />
        <div className="auth-orbit auth-orbit-two" />
        <div className="auth-visual-copy">
          <div className="auth-brand-mark"><Sparkles size={16} /> Link Tree</div>
          <p className="auth-kicker">A little help, right when you need it.</p>
          <h1>Your page is still yours.</h1>
          <div className="auth-quote">“Good things are worth finding your way back to.”</div>
        </div>
      </div>
      <main className="auth-panel">
        <div className="auth-form-wrap">
          <div className="auth-mobile-brand"><Sparkles size={16} /> Link Tree</div>
          <div className="auth-heading">
            <p className="auth-eyebrow">Password recovery · {stepNumber}</p>
            <h2>{heading}</h2>
            <p>{description}</p>
          </div>
          <div className="auth-form-card">
            {isComplete ? (
              <div className="auth-success-state">
                <CheckCircle2 size={34} strokeWidth={1.5} />
                <h3>Password updated</h3>
                <p>Your new password is ready. Head back to your account.</p>
                <Button type="button" className="auth-submit-button" onClick={() => navigate('/login')}>
                  Return to sign in <ArrowRight size={17} />
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                {step === 'request' && (
                  <FormField label="Email address" htmlFor="email" hint="We’ll never share your email." required>
                    <Input id="email" type="email" name="email" value={form.email} onChange={handleChange} placeholder="you@example.com" autoComplete="email" required autoFocus />
                  </FormField>
                )}
                {step === 'verify' && (
                  <FormField label="Verification code" htmlFor="otp" hint="The code is six numbers." required>
                    <Input id="otp" name="otp" value={form.otp} onChange={handleChange} placeholder="000000" inputMode="numeric" autoComplete="one-time-code" maxLength={6} className="auth-otp-input" required autoFocus />
                  </FormField>
                )}
                {step === 'reset' && (
                  <>
                    <FormField label="New password" htmlFor="password" hint="At least 8 characters." required>
                      <div className="auth-password-field">
                        <Input id="password" type={showPassword ? 'text' : 'password'} name="password" value={form.password} onChange={handleChange} autoComplete="new-password" required autoFocus />
                        <button type="button" className="auth-password-toggle" onClick={() => setShowPassword((current) => !current)} aria-label={showPassword ? 'Hide password' : 'Show password'}>
                          {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                        </button>
                      </div>
                    </FormField>
                    <FormField label="Confirm password" htmlFor="confirmPassword" required>
                      <Input id="confirmPassword" type={showPassword ? 'text' : 'password'} name="confirmPassword" value={form.confirmPassword} onChange={handleChange} autoComplete="new-password" required />
                    </FormField>
                  </>
                )}
                {error && <p className="auth-error" role="alert">{error}</p>}
                {success && <p className="auth-success" role="status"><CheckCircle2 size={15} /> {success}</p>}
                <Button type="submit" className="auth-submit-button" disabled={isSubmitting}>
                  {isSubmitting ? <LoaderCircle className="animate-spin" size={17} /> : <ArrowRight size={17} />}
                  {isSubmitting ? 'Working...' : step === 'request' ? 'Send recovery code' : step === 'verify' ? 'Verify code' : 'Update password'}
                </Button>
                {step === 'verify' && (
                  <button type="button" className="auth-resend" onClick={handleResend} disabled={resendIn > 0 || isSubmitting}>
                    {resendIn ? `Resend code in ${resendIn}s` : 'Resend code'}
                  </button>
                )}
              </form>
            )}
          </div>
          {!isComplete && <button type="button" className="auth-back-link" onClick={goBack}><ArrowLeft size={14} /> {step === 'request' ? 'Back to sign in' : 'Use a different step'}</button>}
          {isComplete && <p className="auth-switch"><Link to="/login">Return to sign in <ArrowRight size={14} /></Link></p>}
        </div>
      </main>
      <div className="auth-security-note"><ShieldCheck size={14} /> Your account details stay private</div>
    </div>
  );
}
