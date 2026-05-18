import React from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import type { LeadFilters, LeadSource, LeadStatus, SortOrder } from '../../types';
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

const SORT_OPTIONS = [
  { value: 'latest', label: 'Latest First' },
  { value: 'oldest', label: 'Oldest First' },
];

interface LeadFiltersProps {
  filters: LeadFilters;
  searchInput: string;
  onSearchChange: (value: string) => void;
  onFilterChange: (updates: Partial<LeadFilters>) => void;
  onReset: () => void;
}

const LeadFiltersBar: React.FC<LeadFiltersProps> = ({
  filters, searchInput, onSearchChange, onFilterChange, onReset,
}) => {
  const hasActiveFilters = filters.status || filters.source || filters.search || filters.sort !== 'latest';

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:flex-wrap">
      <div className="flex-1 min-w-48">
        <Input
          placeholder="Search by name or email..."
          value={searchInput}
          onChange={(e) => onSearchChange(e.target.value)}
          leftIcon={<Search className="w-4 h-4" />}
        />
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        <SlidersHorizontal className="w-4 h-4 text-gray-400 hidden sm:block" />
        <div className="w-36">
          <Select
            value={filters.status || ''}
            onChange={(e) => onFilterChange({ status: e.target.value as LeadStatus | '' })}
            options={STATUS_OPTIONS}
            placeholder="All Statuses"
          />
        </div>
        <div className="w-36">
          <Select
            value={filters.source || ''}
            onChange={(e) => onFilterChange({ source: e.target.value as LeadSource | '' })}
            options={SOURCE_OPTIONS}
            placeholder="All Sources"
          />
        </div>
        <div className="w-36">
          <Select
            value={filters.sort || 'latest'}
            onChange={(e) => onFilterChange({ sort: e.target.value as SortOrder })}
            options={SORT_OPTIONS}
          />
        </div>
        {hasActiveFilters && (
          <Button variant="ghost" size="sm" onClick={onReset} leftIcon={<X className="w-3.5 h-3.5" />}>
            Clear
          </Button>
        )}
      </div>
    </div>
  );
};

export default LeadFiltersBar;
