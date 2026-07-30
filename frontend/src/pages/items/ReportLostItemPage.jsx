import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { categoryService } from '@/services';
import { lostItemService } from '@/services/lostItemService';
import { Field, Input, Textarea, Select } from '@/components/ui/FormField';
import ImageDropzone from '@/components/items/ImageDropzone';
import Button from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { toast } from '@/utils/toast';

const ReportLostItemPage = () => {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [images, setImages] = useState([]);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();

  useEffect(() => {
    categoryService.list().then(({ data }) => setCategories(data.data.categories)).catch(() => {});
  }, []);

  const onSubmit = async (values) => {
    try {
      const { data } = await lostItemService.create({
        ...values,
        location: { address: values.location },
        images,
      });
      toast.success('Lost item reported');
      navigate(`/lost-items/${data.data.item._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not submit your report.');
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="font-display text-3xl font-semibold">Report a lost item</h1>
      <p className="mt-1 text-ink-soft">
        The more detail you give, the better we can match it against items that turn up.
      </p>

      <Card className="mt-8 space-y-5">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <Field label="Title" error={errors.title?.message}>
            <Input
              placeholder="e.g. Black iPhone 15 Pro"
              error={errors.title}
              {...register('title', { required: 'Title is required', minLength: { value: 3, message: 'Too short' } })}
            />
          </Field>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <Field label="Category" error={errors.category?.message}>
              <Select error={errors.category} {...register('category', { required: 'Pick a category' })}>
                <option value="">Select a category</option>
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </Select>
            </Field>

            <Field label="Date lost" error={errors.dateLost?.message}>
              <Input type="date" error={errors.dateLost} {...register('dateLost', { required: 'Date is required' })} />
            </Field>
          </div>

          <Field label="Description" error={errors.description?.message}>
            <Textarea
              placeholder="What does it look like? Any distinguishing details?"
              error={errors.description}
              {...register('description', { required: 'Description is required' })}
            />
          </Field>

          <Field label="Last known location" error={errors.location?.message}>
            <Input
              placeholder="e.g. Main Library, 2nd floor"
              error={errors.location}
              {...register('location', { required: 'Location is required' })}
            />
          </Field>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            <Field label="Brand">
              <Input placeholder="e.g. Apple" {...register('brand')} />
            </Field>
            <Field label="Color">
              <Input placeholder="e.g. Black" {...register('color')} />
            </Field>
            <Field label="Reward (optional)">
              <Input type="number" min="0" placeholder="0" {...register('reward')} />
            </Field>
          </div>

          <Field label="Unique identification marks">
            <Textarea rows={2} placeholder="Scratches, stickers, engravings…" {...register('uniqueMarks')} />
          </Field>

          <Field label="Photos">
            <ImageDropzone files={images} onChange={setImages} />
          </Field>

          <label className="flex items-center gap-2 text-sm text-ink-soft">
            <input type="checkbox" defaultChecked className="rounded" {...register('ownerContactHidden')} />
            Keep my contact details private until a claim is approved
          </label>

          <Button type="submit" isLoading={isSubmitting} className="w-full justify-center">
            Submit report
          </Button>
        </form>
      </Card>
    </div>
  );
};

export default ReportLostItemPage;
