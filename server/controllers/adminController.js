const pool = require('../config/db');
const UserModel = require('../models/UserModel');
const bcrypt = require('bcryptjs');
const ApiResponse = require('../utils/apiResponse');
const LogService = require('../services/logService');

class AdminController {
  static async getDashboardStats(req, res, next) {
    try {
      // 1. Inventory Summary
      const [unitStats] = await pool.query(
        `SELECT 
          COUNT(*) AS total_units,
          SUM(CASE WHEN status = 'AVAILABLE' THEN 1 ELSE 0 END) AS available_units,
          SUM(CASE WHEN status = 'RESERVED' THEN 1 ELSE 0 END) AS reserved_units,
          SUM(CASE WHEN status = 'SOLD' THEN 1 ELSE 0 END) AS sold_units,
          SUM(price) AS total_inventory_value,
          SUM(CASE WHEN status = 'SOLD' THEN price ELSE 0 END) AS sold_value,
          SUM(CASE WHEN status = 'AVAILABLE' THEN price ELSE 0 END) AS available_value
         FROM units`
      );

      // 2. Project & Building counts
      const [counts] = await pool.query(
        `SELECT 
          (SELECT COUNT(*) FROM projects) AS total_projects,
          (SELECT COUNT(*) FROM buildings) AS total_buildings,
          (SELECT COUNT(*) FROM private_properties) AS total_private_properties,
          (SELECT COUNT(*) FROM private_properties WHERE status = 'AVAILABLE') AS available_private_properties
        `
      );

      // 3. User Counts
      const [userStats] = await pool.query(
        `SELECT 
          COUNT(*) AS total_users,
          SUM(CASE WHEN role = 'CUSTOMER' THEN 1 ELSE 0 END) AS total_customers,
          SUM(CASE WHEN role = 'AGENT' THEN 1 ELSE 0 END) AS total_agents,
          SUM(CASE WHEN role = 'PROPERTY_MANAGER' THEN 1 ELSE 0 END) AS total_managers,
          SUM(CASE WHEN role = 'ADMIN' THEN 1 ELSE 0 END) AS total_admins
         FROM users`
      );

      // 4. Inquiry Stats
      const [inquiryStats] = await pool.query(
        `SELECT 
          COUNT(*) AS total_inquiries,
          SUM(CASE WHEN status = 'NEW' THEN 1 ELSE 0 END) AS new_inquiries,
          SUM(CASE WHEN status = 'CONTACTED' THEN 1 ELSE 0 END) AS contacted_inquiries,
          SUM(CASE WHEN status = 'FOLLOW_UP' THEN 1 ELSE 0 END) AS follow_up_inquiries,
          SUM(CASE WHEN status = 'INTERESTED' THEN 1 ELSE 0 END) AS interested_inquiries,
          SUM(CASE WHEN status = 'CLOSED' THEN 1 ELSE 0 END) AS closed_inquiries
         FROM inquiries`
      );

      // 5. Units by Project Breakdown
      const [projectBreakdown] = await pool.query(
        `SELECT 
          p.id, p.name, p.status,
          COUNT(u.id) AS total_units,
          SUM(CASE WHEN u.status = 'AVAILABLE' THEN 1 ELSE 0 END) AS available_units,
          SUM(CASE WHEN u.status = 'RESERVED' THEN 1 ELSE 0 END) AS reserved_units,
          SUM(CASE WHEN u.status = 'SOLD' THEN 1 ELSE 0 END) AS sold_units
         FROM projects p
         LEFT JOIN units u ON p.id = u.project_id
         GROUP BY p.id
         ORDER BY p.name ASC`
      );

      // 6. Recent Inquiries
      const [recentInquiries] = await pool.query(
        `SELECT i.*, a.full_name AS assigned_agent_name
         FROM inquiries i
         LEFT JOIN users a ON i.assigned_agent_id = a.id
         ORDER BY i.created_at DESC
         LIMIT 6`
      );

      // 7. Recent Activity Logs
      const [recentLogs] = await pool.query(
        `SELECT * FROM activity_logs ORDER BY created_at DESC LIMIT 8`
      );

      return ApiResponse.success(res, 'Dashboard metrics retrieved successfully', {
        units: unitStats[0],
        counts: counts[0],
        users: userStats[0],
        inquiries: inquiryStats[0],
        projects: projectBreakdown,
        recentInquiries,
        recentLogs
      });
    } catch (err) {
      next(err);
    }
  }

  static async getUsers(req, res, next) {
    try {
      const { role, search, page = 1, limit = 20 } = req.query;
      const result = await UserModel.listAll({
        role,
        search,
        page: parseInt(page, 10),
        limit: parseInt(limit, 10)
      });
      return ApiResponse.success(res, 'Users retrieved successfully', result.users, 200, {
        total: result.total,
        page: result.page,
        limit: result.limit,
        totalPages: result.totalPages
      });
    } catch (err) {
      next(err);
    }
  }

  static async createUser(req, res, next) {
    try {
      const { fullName, email, phone, password, role } = req.body;
      if (!fullName || !email || !password || !role) {
        return ApiResponse.error(res, 'Full name, email, password, and role are required', 400);
      }

      const existing = await UserModel.findByEmail(email);
      if (existing) {
        return ApiResponse.error(res, 'A user with this email already exists', 409);
      }

      const passwordHash = await bcrypt.hash(password, 10);
      const newUserId = await UserModel.create({
        fullName,
        email,
        phone,
        passwordHash,
        role,
        status: 'ACTIVE'
      });

      await LogService.log({
        userId: req.user.id,
        userName: req.user.full_name,
        action: 'CREATE_STAFF_ACCOUNT',
        entityType: 'USER',
        entityId: newUserId,
        details: { email, role, fullName },
        ipAddress: req.ip
      });

      const user = await UserModel.findById(newUserId);
      return ApiResponse.success(res, 'Account created successfully', user, 201);
    } catch (err) {
      next(err);
    }
  }

  static async updateUserRole(req, res, next) {
    try {
      const { role } = req.body;
      const id = req.params.id;

      if (!['CUSTOMER', 'AGENT', 'PROPERTY_MANAGER', 'ADMIN'].includes(role)) {
        return ApiResponse.error(res, 'Invalid role specified', 400);
      }

      await UserModel.updateRole(id, role);

      await LogService.log({
        userId: req.user.id,
        userName: req.user.full_name,
        action: 'UPDATE_USER_ROLE',
        entityType: 'USER',
        entityId: id,
        details: { new_role: role },
        ipAddress: req.ip
      });

      const updated = await UserModel.findById(id);
      return ApiResponse.success(res, 'User role updated successfully', updated);
    } catch (err) {
      next(err);
    }
  }

  static async updateUserStatus(req, res, next) {
    try {
      const { status } = req.body;
      const id = req.params.id;

      if (!['ACTIVE', 'INACTIVE'].includes(status)) {
        return ApiResponse.error(res, 'Status must be ACTIVE or INACTIVE', 400);
      }

      await UserModel.updateStatus(id, status);

      await LogService.log({
        userId: req.user.id,
        userName: req.user.full_name,
        action: 'UPDATE_USER_STATUS',
        entityType: 'USER',
        entityId: id,
        details: { new_status: status },
        ipAddress: req.ip
      });

      const updated = await UserModel.findById(id);
      return ApiResponse.success(res, 'User status updated successfully', updated);
    } catch (err) {
      next(err);
    }
  }

  static async getAgents(req, res, next) {
    try {
      const agents = await UserModel.getAgents();
      return ApiResponse.success(res, 'Sales agents retrieved successfully', agents);
    } catch (err) {
      next(err);
    }
  }

  static async getActivityLogs(req, res, next) {
    try {
      const { action, entityType, page = 1, limit = 25 } = req.query;
      const offset = (page - 1) * limit;

      const whereClauses = [];
      const values = [];

      if (action) {
        whereClauses.push('action = ?');
        values.push(action);
      }
      if (entityType) {
        whereClauses.push('entity_type = ?');
        values.push(entityType);
      }

      const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

      const [countRows] = await pool.query(`SELECT COUNT(*) AS total FROM activity_logs ${whereSql}`, values);
      const total = countRows[0].total;

      const [rows] = await pool.query(
        `SELECT * FROM activity_logs ${whereSql} ORDER BY created_at DESC LIMIT ? OFFSET ?`,
        [...values, parseInt(limit, 10), parseInt(offset, 10)]
      );

      return ApiResponse.success(res, 'Activity logs retrieved successfully', rows, 200, {
        total,
        page: parseInt(page, 10),
        limit: parseInt(limit, 10),
        totalPages: Math.ceil(total / limit)
      });
    } catch (err) {
      next(err);
    }
  }

  static async getReports(req, res, next) {
    try {
      // 1. Project Detailed Report
      const [projectReport] = await pool.query(
        `SELECT 
          p.id, p.name AS project_name, p.status AS project_status,
          COUNT(DISTINCT b.id) AS building_count,
          COUNT(DISTINCT f.id) AS floor_count,
          COUNT(DISTINCT u.id) AS unit_count,
          SUM(CASE WHEN u.status = 'AVAILABLE' THEN 1 ELSE 0 END) AS available_count,
          SUM(CASE WHEN u.status = 'RESERVED' THEN 1 ELSE 0 END) AS reserved_count,
          SUM(CASE WHEN u.status = 'SOLD' THEN 1 ELSE 0 END) AS sold_count,
          SUM(u.price) AS total_value,
          SUM(CASE WHEN u.status = 'SOLD' THEN u.price ELSE 0 END) AS sold_value,
          SUM(CASE WHEN u.status = 'AVAILABLE' THEN u.price ELSE 0 END) AS available_value
         FROM projects p
         LEFT JOIN buildings b ON p.id = b.project_id
         LEFT JOIN floors f ON b.id = f.building_id
         LEFT JOIN units u ON f.id = u.floor_id
         GROUP BY p.id
         ORDER BY p.name ASC`
      );

      // 2. Bedroom Distribution Report
      const [bedroomDistribution] = await pool.query(
        `SELECT 
          bedrooms,
          COUNT(*) AS total_units,
          SUM(CASE WHEN status = 'AVAILABLE' THEN 1 ELSE 0 END) AS available_units,
          SUM(CASE WHEN status = 'SOLD' THEN 1 ELSE 0 END) AS sold_units,
          AVG(price) AS average_price,
          AVG(area_sqm) AS average_area
         FROM units
         GROUP BY bedrooms
         ORDER BY bedrooms ASC`
      );

      // 3. Agent Performance Report
      const [agentPerformance] = await pool.query(
        `SELECT 
          u.id, u.full_name, u.email,
          COUNT(i.id) AS total_inquiries,
          SUM(CASE WHEN i.status = 'NEW' THEN 1 ELSE 0 END) AS new_inquiries,
          SUM(CASE WHEN i.status = 'CONTACTED' THEN 1 ELSE 0 END) AS contacted_inquiries,
          SUM(CASE WHEN i.status = 'FOLLOW_UP' THEN 1 ELSE 0 END) AS follow_up_inquiries,
          SUM(CASE WHEN i.status = 'INTERESTED' THEN 1 ELSE 0 END) AS interested_inquiries,
          SUM(CASE WHEN i.status = 'CLOSED' THEN 1 ELSE 0 END) AS closed_inquiries
         FROM users u
         LEFT JOIN inquiries i ON u.id = i.assigned_agent_id
         WHERE u.role = 'AGENT'
         GROUP BY u.id
         ORDER BY total_inquiries DESC`
      );

      return ApiResponse.success(res, 'Reports generated successfully', {
        projects: projectReport,
        bedrooms: bedroomDistribution,
        agents: agentPerformance
      });
    } catch (err) {
      next(err);
    }
  }
}

module.exports = AdminController;
