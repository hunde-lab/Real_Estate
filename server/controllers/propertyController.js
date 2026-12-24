const PropertyModel = require('../models/PropertyModel');
const ApiResponse = require('../utils/apiResponse');
const LogService = require('../services/logService');

class PropertyController {
  static async search(req, res, next) {
    try {
      const {
        type,
        minPrice,
        maxPrice,
        bedrooms,
        bathrooms,
        status,
        hasGarden,
        search,
        sortBy,
        page = 1,
        limit = 12
      } = req.query;

      const result = await PropertyModel.search({
        type,
        minPrice: minPrice ? parseFloat(minPrice) : undefined,
        maxPrice: maxPrice ? parseFloat(maxPrice) : undefined,
        bedrooms: bedrooms ? parseInt(bedrooms, 10) : undefined,
        bathrooms: bathrooms ? parseInt(bathrooms, 10) : undefined,
        status,
        hasGarden: hasGarden !== undefined ? (hasGarden === 'true' || hasGarden === '1') : undefined,
        search,
        sortBy,
        page: parseInt(page, 10),
        limit: parseInt(limit, 10)
      });

      return ApiResponse.success(res, 'Properties retrieved successfully', result.properties, 200, {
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
      const property = await PropertyModel.getByIdOrSlug(req.params.id);
      if (!property) {
        return ApiResponse.error(res, 'Property not found', 404);
      }
      return ApiResponse.success(res, 'Property details retrieved successfully', property);
    } catch (err) {
      next(err);
    }
  }

  static async create(req, res, next) {
    try {
      const { title, location, price, property_type } = req.body;
      if (!title || !location || !price) {
        return ApiResponse.error(res, 'Title, location, and price are required', 400);
      }

      let main_image = req.body.main_image;
      if (req.files && req.files.main_image && req.files.main_image[0]) {
        main_image = `/uploads/properties/${req.files.main_image[0].filename}`;
      }

      let floor_plan_url = req.body.floor_plan_url;
      if (req.files && req.files.floor_plan && req.files.floor_plan[0]) {
        floor_plan_url = `/uploads/floorplans/${req.files.floor_plan[0].filename}`;
      }

      const newId = await PropertyModel.create({
        ...req.body,
        price: parseFloat(price),
        building_area_sqm: req.body.building_area_sqm ? parseFloat(req.body.building_area_sqm) : 0,
        land_area_sqm: req.body.land_area_sqm ? parseFloat(req.body.land_area_sqm) : 0,
        bedrooms: req.body.bedrooms ? parseInt(req.body.bedrooms, 10) : 3,
        bathrooms: req.body.bathrooms ? parseInt(req.body.bathrooms, 10) : 2,
        floors: req.body.floors ? parseInt(req.body.floors, 10) : 1,
        parking_spaces: req.body.parking_spaces ? parseInt(req.body.parking_spaces, 10) : 1,
        has_garden: req.body.has_garden === 'true' || req.body.has_garden === true || req.body.has_garden === 1,
        main_image,
        floor_plan_url
      });

      await LogService.log({
        userId: req.user.id,
        userName: req.user.full_name,
        action: 'CREATE_PROPERTY',
        entityType: 'PRIVATE_PROPERTY',
        entityId: newId,
        details: { title, location, price, property_type },
        ipAddress: req.ip
      });

      const property = await PropertyModel.getByIdOrSlug(newId);
      return ApiResponse.success(res, 'Property created successfully', property, 201);
    } catch (err) {
      next(err);
    }
  }

  static async update(req, res, next) {
    try {
      const id = req.params.id;
      const existing = await PropertyModel.getByIdOrSlug(id);
      if (!existing) {
        return ApiResponse.error(res, 'Property not found', 404);
      }

      const updateData = { ...req.body };
      if (req.body.price !== undefined) updateData.price = parseFloat(req.body.price);
      if (req.body.building_area_sqm !== undefined) updateData.building_area_sqm = parseFloat(req.body.building_area_sqm);
      if (req.body.land_area_sqm !== undefined) updateData.land_area_sqm = parseFloat(req.body.land_area_sqm);
      if (req.body.bedrooms !== undefined) updateData.bedrooms = parseInt(req.body.bedrooms, 10);
      if (req.body.bathrooms !== undefined) updateData.bathrooms = parseInt(req.body.bathrooms, 10);
      if (req.body.has_garden !== undefined) updateData.has_garden = req.body.has_garden === 'true' || req.body.has_garden === true || req.body.has_garden === 1;

      if (req.files && req.files.main_image && req.files.main_image[0]) {
        updateData.main_image = `/uploads/properties/${req.files.main_image[0].filename}`;
      }
      if (req.files && req.files.floor_plan && req.files.floor_plan[0]) {
        updateData.floor_plan_url = `/uploads/floorplans/${req.files.floor_plan[0].filename}`;
      }

      await PropertyModel.update(id, updateData);

      await LogService.log({
        userId: req.user.id,
        userName: req.user.full_name,
        action: 'UPDATE_PROPERTY',
        entityType: 'PRIVATE_PROPERTY',
        entityId: id,
        details: updateData,
        ipAddress: req.ip
      });

      const updated = await PropertyModel.getByIdOrSlug(id);
      return ApiResponse.success(res, 'Property updated successfully', updated);
    } catch (err) {
      next(err);
    }
  }

  static async delete(req, res, next) {
    try {
      const id = req.params.id;
      const existing = await PropertyModel.getByIdOrSlug(id);
      if (!existing) {
        return ApiResponse.error(res, 'Property not found', 404);
      }

      await PropertyModel.delete(id);

      await LogService.log({
        userId: req.user.id,
        userName: req.user.full_name,
        action: 'DELETE_PROPERTY',
        entityType: 'PRIVATE_PROPERTY',
        entityId: id,
        details: { title: existing.title },
        ipAddress: req.ip
      });

      return ApiResponse.success(res, 'Property deleted successfully');
    } catch (err) {
      next(err);
    }
  }

  static async uploadImage(req, res, next) {
    try {
      if (!req.file) {
        return ApiResponse.error(res, 'No image file uploaded', 400);
      }
      const imageUrl = `/uploads/properties/${req.file.filename}`;
      const isPrimary = req.body.is_primary === 'true' || req.body.is_primary === true;
      const sortOrder = req.body.sort_order ? parseInt(req.body.sort_order, 10) : 0;

      const imageId = await PropertyModel.addImage(req.params.id, imageUrl, isPrimary, sortOrder);

      return ApiResponse.success(res, 'Property image uploaded successfully', { id: imageId, image_url: imageUrl, is_primary: isPrimary }, 201);
    } catch (err) {
      next(err);
    }
  }

  static async setPrimaryImage(req, res, next) {
    try {
      await PropertyModel.setPrimaryImage(req.params.id, req.params.imageId);
      return ApiResponse.success(res, 'Primary image updated successfully');
    } catch (err) {
      next(err);
    }
  }

  static async deleteImage(req, res, next) {
    try {
      await PropertyModel.deleteImage(req.params.imageId);
      return ApiResponse.success(res, 'Image deleted successfully');
    } catch (err) {
      next(err);
    }
  }
}

module.exports = PropertyController;
