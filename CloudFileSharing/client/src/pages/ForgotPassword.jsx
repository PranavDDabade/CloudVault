import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Mail, ArrowLeft, Send } from 'lucide-react';
import { authService } from '../services/authService';
import toast from 'react-hot-toast';
import AuthLayout from '../components/layout/AuthLayout';

const ForgotPassword = () => {
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm();

  const onSubmit = async ({ email }) => {
    setLoading(true);
    try {
      await authService.forgotPassword(email);
      setSent(true);
      toast.success('Reset link sent if account exists!');
    } catch {
      toast.error('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      headline="Locked out? It happens."
      title={sent ? 'Check your email' : 'Forgot password?'}
      subtitle={sent ? 'We sent instructions for setting a new password.' : "Enter your email and we'll send you a reset link."}
      footer={<Link to="/login" className="land-signin" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}><ArrowLeft size={16} /> Back to sign in</Link>}
    >
      {!sent ? (
            <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '14px', fontWeight: 500, color: 'var(--text-secondary)' }}>Email Address</label>
                <div style={{ position: 'relative' }}>
                  <Mail size={16} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input
                    type="email"
                    className="input"
                    style={{ paddingLeft: '48px' }}
                    placeholder="you@example.com"
                    {...register('email', { required: 'Email address is required' })}
                    autoFocus
                  />
                </div>
                {errors.email && <p style={{ color: 'var(--error)', fontSize: '13px' }}>{errors.email.message}</p>}
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                style={{ width: '100%', marginTop: '8px' }}
                disabled={loading}
              >
                {loading ? (
                  <div style={{ width: 20, height: 20, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', animation: 'spinSlow 0.8s linear infinite' }} />
                ) : (
                  <><Send size={16} /> Send Reset Link</>
                )}
              </button>
            </form>
      ) : (
        <p style={{ color: 'var(--text-secondary)', fontSize: '15px' }}>
          No email yet? Check your spam folder, or{' '}
          <button type="button" className="link-btn" onClick={() => setSent(false)}>try again</button>.
        </p>
      )}
    </AuthLayout>
  );
};

export default ForgotPassword;
