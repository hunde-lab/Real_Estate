const BuildingModel = require('../models/BuildingModel');
const FloorModel = require('../models/FloorModel');
const ApiResponse = require('../utils/apiResponse');
const LogService = require('../services/logService');

class BuildingController {
  static async getByProject(req, res, next) {
    try {
      const buildings = await BuildingModel.getByProjectId(req.params.projectId);
      return ApiResponse.success(res, 'Buildings retrieved successfully', buildings);
    } catch (err) {
      next(err);
    }
  }

  static async getById(req, res, next) {
    try {
      const building = await BuildingModel.getById(req.params.id);
      if (!building) {
        return ApiResponse.error(res, 'Building not found', 404);
      }
      return ApiResponse.success(res, 'Building retrieved successfully', building);
    } catch (err) {
      next(err);
    }
  }

  // Signature Interactive Building Explorer API
  static async getElevation(req, res, next) {
    try {
      const data = await BuildingModel.getBuildingElevation(req.params.id);
      if (!data) {
        return ApiResponse.error(res, 'Building not found', 404);
      }
      return ApiResponse.success(res, 'Building elevation retrieved successfully', data);
    } catch (err) {
      next(err);
    }
  }

  static async getFloors(req, res, next) {
    try {
      const floors = await FloorModel.getByBuildingId(req.params.id);
      return ApiResponse.success(res, 'Building floors retrieved successfully', floors);
    } catch (err) {
      next(err);
    }
  }

  static async create(req, res, next) {
    try {
      const { project_id, name } = req.body;
      if (!project_id || !name) {
        return ApiResponse.error(res, 'Project ID and Building name are required', 400);
      }

      const main_image = req.file ? `/uploads/projects/${req.file.filename}` : req.body.main_image;

      const newId = await BuildingModel.create({
        ...req.body,
        main_image
      });

      await LogService.log({
        userId: req.user.id,
        userName: req.user.full_name,
        action: 'CREATE_BUILDING',
        entityType: 'BUILDING',
        entityId: newId,
        details: { name, project_id },
        ipAddress: req.ip
      });

      const building = await BuildingModel.getById(newId);
      return ApiResponse.success(res, 'Building created successfully', building, 201);
    } catch (err) {
      next(err);
    }
  }

  static async update(req, res, next) {
    try {
      const id = req.params.id;
      const existing = await BuildingModel.getById(id);
      if (!existing) {
        return ApiResponse.error(res, 'Building not found', 404);
      }

      let main_image = req.body.main_image;
      if (req.file) {
        main_image = `/uploads/projects/${req.file.filename}`;
      }

      await BuildingModel.update(id, {
        ...req.body,
        main_image
      });

      await LogService.log({
        userId: req.user.id,
        userName: req.user.full_name,
        action: 'UPDATE_BUILDING',
        entityType: 'BUILDING',
        entityId: id,
        details: req.body,
        ipAddress: req.ip
      });

      const updated = await BuildingModel.getById(id);
      return ApiResponse.success(res, 'Building updated successfully', updated);
    } catch (err) {
      next(err);
    }
  }

  static async delete(req, res, next) {
    try {
      const id = req.params.id;
      const existing = await BuildingModel.getById(id);
      if (!existing) {
        return ApiResponse.error(res, 'Building not found', 404);
      }

      await BuildingModel.delete(id);

      await LogService.log({
        userId: req.user.id,
        userName: req.user.full_name,
        action: 'DELETE_BUILDING',
        entityType: 'BUILDING',
        entityId: id,
        details: { name: existing.name },
        ipAddress: req.ip
      });

      return ApiResponse.success(res, 'Building deleted successfully');
    } catch (err) {
      next(err);
    }
  }
}

module.exports = BuildingController;
