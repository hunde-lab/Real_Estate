const ProjectModel = require('../models/ProjectModel');
const ApiResponse = require('../utils/apiResponse');
const LogService = require('../services/logService');

class ProjectController {
  static async getAll(req, res, next) {
    try {
      const { status, search, page = 1, limit = 10 } = req.query;
      const result = await ProjectModel.getAll({
        status,
        search,
        page: parseInt(page, 10),
        limit: parseInt(limit, 10)
      });
      return ApiResponse.success(res, 'Projects retrieved successfully', result.projects, 200, {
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
      const project = await ProjectModel.getByIdOrSlug(req.params.id);
      if (!project) {
        return ApiResponse.error(res, 'Project not found', 404);
      }
      return ApiResponse.success(res, 'Project retrieved successfully', project);
    } catch (err) {
      next(err);
    }
  }

  static async create(req, res, next) {
    try {
      const { name, location, starting_price } = req.body;
      if (!name || !location) {
        return ApiResponse.error(res, 'Project name and location are required', 400);
      }

      const main_image = req.file ? `/uploads/projects/${req.file.filename}` : req.body.main_image;

      const newId = await ProjectModel.create({
        ...req.body,
        main_image,
        starting_price: starting_price ? parseFloat(starting_price) : 0.00
      });

      await LogService.log({
        userId: req.user.id,
        userName: req.user.full_name,
        action: 'CREATE_PROJECT',
        entityType: 'PROJECT',
        entityId: newId,
        details: { name, location },
        ipAddress: req.ip
      });

      const project = await ProjectModel.getByIdOrSlug(newId);
      return ApiResponse.success(res, 'Project created successfully', project, 201);
    } catch (err) {
      next(err);
    }
  }

  static async update(req, res, next) {
    try {
      const id = req.params.id;
      const existing = await ProjectModel.getByIdOrSlug(id);
      if (!existing) {
        return ApiResponse.error(res, 'Project not found', 404);
      }

      let main_image = req.body.main_image;
      if (req.file) {
        main_image = `/uploads/projects/${req.file.filename}`;
      }

      await ProjectModel.update(id, {
        ...req.body,
        main_image
      });

      await LogService.log({
        userId: req.user.id,
        userName: req.user.full_name,
        action: 'UPDATE_PROJECT',
        entityType: 'PROJECT',
        entityId: id,
        details: req.body,
        ipAddress: req.ip
      });

      const updated = await ProjectModel.getByIdOrSlug(id);
      return ApiResponse.success(res, 'Project updated successfully', updated);
    } catch (err) {
      next(err);
    }
  }

  static async delete(req, res, next) {
    try {
      const id = req.params.id;
      const existing = await ProjectModel.getByIdOrSlug(id);
      if (!existing) {
        return ApiResponse.error(res, 'Project not found', 404);
      }

      await ProjectModel.delete(id);

      await LogService.log({
        userId: req.user.id,
        userName: req.user.full_name,
        action: 'DELETE_PROJECT',
        entityType: 'PROJECT',
        entityId: id,
        details: { name: existing.name },
        ipAddress: req.ip
      });

      return ApiResponse.success(res, 'Project deleted successfully');
    } catch (err) {
      next(err);
    }
  }

  static async uploadImage(req, res, next) {
    try {
      if (!req.file) {
        return ApiResponse.error(res, 'No image file uploaded', 400);
      }
      const imageUrl = `/uploads/projects/${req.file.filename}`;
      const imageId = await ProjectModel.addImage(
        req.params.id,
        imageUrl,
        req.body.caption || null,
        req.body.sort_order ? parseInt(req.body.sort_order, 10) : 0
      );

      return ApiResponse.success(res, 'Image uploaded successfully', { id: imageId, image_url: imageUrl }, 201);
    } catch (err) {
      next(err);
    }
  }
}

module.exports = ProjectController;
