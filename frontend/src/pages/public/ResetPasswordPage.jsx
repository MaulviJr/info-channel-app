// frontend/src/pages/public/ResetPasswordPage.jsx
import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { resetPasswordAPI } from '../../api/auth.api';
import AuthLayout from '../../components/common/AuthLayout';
import AuthCard from '../../components/common/AuthCard';
import FormInput from '../../components/common/FormInput';
import LoadingButton from '../../components/common/LoadingButton';
import ErrorAlert from '../../components/common/ErrorAlert';

function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const navigate = useNavigate();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const onSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!token) {
      setError('Reset link is missing or invalid.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setIsSubmitting(true);
    try {
      await resetPasswordAPI({ token, password });
      navigate('/login', { replace: true });
    } catch (err) {
      setError(err?.response?.data?.message || 'Reset link is invalid or has expired.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout
      eyebrow="Account recovery"
      title="Set a new password"
      description="Choose a strong password for your account."
    >
      <AuthCard title="New password" subtitle="Must be at least 8 characters.">
        <form className="mt-6 space-y-5" onSubmit={onSubmit}>
          <FormInput
            id="password"
            label="New password"
            type="password"
            autoComplete="new-password"
            registerProps={{
              value: password,
              onChange: (e) => setPassword(e.target.value),
              required: true,
              minLength: 8,
            }}
          />
          <FormInput
            id="confirmPassword"
            label="Confirm new password"
            type="password"
            autoComplete="new-password"
            registerProps={{
              value: confirmPassword,
              onChange: (e) => setConfirmPassword(e.target.value),
              required: true,
              minLength: 8,
            }}
          />
          <ErrorAlert message={error} />
          <LoadingButton
            isLoading={isSubmitting}
            loadingText="Resetting..."
            idleText="Reset password"
          />
        </form>
      </AuthCard>
    </AuthLayout>
  );
}

export default ResetPasswordPage;