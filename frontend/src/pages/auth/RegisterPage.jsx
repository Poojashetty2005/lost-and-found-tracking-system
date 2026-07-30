import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { FaUser, FaEnvelope, FaLock, FaPhone } from 'react-icons/fa';
import { useAuth } from '@/hooks/useAuth';
import { Field, Input } from '@/components/ui/FormField';
import Button from '@/components/ui/Button';
import { toast } from '@/utils/toast';

const RegisterPage = () => {
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm();

  const onSubmit = async (values) => {
    setServerError('');
    try {
      await registerUser(values);
      toast.success('Account created — welcome to Fondly!');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setServerError(err.response?.data?.message || 'Could not create your account.');
    }
  };

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold">Create your account</h1>
      <p className="mt-1 text-sm text-ink-soft">Report items and track claims in one place.</p>

      {serverError && (
        <p className="mt-4 rounded-xl bg-lost-light px-4 py-2.5 text-sm text-lost">{serverError}</p>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5">
        <Field label="Full name" error={errors.name?.message}>
          <div className="relative">
            <FaUser className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-soft" />
            <Input
              placeholder="Alex Johnson"
              className="pl-11"
              error={errors.name}
              {...register('name', { required: 'Name is required', minLength: { value: 2, message: 'Too short' } })}
            />
          </div>
        </Field>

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

        <Field label="Phone (optional)" error={errors.phone?.message}>
          <div className="relative">
            <FaPhone className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-soft" />
            <Input placeholder="+1 555 123 4567" className="pl-11" {...register('phone')} />
          </div>
        </Field>

        <Field label="Password" error={errors.password?.message} hint="At least 8 characters, with a number">
          <div className="relative">
            <FaLock className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-soft" />
            <Input
              type="password"
              placeholder="••••••••"
              className="pl-11"
              error={errors.password}
              {...register('password', {
                required: 'Password is required',
                minLength: { value: 8, message: 'At least 8 characters' },
                pattern: { value: /\d/, message: 'Include at least one number' },
              })}
            />
          </div>
        </Field>

        <Field label="Confirm password" error={errors.confirmPassword?.message}>
          <div className="relative">
            <FaLock className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-soft" />
            <Input
              type="password"
              placeholder="••••••••"
              className="pl-11"
              error={errors.confirmPassword}
              {...register('confirmPassword', {
                required: 'Please confirm your password',
                validate: (value) => value === watch('password') || 'Passwords do not match',
              })}
            />
          </div>
        </Field>

        <Button type="submit" isLoading={isSubmitting} className="w-full justify-center">
          Create account
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-ink-soft">
        Already have an account?{' '}
        <Link to="/login" className="font-medium text-primary hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
};

export default RegisterPage;
