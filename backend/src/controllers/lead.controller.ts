import { Response, NextFunction } from 'express';
import { validationResult } from 'express-validator';
import Lead from '../models/Lead';
import { AppError } from '../middleware/error.middleware';
import { AuthRequest, LeadFilters, LeadStatus, LeadSource } from '../types';

export const getLeads = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { status, source, search, sort = 'latest', page = '1', limit = '10' } = req.query as Record<string, string>;

    const filters: LeadFilters = {
      status: status as LeadStatus | undefined,
      source: source as LeadSource | undefined,
      search,
      sort: sort as 'latest' | 'oldest',
      page: parseInt(page, 10),
      limit: parseInt(limit, 10),
    };

    const query: Record<string, unknown> = {};

    if (filters.status) query.status = filters.status;
    if (filters.source) query.source = filters.source;

    if (filters.search && filters.search.trim()) {
      const regex = new RegExp(filters.search.trim(), 'i');
      query.$or = [{ name: regex }, { email: regex }];
    }

    // Sales users can only see their own leads
    if (req.user!.role === 'sales') {
      query.createdBy = req.user!.id;
    }

    const pageNum = Math.max(1, filters.page || 1);
    const limitNum = Math.min(50, Math.max(1, filters.limit || 10));
    const skip = (pageNum - 1) * limitNum;

    const sortOrder = filters.sort === 'oldest' ? 1 : -1;

    const [leads, total] = await Promise.all([
      Lead.find(query)
        .populate('createdBy', 'name email role')
        .sort({ createdAt: sortOrder })
        .skip(skip)
        .limit(limitNum),
      Lead.countDocuments(query),
    ]);

    const totalPages = Math.ceil(total / limitNum);

    res.status(200).json({
      success: true,
      data: leads,
      meta: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages,
        hasNextPage: pageNum < totalPages,
        hasPrevPage: pageNum > 1,
      },
    });
  } catch (err) {
    next(err);
  }
};

export const getLeadById = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const lead = await Lead.findById(req.params.id).populate('createdBy', 'name email role');
    if (!lead) throw new AppError('Lead not found', 404);

    if (req.user!.role === 'sales' && lead.createdBy.toString() !== req.user!.id) {
      throw new AppError('Access denied', 403);
    }

    res.status(200).json({ success: true, data: lead });
  } catch (err) {
    next(err);
  }
};

export const createLead = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) throw new AppError('Validation failed', 400, errors.array());

    const { name, email, status, source, notes } = req.body as {
      name: string;
      email: string;
      status?: LeadStatus;
      source: LeadSource;
      notes?: string;
    };

    const lead = await Lead.create({
      name,
      email,
      status: status || 'New',
      source,
      notes,
      createdBy: req.user!.id,
    });

    const populated = await lead.populate('createdBy', 'name email role');

    res.status(201).json({ success: true, message: 'Lead created successfully', data: populated });
  } catch (err) {
    next(err);
  }
};

export const updateLead = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) throw new AppError('Validation failed', 400, errors.array());

    const lead = await Lead.findById(req.params.id);
    if (!lead) throw new AppError('Lead not found', 404);

    if (req.user!.role === 'sales' && lead.createdBy.toString() !== req.user!.id) {
      throw new AppError('Access denied', 403);
    }

    const { name, email, status, source, notes } = req.body as Partial<{
      name: string;
      email: string;
      status: LeadStatus;
      source: LeadSource;
      notes: string;
    }>;

    const updated = await Lead.findByIdAndUpdate(
      req.params.id,
      { ...(name && { name }), ...(email && { email }), ...(status && { status }), ...(source && { source }), ...(notes !== undefined && { notes }) },
      { new: true, runValidators: true }
    ).populate('createdBy', 'name email role');

    res.status(200).json({ success: true, message: 'Lead updated successfully', data: updated });
  } catch (err) {
    next(err);
  }
};

export const deleteLead = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const lead = await Lead.findById(req.params.id);
    if (!lead) throw new AppError('Lead not found', 404);

    if (req.user!.role === 'sales' && lead.createdBy.toString() !== req.user!.id) {
      throw new AppError('Access denied', 403);
    }

    await Lead.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: 'Lead deleted successfully' });
  } catch (err) {
    next(err);
  }
};

export const exportLeadsCSV = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const query: Record<string, unknown> = {};

    if (req.user!.role === 'sales') {
      query.createdBy = req.user!.id;
    }

    const leads = await Lead.find(query)
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });

    const headers = ['Name', 'Email', 'Status', 'Source', 'Notes', 'Created By', 'Created At'];

    const rows = leads.map((lead) => {
      const creator = lead.createdBy as unknown as { name: string; email: string };
      return [
        `"${lead.name}"`,
        `"${lead.email}"`,
        `"${lead.status}"`,
        `"${lead.source}"`,
        `"${(lead.notes || '').replace(/"/g, '""')}"`,
        `"${creator?.name || ''}"`,
        `"${new Date(lead.createdAt).toISOString()}"`,
      ].join(',');
    });

    const csv = [headers.join(','), ...rows].join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="leads-${Date.now()}.csv"`);
    res.status(200).send(csv);
  } catch (err) {
    next(err);
  }
};
