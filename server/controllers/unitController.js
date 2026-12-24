const UnitModel = require('../models/UnitModel');
const ApiResponse = require('../utils/apiResponse');
const LogService = require('../services/logService');

class UnitController {
  static async search(req, res, next) {
    try {
      const {
        projectId,
        buildingId,
        floorId,
        bedrooms,
        bathrooms,
        minPrice,
        maxPrice,
        minArea,
        maxArea,
        status,
        sortBy,
        page = 1,
        limit = 12
      } = req.query;

      const result = await UnitModel.searchUnits({
        projectId: projectId ? parseInt(projectId, 10) : undefined,
        buildingId: buildingId ? parseInt(buildingId, 10) : undefined,
        floorId: floorId ? parseInt(floorId, 10) : undefined,
        bedrooms: bedrooms ? parseInt(bedrooms, 10) : undefined,
        bathrooms: bathrooms ? parseInt(bathrooms, 10) : undefined,
        minPrice: minPrice ? parseFloat(minPrice) : undefined,
        maxPrice: maxPrice ? parseFloat(maxPrice) : undefined,
        minArea: minArea ? parseFloat(minArea) : undefined,
        maxArea: maxArea ? parseFloat(maxArea) : undefined,
        status,
        sortBy,
        page: parseInt(page, 10),
        limit: parseInt(limit, 10)
      });

      return ApiResponse.success(res, 'Units retrieved successfully', result.units, 200, {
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
      const unit = await UnitModel.getById(req.params.id);
      if (!unit) {
        return ApiResponse.error(res, 'Unit not found', 404);
      }
      return ApiResponse.success(res, 'Unit details retrieved successfully', unit);
    } catch (err) {
      next(err);
    }
  }

  static async create(req, res, next) {
    try {
      const { project_id, building_id, floor_id, unit_number, price, area_sqm } = req.body;
      if (!project_id || !building_id || !floor_id || !unit_number || !price || !area_sqm) {
        return ApiResponse.error(res, 'Project, building, floor, unit number, price, and area are required', 400);
      }

      let floor_plan_url = req.body.floor_plan_url;
      if (req.file) {
        floor_plan_url = `/uploads/floorplans/${req.file.filename}`;
      }

      const newId = await UnitModel.create({
        ...req.body,
        price: parseFloat(price),
        area_sqm: parseFloat(area_sqm),
        floor_plan_url
      });

      await LogService.log({
        userId: req.user.id,
        userName: req.user.full_name,
        action: 'CREATE_UNIT',
        entityType: 'UNIT',
        entityId: newId,
        details: { unit_number, price, building_id },
        ipAddress: req.ip
      });

      const unit = await UnitModel.getById(newId);
      return ApiResponse.success(res, 'Unit created successfully', unit, 201);
    } catch (err) {
      if (err.code === 'ER_DUP_ENTRY') {
        return ApiResponse.error(res, `A unit with number '${req.body.unit_number}' already exists in this building`, 409);
      }
      next(err);
    }
  }

  static async update(req, res, next) {
    try {
      const id = req.params.id;
      const existing = await UnitModel.getById(id);
      if (!existing) {
        return ApiResponse.error(res, 'Unit not found', 404);
      }

      let floor_plan_url = req.body.floor_plan_url;
      if (req.file) {
        floor_plan_url = `/uploads/floorplans/${req.file.filename}`;
      }

      const updateData = { ...req.body };
      if (req.body.price !== undefined) updateData.price = parseFloat(req.body.price);
      if (req.body.area_sqm !== undefined) updateData.area_sqm = parseFloat(req.body.area_sqm);
      if (floor_plan_url) updateData.floor_plan_url = floor_plan_url;

      await UnitModel.update(id, updateData);

      // Track price changes and status changes specifically
      if (req.body.price && parseFloat(req.body.price) !== parseFloat(existing.price)) {
        await LogService.log({
          userId: req.user.id,
          userName: req.user.full_name,
          action: 'UPDATE_UNIT_PRICE',
          entityType: 'UNIT',
          entityId: id,
          details: { unit_number: existing.unit_number, old_price: existing.price, new_price: updateData.price },
          ipAddress: req.ip
        });
      }

      if (req.body.status && req.body.status !== existing.status) {
        await LogService.log({
          userId: req.user.id,
          userName: req.user.full_name,
          action: 'UPDATE_UNIT_STATUS',
          entityType: 'UNIT',
          entityId: id,
          details: { unit_number: existing.unit_number, old_status: existing.status, new_status: req.body.status },
          ipAddress: req.ip
        });
      }

      const updated = await UnitModel.getById(id);
      return ApiResponse.success(res, 'Unit updated successfully', updated);
    } catch (err) {
      next(err);
    }
  }

  static async delete(req, res, next) {
    try {
      const id = req.params.id;
      const existing = await UnitModel.getById(id);
      if (!existing) {
        return ApiResponse.error(res, 'Unit not found', 404);
      }

      await UnitModel.delete(id);

      await LogService.log({
        userId: req.user.id,
        userName: req.user.full_name,
        action: 'DELETE_UNIT',
        entityType: 'UNIT',
        entityId: id,
        details: { unit_number: existing.unit_number, building_id: existing.building_id },
        ipAddress: req.ip
      });

      return ApiResponse.success(res, 'Unit deleted successfully');
    } catch (err) {
      next(err);
    }
  }

  static async uploadImage(req, res, next) {
    try {
      if (!req.file) {
        return ApiResponse.error(res, 'No image file uploaded', 400);
      }
      const imageUrl = `/uploads/units/${req.file.filename}`;
      const isPrimary = req.body.is_primary === 'true' || req.body.is_primary === true;
      const sortOrder = req.body.sort_order ? parseInt(req.body.sort_order, 10) : 0;
      const caption = req.body.caption || null;

      const imageId = await UnitModel.addImage(req.params.id, imageUrl, isPrimary, caption, sortOrder);

      return ApiResponse.success(res, 'Unit image uploaded successfully', { id: imageId, image_url: imageUrl, is_primary: isPrimary }, 201);
    } catch (err) {
      next(err);
    }
  }

  static async setPrimaryImage(req, res, next) {
    try {
      await UnitModel.setPrimaryImage(req.params.id, req.params.imageId);
      return ApiResponse.success(res, 'Primary image updated successfully');
    } catch (err) {
      next(err);
    }
  }

  static async deleteImage(req, res, next) {
    try {
      await UnitModel.deleteImage(req.params.imageId);
      return ApiResponse.success(res, 'Image deleted successfully');
    } catch (err) {
      next(err);
    }
  }
}

module.exports = UnitController;
