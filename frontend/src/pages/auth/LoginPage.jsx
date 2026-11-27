import { Eye, EyeOff, LogIn, Send } from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Alert from '../../components/common/Alert.jsx';
import Button from '../../components/common/Button.jsx';
import Input from '../../components/common/Input.jsx';
import AuthLayout from '../../components/layout/AuthLayout.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import * as authService from '../../services/authService.js';
import { getApiError } from '../../utils/formatters.js';
import { dashboardPathForRole } from '../../utils/navigation.js';

const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [deactivated, setDeactivated] = useState(false);
  const [requestMessage, setRequestMessage] = useState('');
  const [requestSent, setRequestSent] = useState('');
  const [requesting, setRequesting] = useState(false);

  const handleChange = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setRequestSent('');
    setDeactivated(false);
    setSubmitting(true);

    try {
      const user = await login(form);
      const fallback = dashboardPathForRole(user.role);
      navigate(location.state?.from?.pathname || fallback, { replace: true });
    } catch (apiError) {
      const code = apiError?.response?.data?.code;
      setError(getApiError(apiError, 'Unable to login'));
      if (code === 'ACCOUNT_DEACTIVATED') setDeactivated(true);
    } finally {
      setSubmitting(false);
    }
  };

  const handleReactivationRequest = async (event) => {
    event.preventDefault();
    setError('');
    setRequestSent('');
    setRequesting(true);
    try {
      const response = await authService.requestReactivation({ email: form.email, message: requestMessage });
      setRequestSent(response.message || 'Reactivation request sent to admin.');
      setRequestMessage('');
    } catch (apiError) {
      setError(getApiError(apiError, 'Unable to send reactivation request'));
    } finally {
      setRequesting(false);
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to continue to your dashboard."
      showBackLink={false}
      footer={
        <>
          Don&apos;t have an account?{' '}
          <Link to="/register" className="font-semibold text-brand-700 hover:text-brand-900">
            Register
          </Link>
        </>
      }
    >
      <form className="space-y-4" onSubmit={handleSubmit}>
        {error ? <Alert variant="error">{error}</Alert> : null}
        <Input id="email" name="email" label="Email" type="email" placeholder="you@example.com" value={form.email} onChange={handleChange} required autoComplete="email" />
        <div>
          <div className="relative">
            <Input
              id="password"
              name="password"
              label="Password"
              type={showPassword ? 'text' : 'password'}
              value={form.password}
              onChange={handleChange}
              required
              autoComplete="current-password"
            />
            <button
              type="button"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-3 top-[42px] grid h-7 w-7 place-items-center rounded-md text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              onClick={() => setShowPassword((value) => !value)}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          <div className="mt-2 flex justify-end">
            <Link to="/forgot-password" className="text-xs font-medium text-brand-700 hover:text-brand-900">
              Forgot password?
            </Link>
          </div>
        </div>
        <Button type="submit" className="w-full" disabled={submitting}>
          <LogIn size={16} />
          {submitting ? 'Signing in...' : 'Sign In'}
        </Button>
      </form>
      {deactivated ? (
        <form className="mt-4 space-y-3 rounded-xl border border-amber-200 bg-amber-50 p-4" onSubmit={handleReactivationRequest}>
          <p className="text-sm font-medium text-amber-900">Request account reactivation</p>
          <p className="text-xs text-amber-700">If you need access again, send a message to the admin.</p>
          {requestSent ? <Alert variant="success">{requestSent}</Alert> : null}
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-slate-700">Message to admin</span>
            <textarea
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
              rows={3}
              maxLength={1000}
              required
              value={requestMessage}
              onChange={(e) => setRequestMessage(e.target.value)}
              placeholder="Please reactivate my account. I have rejoined the organization."
            />
          </label>
          <Button type="submit" variant="secondary" className="w-full" disabled={requesting || !form.email}>
            <Send size={15} />
            {requesting ? 'Sending...' : 'Send Reactivation Request'}
          </Button>
        </form>
      ) : null}
    </AuthLayout>
  );
};

export default LoginPage;