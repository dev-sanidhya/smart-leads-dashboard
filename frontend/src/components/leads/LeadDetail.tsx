import React from 'react';
import { Mail, Calendar, User, FileText } from 'lucide-react';
import type { Lead } from '../../types';
import Badge from '../ui/Badge';

interface LeadDetailProps {
  lead: Lead;
}

const LeadDetail: React.FC<LeadDetailProps> = ({ lead }) => (
  <div className="flex flex-col gap-5">
    <div className="flex items-center gap-2 flex-wrap">
      <Badge variant={lead.status}>{lead.status}</Badge>
      <Badge variant={lead.source}>{lead.source}</Badge>
    </div>

    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-400">
        <User className="w-4 h-4 text-gray-400 flex-shrink-0" />
        <span className="font-medium text-gray-900 dark:text-gray-100">{lead.name}</span>
      </div>
      <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-400">
        <Mail className="w-4 h-4 text-gray-400 flex-shrink-0" />
        <a href={`mailto:${lead.email}`} className="text-indigo-600 dark:text-indigo-400 hover:underline">{lead.email}</a>
      </div>
      <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-400">
        <Calendar className="w-4 h-4 text-gray-400 flex-shrink-0" />
        <span>Added {new Date(lead.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
      </div>
      {lead.createdBy && (
        <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-400">
          <User className="w-4 h-4 text-gray-400 flex-shrink-0" />
          <span>Created by <span className="font-medium text-gray-900 dark:text-gray-100">{lead.createdBy.name}</span></span>
          <Badge variant={lead.createdBy.role}>{lead.createdBy.role}</Badge>
        </div>
      )}
    </div>

    {lead.notes && (
      <div className="mt-1">
        <div className="flex items-center gap-2 mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
          <FileText className="w-4 h-4" />
          Notes
        </div>
        <p className="text-sm text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-800 rounded-lg p-3 whitespace-pre-wrap">
          {lead.notes}
        </p>
      </div>
    )}
  </div>
);

export default LeadDetail;
