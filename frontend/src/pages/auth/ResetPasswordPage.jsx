import { useNavigate, useParams, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { FaLock } from 'react-icons/fa';
import { authService } from '@/services/authService';
import { setAccessToken } from '@/services/api';
import { Field, Input } from '@/components/ui/FormField';
import Button from '@/components/ui/Button';
import { toast } from '@/utils/toast';

const ResetPasswordPage = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm();

  const onSubmit = async ({ password }) => {
    try {
      const { data } = await authService.resetPassword(token, password);
      setAccessToken(data.data.accessToken);
      toast.success('Password reset. You are now signed in.');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || 'That reset link is invalid or has expired.');
    }
  };

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold">Choose a new password</h1>
      <p className="mt-1 text-sm text-ink-soft">Make it at least 8 characters, with a number.</p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5">
        <Field label="New password" error={errors.password?.message}>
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

        <Field label="Confirm new password" error={errors.confirmPassword?.message}>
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
          Reset password
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-ink-soft">
        <Link to="/login" className="font-medium text-primary hover:underline">
          Back to sign in
        </Link>
      </p>
    </div>
  );
};

export default ResetPasswordPage;
