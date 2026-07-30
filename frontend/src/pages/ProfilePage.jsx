import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { FaCamera } from 'react-icons/fa';
import { userService } from '@/services';
import { useAuth } from '@/hooks/useAuth';
import { Field, Input } from '@/components/ui/FormField';
import Button from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { toast } from '@/utils/toast';
import { timeAgo } from '@/utils/format';

const ProfilePage = () => {
  const { user, updateUser } = useAuth();
  const fileInputRef = useRef(null);
  const [activity, setActivity] = useState([]);
  const [uploading, setUploading] = useState(false);

  const profileForm = useForm({ defaultValues: { name: user?.name, phone: user?.phone || '' } });
  const passwordForm = useForm();

  useEffect(() => {
    userService.getActivity().then(({ data }) => setActivity(data.data.activity));
  }, []);

  const onProfileSubmit = async (values) => {
    try {
      const { data } = await userService.updateProfile(values);
      updateUser(data.data.user);
      toast.success('Profile updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update your profile.');
    }
  };

  const onPasswordSubmit = async (values) => {
    try {
      await userService.changePassword(values);
      toast.success('Password changed');
      passwordForm.reset();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not change your password.');
    }
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const { data } = await userService.uploadAvatar(file);
      updateUser(data.data.user);
      toast.success('Avatar updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not upload avatar.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="font-display text-2xl font-semibold">Profile settings</h1>

      <Card className="mt-6">
        <div className="flex items-center gap-4">
          <button
            onClick={() => fileInputRef.current?.click()}
            className="group relative h-20 w-20 shrink-0 overflow-hidden rounded-full bg-primary-light text-2xl text-primary"
          >
            {user?.avatar?.url ? (
              <img src={user.avatar.url} alt="" className="h-full w-full object-cover" />
            ) : (
              <span className="flex h-full w-full items-center justify-center font-display">
                {user?.name?.[0]?.toUpperCase()}
              </span>
            )}
            <span className="absolute inset-0 flex items-center justify-center bg-ink/50 text-white opacity-0 transition-opacity group-hover:opacity-100">
              <FaCamera />
            </span>
          </button>
          <input ref={fileInputRef} type="file" accept="image/*" hidden onChange={handleAvatarChange} />
          <div>
            <p className="font-medium">{user?.name}</p>
            <p className="text-sm text-ink-soft">{user?.email}</p>
            {uploading && <p className="mt-1 text-xs text-primary">Uploading…</p>}
          </div>
        </div>

        <form onSubmit={profileForm.handleSubmit(onProfileSubmit)} className="mt-6 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Full name" error={profileForm.formState.errors.name?.message}>
              <Input {...profileForm.register('name', { required: 'Name is required' })} />
            </Field>
            <Field label="Phone">
              <Input {...profileForm.register('phone')} />
            </Field>
          </div>
          <Button type="submit" isLoading={profileForm.formState.isSubmitting}>
            Save changes
          </Button>
        </form>
      </Card>

      <Card className="mt-6">
        <h2 className="font-display text-base font-semibold">Change password</h2>
        <form onSubmit={passwordForm.handleSubmit(onPasswordSubmit)} className="mt-4 space-y-4">
          <Field label="Current password" error={passwordForm.formState.errors.currentPassword?.message}>
            <Input type="password" {...passwordForm.register('currentPassword', { required: 'Required' })} />
          </Field>
          <Field label="New password" error={passwordForm.formState.errors.newPassword?.message}>
            <Input
              type="password"
              {...passwordForm.register('newPassword', {
                required: 'Required',
                minLength: { value: 8, message: 'At least 8 characters' },
                pattern: { value: /\d/, message: 'Include a number' },
              })}
            />
          </Field>
          <Button type="submit" isLoading={passwordForm.formState.isSubmitting}>
            Update password
          </Button>
        </form>
      </Card>

      <Card className="mt-6">
        <h2 className="font-display text-base font-semibold">Recent activity</h2>
        <div className="mt-4 space-y-3">
          {activity.length === 0 && <p className="text-sm text-ink-soft">No activity yet.</p>}
          {activity.map((a) => (
            <div key={a._id} className="flex items-center justify-between border-b border-ink/5 pb-3 text-sm last:border-0 dark:border-white/10">
              <span className="text-ink-soft">{a.description}</span>
              <span className="text-xs text-ink-soft/70">{timeAgo(a.createdAt)}</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};

export default ProfilePage;
