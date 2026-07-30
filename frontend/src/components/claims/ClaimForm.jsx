import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { FaTimes } from 'react-icons/fa';
import { claimService } from '@/services/claimService';
import { Field, Textarea } from '@/components/ui/FormField';
import ImageDropzone from '@/components/items/ImageDropzone';
import Button from '@/components/ui/Button';
import { toast } from '@/utils/toast';

const ClaimForm = ({ item, itemType, onClose, onSubmitted }) => {
  const [images, setImages] = useState([]);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();

  const onSubmit = async (values) => {
    try {
      await claimService.create({
        itemType,
        item: item._id,
        proofDescription: values.proofDescription,
        proofImages: images,
      });
      toast.success('Claim submitted — the item owner and an admin will review it');
      onSubmitted?.();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not submit your claim.');
    }
  };

  return (
    <div className="glass-card p-6">
      <div className="flex items-center justify-between">
        <h3 className="font-display text-lg font-semibold">Claim this item</h3>
        <button onClick={onClose} className="text-ink-soft hover:text-ink" aria-label="Close">
          <FaTimes />
        </button>
      </div>
      <p className="mt-1 text-sm text-ink-soft">
        Describe details only the true owner would know. An admin verifies every claim before the reporter sees it.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4">
        <Field label="Proof of ownership" error={errors.proofDescription?.message}>
          <Textarea
            placeholder="e.g. The case has a small scratch on the back, and the lock screen photo is of a golden retriever."
            error={errors.proofDescription}
            {...register('proofDescription', { required: 'This helps us verify your claim' })}
          />
        </Field>

        <Field label="Supporting photos (optional)">
          <ImageDropzone files={images} onChange={setImages} max={4} />
        </Field>

        <Button type="submit" isLoading={isSubmitting} className="w-full justify-center">
          Submit claim
        </Button>
      </form>
    </div>
  );
};

export default ClaimForm;
