import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { FaEnvelope, FaCheckCircle } from 'react-icons/fa';
import { authService } from '@/services/authService';
import { Field, Input } from '@/components/ui/FormField';
import Button from '@/components/ui/Button';

const ForgotPasswordPage = () => {
  const [sent, setSent] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();

  const onSubmit = async ({ email }) => {
    try {
      await authService.forgotPassword(email);
    } finally {
      // Always show the same confirmation, regardless of whether the
      // email exists — the API intentionally doesn't reveal that.
      setSent(true);
    }
  };

  if (sent) {
    return (
      <div className="text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-found-light text-2xl text-found">
          <FaCheckCircle />
        </div>
        <h1 className="mt-4 font-display text-2xl font-semibold">Check your inbox</h1>
        <p className="mt-2 text-sm text-ink-soft">
          If an account exists for that email, we've sent a link to reset your password.
        </p>
        <Link to="/login" className="mt-6 inline-block text-sm font-medium text-primary hover:underline">
          Back to sign in
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold">Reset your password</h1>
      <p className="mt-1 text-sm text-ink-soft">Enter your email and we'll send you a reset link.</p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5">
        <Field label="Email" error={errors.email?.message}>
          <div className="relative">
            <FaEnvelope className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-soft" />
            <Input
              type="email"
              placeholder="you@example.com"
              className="pl-11"
              error={errors.email}
              {...register('email', { required: 'Email is required' })}
            />
          </div>
        </Field>

        <Button type="submit" isLoading={isSubmitting} className="w-full justify-center">
          Send reset link
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-ink-soft">
        Remembered it?{' '}
        <Link to="/login" className="font-medium text-primary hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
};

export default ForgotPasswordPage;
