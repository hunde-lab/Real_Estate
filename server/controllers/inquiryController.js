const InquiryModel = require('../models/InquiryModel');
const UnitModel = require('../models/UnitModel');
const PropertyModel = require('../models/PropertyModel');
const ApiResponse = require('../utils/apiResponse');
const LogService = require('../services/logService');
const { INQUIRY_STATUS } = require('../config/constants');
const pool = require('../config/db');

class InquiryController {
  static async create(req, res, next) {
    try {
      const {
        unitId,
        privatePropertyId,
        customerName,
        customerEmail,
        customerPhone,
        message
      } = req.body;

      if (!unitId && !privatePropertyId) {
        return ApiResponse.error(res, 'Either unitId or privatePropertyId is required', 400);
      }
      if (!customerName || !customerEmail || !customerPhone || !message) {
        return ApiResponse.error(res, 'Name, email, phone, and message are required', 400);
      }

      let priceSnapshot = 0;
      let currencySnapshot = 'ETB';
      let propertySummarySnapshot = '';

      if (unitId) {
        const unit = await UnitModel.getById(unitId);
        if (!unit) {
          return ApiResponse.error(res, 'Selected unit does not exist', 404);
        }
        priceSnapshot = unit.price;
        currencySnapshot = unit.currency || 'ETB';
        propertySummarySnapshot = `${unit.project_name} - ${unit.building_name} - ${unit.floor_name} - Unit ${unit.unit_number} (${unit.bedrooms} Bedroom)`;
      } else {
        const property = await PropertyModel.getByIdOrSlug(privatePropertyId);
        if (!property) {
          return ApiResponse.error(res, 'Selected property does not exist', 404);
        }
        priceSnapshot = property.price;
        currencySnapshot = property.currency || 'ETB';
        propertySummarySnapshot = `${property.title} (${property.property_type}, ${property.bedrooms} Bed, ${property.location})`;
      }

      // Auto-assign to an active sales agent with lowest active workload
      let assignedAgentId = null;
      try {
        const [activeAgents] = await pool.query(
          `SELECT u.id, COUNT(i.id) AS active_inquiries
           FROM users u
           LEFT JOIN inquiries i ON u.id = i.assigned_agent_id AND i.status IN ('NEW', 'CONTACTED', 'FOLLOW_UP')
           WHERE u.role = 'AGENT' AND u.status = 'ACTIVE'
           GROUP BY u.id
           ORDER BY active_inquiries ASC, u.id ASC
           LIMIT 1`
        );
        if (activeAgents.length > 0) {
          assignedAgentId = activeAgents[0].id;
        }
      } catch (agentErr) {
        console.warn('Auto-assignment lookup note:', agentErr.message);
      }

      const inquiryId = await InquiryModel.create({
        customerId: req.user.id,
        unitId: unitId ? parseInt(unitId, 10) : null,
        privatePropertyId: privatePropertyId ? parseInt(privatePropertyId, 10) : null,
        customerName,
        customerEmail,
        customerPhone,
        message,
        priceSnapshot,
        currencySnapshot,
        propertySummarySnapshot,
        assignedAgentId
      });

      await LogService.log({
        userId: req.user.id,
        userName: req.user.full_name,
        action: 'SUBMIT_INQUIRY',
        entityType: 'INQUIRY',
        entityId: inquiryId,
        details: { property: propertySummarySnapshot, price: priceSnapshot },
        ipAddress: req.ip
      });

      const inquiry = await InquiryModel.getById(inquiryId);
      return ApiResponse.success(res, 'Inquiry submitted successfully. A sales agent will contact you soon.', inquiry, 201);
    } catch (err) {
      next(err);
    }
  }

  static async getMyInquiries(req, res, next) {
    try {
      const { status, page = 1, limit = 15 } = req.query;
      const result = await InquiryModel.getAll({
        customerId: req.user.id,
        status,
        page: parseInt(page, 10),
        limit: parseInt(limit, 10)
      });

      return ApiResponse.success(res, 'Inquiries retrieved successfully', result.inquiries, 200, {
        total: result.total,
        page: result.page,
        limit: result.limit,
        totalPages: result.totalPages
      });
    } catch (err) {
      next(err);
    }
  }

  static async getAssignedInquiries(req, res, next) {
    try {
      const { status, search, page = 1, limit = 15 } = req.query;
      const result = await InquiryModel.getAll({
        agentId: req.user.id,
        status,
        search,
        page: parseInt(page, 10),
        limit: parseInt(limit, 10)
      });

      return ApiResponse.success(res, 'Assigned inquiries retrieved successfully', result.inquiries, 200, {
        total: result.total,
        page: result.page,
        limit: result.limit,
        totalPages: result.totalPages
      });
    } catch (err) {
      next(err);
    }
  }

  static async getAll(req, res, next) {
    try {
      const { status, agentId, scope, search, page = 1, limit = 15 } = req.query;

      let filterAgentId = agentId ? parseInt(agentId, 10) : undefined;
      let filterUnassigned = false;

      if (scope === 'unassigned') {
        filterUnassigned = true;
        filterAgentId = undefined;
      } else if (scope === 'assigned') {
        filterAgentId = req.user.role === 'AGENT' ? req.user.id : filterAgentId;
      }

      const result = await InquiryModel.getAll({
        status,
        agentId: filterAgentId,
        unassigned: filterUnassigned,
        search,
        page: parseInt(page, 10),
        limit: parseInt(limit, 10)
      });

      return ApiResponse.success(res, 'All inquiries retrieved successfully', result.inquiries, 200, {
        total: result.total,
        page: result.page,
        limit: result.limit,
        totalPages: result.totalPages
      });
    } catch (err) {
      next(err);
    }
  }

  static async getById(req, res, next) {
    try {
      const inquiry = await InquiryModel.getById(req.params.id);
      if (!inquiry) {
        return ApiResponse.error(res, 'Inquiry not found', 404);
      }

      // Customer authorization check
      if (req.user.role === 'CUSTOMER' && inquiry.customer_id !== req.user.id) {
        return ApiResponse.error(res, 'Forbidden', 403);
      }

      return ApiResponse.success(res, 'Inquiry details retrieved successfully', inquiry);
    } catch (err) {
      next(err);
    }
  }

  static async updateStatus(req, res, next) {
    try {
      const { status } = req.body;
      const id = req.params.id;

      if (!Object.values(INQUIRY_STATUS).includes(status)) {
        return ApiResponse.error(res, `Invalid status. Must be one of: ${Object.values(INQUIRY_STATUS).join(', ')}`, 400);
      }

      const inquiry = await InquiryModel.getById(id);
      if (!inquiry) {
        return ApiResponse.error(res, 'Inquiry not found', 404);
      }

      // Agent can update if assigned to them, or if unassigned, auto-claim
      if (req.user.role === 'AGENT' && inquiry.assigned_agent_id !== req.user.id) {
        if (!inquiry.assigned_agent_id) {
          await InquiryModel.assignAgent(id, req.user.id);
        } else {
          return ApiResponse.error(res, 'Forbidden: You are not assigned to this inquiry', 403);
        }
      }

      await InquiryModel.updateStatus(id, status);

      await LogService.log({
        userId: req.user.id,
        userName: req.user.full_name,
        action: 'UPDATE_INQUIRY_STATUS',
        entityType: 'INQUIRY',
        entityId: id,
        details: { old_status: inquiry.status, new_status: status },
        ipAddress: req.ip
      });

      const updated = await InquiryModel.getById(id);
      return ApiResponse.success(res, 'Inquiry status updated successfully', updated);
    } catch (err) {
      next(err);
    }
  }

  static async claimInquiry(req, res, next) {
    try {
      const id = req.params.id;
      const inquiry = await InquiryModel.getById(id);
      if (!inquiry) {
        return ApiResponse.error(res, 'Inquiry not found', 404);
      }

      await InquiryModel.assignAgent(id, req.user.id);

      await InquiryModel.addNote(
        id,
        req.user.id,
        `Lead claimed by Sales Agent ${req.user.full_name} (${req.user.email}).`
      );

      await LogService.log({
        userId: req.user.id,
        userName: req.user.full_name,
        action: 'CLAIM_INQUIRY',
        entityType: 'INQUIRY',
        entityId: id,
        details: { claimed_by: req.user.id, previous_agent: inquiry.assigned_agent_id },
        ipAddress: req.ip
      });

      const updated = await InquiryModel.getById(id);
      return ApiResponse.success(res, 'Inquiry claimed successfully and added to your assigned leads.', updated);
    } catch (err) {
      next(err);
    }
  }

  static async assignAgent(req, res, next) {
    try {
      const { agentId } = req.body;
      const id = req.params.id;

      const inquiry = await InquiryModel.getById(id);
      if (!inquiry) {
        return ApiResponse.error(res, 'Inquiry not found', 404);
      }

      await InquiryModel.assignAgent(id, agentId ? parseInt(agentId, 10) : null);

      await LogService.log({
        userId: req.user.id,
        userName: req.user.full_name,
        action: 'ASSIGN_AGENT',
        entityType: 'INQUIRY',
        entityId: id,
        details: { assigned_agent_id: agentId },
        ipAddress: req.ip
      });

      const updated = await InquiryModel.getById(id);
      return ApiResponse.success(res, 'Agent assigned successfully', updated);
    } catch (err) {
      next(err);
    }
  }

  static async addNote(req, res, next) {
    try {
      const { note } = req.body;
      const id = req.params.id;

      if (!note || !note.trim()) {
        return ApiResponse.error(res, 'Note content is required', 400);
      }

      const inquiry = await InquiryModel.getById(id);
      if (!inquiry) {
        return ApiResponse.error(res, 'Inquiry not found', 404);
      }

      if (req.user.role === 'AGENT' && inquiry.assigned_agent_id !== req.user.id) {
        if (!inquiry.assigned_agent_id) {
          await InquiryModel.assignAgent(id, req.user.id);
        } else {
          return ApiResponse.error(res, 'Forbidden: You are not assigned to this inquiry', 403);
        }
      }

      const noteId = await InquiryModel.addNote(id, req.user.id, note);

      await LogService.log({
        userId: req.user.id,
        userName: req.user.full_name,
        action: 'ADD_INQUIRY_NOTE',
        entityType: 'INQUIRY',
        entityId: id,
        details: { note_id: noteId },
        ipAddress: req.ip
      });

      const updated = await InquiryModel.getById(id);
      return ApiResponse.success(res, 'Note added successfully', updated);
    } catch (err) {
      next(err);
    }
  }

  static async getStats(req, res, next) {
    try {
      let agentId = null;
      if (req.user.role === 'AGENT') {
        agentId = req.user.id;
      }
      const stats = await InquiryModel.getStats(agentId);
      return ApiResponse.success(res, 'Inquiry statistics retrieved successfully', stats);
    } catch (err) {
      next(err);
    }
  }
}

module.exports = InquiryController;
