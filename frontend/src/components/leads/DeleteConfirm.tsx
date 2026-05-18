import React, { useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import type { Lead } from '../../types';
import Button from '../ui/Button';

interface DeleteConfirmProps {
  lead: Lead;
  onConfirm: () => Promise<void>;
  onCancel: () => void;
}

const DeleteConfirm: React.FC<DeleteConfirmProps> = ({ lead, onConfirm, onCancel }) => {
  const [isDeleting, setIsDeleting] = useState(false);

  const handleConfirm = async () => {
    setIsDeleting(true);
    try {
      await onConfirm();
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-3">
        <div className="flex-shrink-0 p-2 rounded-full bg-red-100 dark:bg-red-900/30">
          <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400" />
        </div>
        <div>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Are you sure you want to delete{' '}
            <span className="font-semibold text-gray-900 dark:text-gray-100">{lead.name}</span>?
            This action cannot be undone.
          </p>
        </div>
      </div>
      <div className="flex gap-3">
        <Button variant="danger" isLoading={isDeleting} onClick={handleConfirm} className="flex-1">
          Delete Lead
        </Button>
        <Button variant="secondary" onClick={onCancel} className="flex-1">Cancel</Button>
      </div>
    </div>
  );
};

export default DeleteConfirm;
