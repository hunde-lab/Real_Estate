const FloorModel = require('../models/FloorModel');
const UnitModel = require('../models/UnitModel');
const ApiResponse = require('../utils/apiResponse');
const LogService = require('../services/logService');

class FloorController {
  static async getById(req, res, next) {
    try {
      const floor = await FloorModel.getById(req.params.id);
      if (!floor) {
        return ApiResponse.error(res, 'Floor not found', 404);
      }
      return ApiResponse.success(res, 'Floor retrieved successfully', floor);
    } catch (err) {
      next(err);
    }
  }

  // Floor Explorer: Get all units on this floor
  static async getUnits(req, res, next) {
    try {
      const floor = await FloorModel.getById(req.params.id);
      if (!floor) {
        return ApiResponse.error(res, 'Floor not found', 404);
      }
      const units = await UnitModel.getByFloorId(req.params.id);
      return ApiResponse.success(res, 'Floor units retrieved successfully', {
        floor,
        units
      });
    } catch (err) {
      next(err);
    }
  }

  static async create(req, res, next) {
    try {
      const { building_id, floor_number, name } = req.body;
      if (!building_id || floor_number === undefined || !name) {
        return ApiResponse.error(res, 'Building ID, floor number, and floor name are required', 400);
      }

      const newId = await FloorModel.create(req.body);

      await LogService.log({
        userId: req.user.id,
        userName: req.user.full_name,
        action: 'CREATE_FLOOR',
        entityType: 'FLOOR',
        entityId: newId,
        details: req.body,
        ipAddress: req.ip
      });

      const floor = await FloorModel.getById(newId);
      return ApiResponse.success(res, 'Floor created successfully', floor, 201);
    } catch (err) {
      next(err);
    }
  }

  static async update(req, res, next) {
    try {
      const id = req.params.id;
      const existing = await FloorModel.getById(id);
      if (!existing) {
        return ApiResponse.error(res, 'Floor not found', 404);
      }

      await FloorModel.update(id, req.body);

      await LogService.log({
        userId: req.user.id,
        userName: req.user.full_name,
        action: 'UPDATE_FLOOR',
        entityType: 'FLOOR',
        entityId: id,
        details: req.body,
        ipAddress: req.ip
      });

      const updated = await FloorModel.getById(id);
      return ApiResponse.success(res, 'Floor updated successfully', updated);
    } catch (err) {
      next(err);
    }
  }

  static async delete(req, res, next) {
    try {
      const id = req.params.id;
      const existing = await FloorModel.getById(id);
      if (!existing) {
        return ApiResponse.error(res, 'Floor not found', 404);
      }

      await FloorModel.delete(id);

      await LogService.log({
        userId: req.user.id,
        userName: req.user.full_name,
        action: 'DELETE_FLOOR',
        entityType: 'FLOOR',
        entityId: id,
        details: { name: existing.name },
        ipAddress: req.ip
      });

      return ApiResponse.success(res, 'Floor deleted successfully');
    } catch (err) {
      next(err);
    }
  }
}

module.exports = FloorController;
