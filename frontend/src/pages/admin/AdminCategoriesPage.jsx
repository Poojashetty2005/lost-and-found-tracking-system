import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { FaPlus, FaTrash } from 'react-icons/fa';
import { categoryService } from '@/services';
import { PageLoader } from '@/components/ui/States';
import { Field, Input } from '@/components/ui/FormField';
import Button from '@/components/ui/Button';
import { confirmDialog, toast } from '@/utils/toast';

const AdminCategoriesPage = () => {
  const [categories, setCategories] = useState(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm();

  const load = () => categoryService.list().then(({ data }) => setCategories(data.data.categories));

  useEffect(() => {
    load();
  }, []);

  const onSubmit = async (values) => {
    try {
      await categoryService.create(values);
      toast.success('Category created');
      reset();
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not create category.');
    }
  };

  const handleDelete = async (cat) => {
    const confirmed = await confirmDialog({
      title: `Delete "${cat.name}"?`,
      text: 'Categories in use will be deactivated instead of deleted.',
      confirmText: 'Delete',
      danger: true,
    });
    if (!confirmed) return;
    await categoryService.remove(cat._id);
    toast.success('Category removed');
    load();
  };

  if (!categories) return <PageLoader />;

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold">Categories</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="glass-card mt-6 flex flex-col gap-3 p-4 sm:flex-row sm:items-end">
        <Field label="Name" error={errors.name?.message} >
          <Input placeholder="e.g. Electronics" {...register('name', { required: 'Required' })} />
        </Field>
        <Field label="Description">
          <Input placeholder="Optional" {...register('description')} />
        </Field>
        <Button type="submit" isLoading={isSubmitting}>
          <FaPlus className="h-3.5 w-3.5" /> Add
        </Button>
      </form>

      <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((c) => (
          <div key={c._id} className="glass-card flex items-center justify-between p-4">
            <div>
              <p className="font-medium">{c.name}</p>
              {c.description && <p className="text-xs text-ink-soft">{c.description}</p>}
            </div>
            <button onClick={() => handleDelete(c)} className="text-lost hover:text-lost/80">
              <FaTrash className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminCategoriesPage;
