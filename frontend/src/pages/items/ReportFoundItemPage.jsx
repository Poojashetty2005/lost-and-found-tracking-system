import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { categoryService } from '@/services';
import { foundItemService } from '@/services/foundItemService';
import { Field, Input, Textarea, Select } from '@/components/ui/FormField';
import ImageDropzone from '@/components/items/ImageDropzone';
import Button from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { toast } from '@/utils/toast';

const ReportFoundItemPage = () => {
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
      const { data } = await foundItemService.create({
        ...values,
        location: { address: values.location },
        images,
      });
      toast.success('Found item reported — a QR code has been generated for it');
      navigate(`/found-items/${data.data.item._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not submit your report.');
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="font-display text-3xl font-semibold">Report a found item</h1>
      <p className="mt-1 text-ink-soft">
        Thanks for turning something in — this helps get it back to its owner faster.
      </p>

      <Card className="mt-8 space-y-5">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <Field label="Title" error={errors.title?.message}>
            <Input
              placeholder="e.g. Set of car keys"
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

            <Field label="Date found" error={errors.dateFound?.message}>
              <Input type="date" error={errors.dateFound} {...register('dateFound', { required: 'Date is required' })} />
            </Field>
          </div>

          <Field label="Description" error={errors.description?.message}>
            <Textarea
              placeholder="What does it look like? Any distinguishing details?"
              error={errors.description}
              {...register('description', { required: 'Description is required' })}
            />
          </Field>

          <Field label="Where it was found" error={errors.location?.message}>
            <Input
              placeholder="e.g. Gym entrance"
              error={errors.location}
              {...register('location', { required: 'Location is required' })}
            />
          </Field>

          <Field label="Current holder / where it's being kept" error={errors.currentHolder?.message}>
            <Input
              placeholder="e.g. Campus Security Office, Room 12"
              error={errors.currentHolder}
              {...register('currentHolder', { required: 'This is required so claimants know where to go' })}
            />
          </Field>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <Field label="Brand">
              <Input placeholder="e.g. Toyota" {...register('brand')} />
            </Field>
            <Field label="Color">
              <Input placeholder="e.g. Silver" {...register('color')} />
            </Field>
          </div>

          <Field label="Verification notes">
            <Textarea
              rows={2}
              placeholder="Details only the true owner would know — used to verify claims"
              {...register('verificationNotes')}
            />
          </Field>

          <Field label="Photos">
            <ImageDropzone files={images} onChange={setImages} />
          </Field>

          <Button type="submit" isLoading={isSubmitting} className="w-full justify-center">
            Submit report
          </Button>
        </form>
      </Card>
    </div>
  );
};

export default ReportFoundItemPage;
