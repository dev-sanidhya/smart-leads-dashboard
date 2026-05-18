import React, { useState, useCallback } from 'react';
import { Plus, Download, Users, TrendingUp, UserCheck, UserX } from 'lucide-react';
import type { Lead, LeadFilters, CreateLeadPayload, UpdateLeadPayload } from '../types';
import useLeads from '../hooks/useLeads';
import useDebounce from '../hooks/useDebounce';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import LeadCard from '../components/leads/LeadCard';
import LeadFiltersBar from '../components/leads/LeadFilters';
import LeadForm from '../components/leads/LeadForm';
import LeadDetail from '../components/leads/LeadDetail';
import DeleteConfirm from '../components/leads/DeleteConfirm';
import Modal from '../components/ui/Modal';
import Spinner from '../components/ui/Spinner';
import EmptyState from '../components/ui/EmptyState';
import Pagination from '../components/ui/Pagination';
import Button from '../components/ui/Button';

const DEFAULT_FILTERS: LeadFilters = { status: '', source: '', search: '', sort: 'latest', page: 1 };

const DashboardPage: React.FC = () => {
  const { isAdmin } = useAuth();

  const [filters, setFilters] = useState<LeadFilters>(DEFAULT_FILTERS);
  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebounce(searchInput, 400);

  const activeFilters: LeadFilters = { ...filters, search: debouncedSearch };
  const { leads, meta, isLoading, error, createLead, updateLead, deleteLead, exportCsv } = useLeads(activeFilters);

  const [modal, setModal] = useState<'create' | 'edit' | 'view' | 'delete' | null>(null);
  const [selected, setSelected] = useState<Lead | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const closeModal = useCallback(() => { setModal(null); setSelected(null); }, []);

  const handleFilterChange = (updates: Partial<LeadFilters>) => {
    setFilters((prev) => ({ ...prev, ...updates, page: 1 }));
  };

  const handleReset = () => {
    setFilters(DEFAULT_FILTERS);
    setSearchInput('');
  };

  const handleCreate = async (data: CreateLeadPayload) => {
    await createLead(data);
    closeModal();
  };

  const handleUpdate = async (data: UpdateLeadPayload) => {
    if (!selected) return;
    await updateLead(selected._id, data);
    closeModal();
  };

  const handleDelete = async () => {
    if (!selected) return;
    await deleteLead(selected._id);
    closeModal();
  };

  const handleExport = async () => {
    setIsExporting(true);
    try { await exportCsv(); }
    finally { setIsExporting(false); }
  };

  const totalLeads = meta?.total ?? leads.length;
  const qualifiedCount = leads.filter((l) => l.status === 'Qualified').length;
  const contactedCount = leads.filter((l) => l.status === 'Contacted').length;
  const lostCount = leads.filter((l) => l.status === 'Lost').length;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total Leads', value: totalLeads, icon: Users, color: 'indigo' },
            { label: 'Qualified', value: qualifiedCount, icon: TrendingUp, color: 'green' },
            { label: 'Contacted', value: contactedCount, icon: UserCheck, color: 'yellow' },
            { label: 'Lost', value: lostCount, icon: UserX, color: 'red' },
          ].map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-4">
              <div className={`inline-flex p-2 rounded-lg bg-${color}-50 dark:bg-${color}-900/20 mb-3`}>
                <Icon className={`w-4 h-4 text-${color}-600 dark:text-${color}-400`} />
              </div>
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{value}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{label}</p>
            </div>
          ))}
        </div>

        {/* Header row */}
        <div className="flex items-center justify-between mb-5 gap-3 flex-wrap">
          <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">Leads</h1>
          <div className="flex gap-2">
            <Button
              variant="secondary"
              leftIcon={<Download className="w-4 h-4" />}
              isLoading={isExporting}
              onClick={handleExport}
            >
              Export CSV
            </Button>
            <Button leftIcon={<Plus className="w-4 h-4" />} onClick={() => setModal('create')}>
              Add Lead
            </Button>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-4 mb-4">
          <LeadFiltersBar
            filters={filters}
            searchInput={searchInput}
            onSearchChange={(v) => { setSearchInput(v); setFilters((p) => ({ ...p, page: 1 })); }}
            onFilterChange={handleFilterChange}
            onReset={handleReset}
          />
        </div>

        {/* Content */}
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-4">
          {isLoading ? (
            <Spinner />
          ) : error ? (
            <div className="py-10 text-center text-sm text-red-500">{error}</div>
          ) : leads.length === 0 ? (
            <EmptyState
              title={debouncedSearch || filters.status || filters.source ? 'No leads match your filters' : 'No leads yet'}
              description={debouncedSearch || filters.status || filters.source ? 'Try adjusting your search or filters.' : 'Add your first lead to get started.'}
              action={
                !debouncedSearch && !filters.status && !filters.source ? (
                  <Button leftIcon={<Plus className="w-4 h-4" />} onClick={() => setModal('create')}>Add Lead</Button>
                ) : undefined
              }
            />
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-4">
                {leads.map((lead) => (
                  <LeadCard
                    key={lead._id}
                    lead={lead}
                    isAdmin={isAdmin}
                    onEdit={(l) => { setSelected(l); setModal('edit'); }}
                    onDelete={(l) => { setSelected(l); setModal('delete'); }}
                    onClick={(l) => { setSelected(l); setModal('view'); }}
                  />
                ))}
              </div>
              {meta && <Pagination meta={meta} onPageChange={(p) => setFilters((f) => ({ ...f, page: p }))} />}
            </>
          )}
        </div>
      </main>

      {/* Create modal */}
      <Modal isOpen={modal === 'create'} onClose={closeModal} title="Add New Lead">
        <LeadForm onSubmit={handleCreate} onCancel={closeModal} submitLabel="Add Lead" />
      </Modal>

      {/* Edit modal */}
      <Modal isOpen={modal === 'edit'} onClose={closeModal} title="Edit Lead">
        {selected && (
          <LeadForm
            initialData={selected}
            onSubmit={handleUpdate}
            onCancel={closeModal}
            submitLabel="Save Changes"
          />
        )}
      </Modal>

      {/* View modal */}
      <Modal isOpen={modal === 'view'} onClose={closeModal} title="Lead Details">
        {selected && <LeadDetail lead={selected} />}
      </Modal>

      {/* Delete modal */}
      <Modal isOpen={modal === 'delete'} onClose={closeModal} title="Delete Lead" size="sm">
        {selected && <DeleteConfirm lead={selected} onConfirm={handleDelete} onCancel={closeModal} />}
      </Modal>
    </div>
  );
};

export default DashboardPage;
