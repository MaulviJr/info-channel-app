// frontend/src/pages/public/ForgotPasswordPage.jsx
import { useState } from 'react';
import { forgotPasswordAPI } from '../../api/auth.api';
import AuthLayout from '../../components/common/AuthLayout';
import AuthCard from '../../components/common/AuthCard';
import FormInput from '../../components/common/FormInput';
import LoadingButton from '../../components/common/LoadingButton';
import ErrorAlert from '../../components/common/ErrorAlert';
import AuthRedirect from '../../components/common/AuthRedirect';

function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const onSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      await forgotPasswordAPI(email.trim());
      setSent(true);
    } catch (err) {
      setError(err?.response?.data?.message || 'Something went wrong. Try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout
      eyebrow="Account recovery"
      title="Forgot your password?"
      description="Enter your email and we'll send you a link to reset it."
    >
      <AuthCard title="Reset password" subtitle="We'll email you a secure link.">
        {sent ? (
          <div className="mt-6 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            If an account exists for that email, a reset link is on its way.
          </div>
        ) : (
          <form className="mt-6 space-y-5" onSubmit={onSubmit}>
            <FormInput
              id="email"
              label="Email"
              type="email"
              autoComplete="email"
              registerProps={{
                value: email,
                onChange: (e) => setEmail(e.target.value),
                required: true,
              }}
            />
            <ErrorAlert message={error} />
            <LoadingButton
              isLoading={isSubmitting}
              loadingText="Sending..."
              idleText="Send reset link"
            />
          </form>
        )}
        <AuthRedirect text="Remembered your password?" linkText="Sign in" to="/login" />
      </AuthCard>
    </AuthLayout>
  );
}

export default ForgotPasswordPage;