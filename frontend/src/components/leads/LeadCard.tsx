import React from 'react';
import { Pencil, Trash2, Mail, Calendar } from 'lucide-react';
import type { Lead } from '../../types';
import Badge from '../ui/Badge';

interface LeadCardProps {
  lead: Lead;
  isAdmin: boolean;
  onEdit: (lead: Lead) => void;
  onDelete: (lead: Lead) => void;
  onClick: (lead: Lead) => void;
}

const LeadCard: React.FC<LeadCardProps> = ({ lead, isAdmin, onEdit, onDelete, onClick }) => (
  <div
    className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-4 hover:shadow-md hover:border-indigo-200 dark:hover:border-indigo-800 transition-all cursor-pointer group"
    onClick={() => onClick(lead)}
  >
    <div className="flex items-start justify-between gap-2">
      <div className="flex-1 min-w-0">
        <h3 className="font-semibold text-gray-900 dark:text-gray-100 truncate">{lead.name}</h3>
        <div className="flex items-center gap-1.5 mt-0.5 text-gray-500 dark:text-gray-400">
          <Mail className="w-3.5 h-3.5 flex-shrink-0" />
          <span className="text-xs truncate">{lead.email}</span>
        </div>
      </div>
      <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity" onClick={(e) => e.stopPropagation()}>
        <button
          onClick={() => onEdit(lead)}
          className="p-1.5 rounded-lg hover:bg-indigo-50 dark:hover:bg-indigo-900/30 text-gray-400 hover:text-indigo-600 transition-colors"
          title="Edit lead"
        >
          <Pencil className="w-3.5 h-3.5" />
        </button>
        {isAdmin && (
          <button
            onClick={() => onDelete(lead)}
            className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/30 text-gray-400 hover:text-red-500 transition-colors"
            title="Delete lead"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>

    <div className="flex items-center gap-2 mt-3">
      <Badge variant={lead.status}>{lead.status}</Badge>
      <Badge variant={lead.source}>{lead.source}</Badge>
    </div>

    <div className="flex items-center gap-1.5 mt-3 text-gray-400 dark:text-gray-500">
      <Calendar className="w-3 h-3" />
      <span className="text-xs">{new Date(lead.createdAt).toLocaleDateString()}</span>
    </div>
  </div>
);

export default LeadCard;
