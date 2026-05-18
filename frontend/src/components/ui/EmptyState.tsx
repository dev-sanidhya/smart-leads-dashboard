import React from 'react';
import { Users } from 'lucide-react';

interface EmptyStateProps {
  title?: string;
  description?: string;
  action?: React.ReactNode;
}

const EmptyState: React.FC<EmptyStateProps> = ({
  title = 'No leads found',
  description = 'Get started by adding your first lead.',
  action,
}) => (
  <div className="flex flex-col items-center justify-center gap-4 py-20 text-center">
    <div className="p-4 rounded-full bg-gray-100 dark:bg-gray-800">
      <Users className="w-10 h-10 text-gray-400" />
    </div>
    <div>
      <h3 className="text-base font-semibold text-gray-700 dark:text-gray-300">{title}</h3>
      <p className="mt-1 text-sm text-gray-500 dark:text-gray-500">{description}</p>
    </div>
    {action}
  </div>
);

export default EmptyState;
