import React, { useState } from 'react';
import type { CreateLeadPayload, Lead, LeadSource, LeadStatus } from '../../types';
import Input from '../ui/Input';
import Select from '../ui/Select';
import Button from '../ui/Button';

const STATUS_OPTIONS = [
  { value: 'New', label: 'New' },
  { value: 'Contacted', label: 'Contacted' },
  { value: 'Qualified', label: 'Qualified' },
  { value: 'Lost', label: 'Lost' },
];

const SOURCE_OPTIONS = [
  { value: 'Website', label: 'Website' },
  { value: 'Instagram', label: 'Instagram' },
  { value: 'Referral', label: 'Referral' },
];

interface FormErrors {
  name?: string;
  email?: string;
  source?: string;
  notes?: string;
}

interface LeadFormProps {
  initialData?: Partial<Lead>;
  onSubmit: (data: CreateLeadPayload) => Promise<void>;
  onCancel: () => void;
  submitLabel?: string;
}

const LeadForm: React.FC<LeadFormProps> = ({ initialData, onSubmit, onCancel, submitLabel = 'Save Lead' }) => {
  const [form, setForm] = useState({
    name: initialData?.name || '',
    email: initialData?.email || '',
    status: (initialData?.status || 'New') as LeadStatus,
    source: (initialData?.source || '') as LeadSource | '',
    notes: initialData?.notes || '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const validate = (): boolean => {
    const errs: FormErrors = {};
    if (form.name.trim().length < 2) errs.name = 'Name must be at least 2 characters';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) errs.email = 'Enter a valid email address';
    if (!form.source) errs.source = 'Source is required';
    if (form.notes.length > 1000) errs.notes = 'Notes cannot exceed 1000 characters';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleChange = (field: keyof typeof form) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field as keyof FormErrors]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setIsSubmitting(true);
    setServerError(null);
    try {
      await onSubmit({ ...form, source: form.source as LeadSource });
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } } };
      setServerError(e.response?.data?.message || 'Something went wrong');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      {serverError && (
        <div className="px-4 py-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-sm">
          {serverError}
        </div>
      )}
      <Input label="Name" value={form.name} onChange={handleChange('name')} error={errors.name} placeholder="John Doe" required />
      <Input label="Email" type="email" value={form.email} onChange={handleChange('email')} error={errors.email} placeholder="john@example.com" required />
      <div className="grid grid-cols-2 gap-4">
        <Select label="Status" value={form.status} onChange={handleChange('status')} options={STATUS_OPTIONS} />
        <Select label="Source" value={form.source} onChange={handleChange('source')} options={SOURCE_OPTIONS} placeholder="Select source" error={errors.source} />
      </div>
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Notes</label>
        <textarea
          value={form.notes}
          onChange={handleChange('notes')}
          rows={3}
          placeholder="Optional notes..."
          className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 placeholder-gray-400 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors resize-none"
        />
        {errors.notes && <p className="text-xs text-red-500">{errors.notes}</p>}
      </div>
      <div className="flex gap-3 pt-2">
        <Button type="submit" isLoading={isSubmitting} className="flex-1">{submitLabel}</Button>
        <Button type="button" variant="secondary" onClick={onCancel} className="flex-1">Cancel</Button>
      </div>
    </form>
  );
};

export default LeadForm;
