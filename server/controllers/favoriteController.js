const FavoriteModel = require('../models/FavoriteModel');
const ApiResponse = require('../utils/apiResponse');

class FavoriteController {
  static async getFavorites(req, res, next) {
    try {
      const favorites = await FavoriteModel.getUserFavorites(req.user.id);
      return ApiResponse.success(res, 'Favorites retrieved successfully', favorites);
    } catch (err) {
      next(err);
    }
  }

  static async addFavorite(req, res, next) {
    try {
      const { unitId, privatePropertyId } = req.body;
      if (!unitId && !privatePropertyId) {
        return ApiResponse.error(res, 'unitId or privatePropertyId is required', 400);
      }

      const favId = await FavoriteModel.addFavorite(req.user.id, {
        unitId: unitId ? parseInt(unitId, 10) : null,
        privatePropertyId: privatePropertyId ? parseInt(privatePropertyId, 10) : null
      });

      return ApiResponse.success(res, 'Added to favorites', { favorite_id: favId }, 201);
    } catch (err) {
      next(err);
    }
  }

  static async removeFavorite(req, res, next) {
    try {
      const favoriteId = req.params.id;
      await FavoriteModel.removeFavorite(req.user.id, favoriteId);
      return ApiResponse.success(res, 'Removed from favorites');
    } catch (err) {
      next(err);
    }
  }

  static async toggleFavorite(req, res, next) {
    try {
      const { unitId, privatePropertyId } = req.body;
      const isFav = await FavoriteModel.isFavorite(req.user.id, { unitId, privatePropertyId });

      if (isFav) {
        await FavoriteModel.removeByTarget(req.user.id, { unitId, privatePropertyId });
        return ApiResponse.success(res, 'Removed from favorites', { isFavorite: false });
      } else {
        const favId = await FavoriteModel.addFavorite(req.user.id, { unitId, privatePropertyId });
        return ApiResponse.success(res, 'Added to favorites', { isFavorite: true, favorite_id: favId });
      }
    } catch (err) {
      next(err);
    }
  }

  static async checkStatus(req, res, next) {
    try {
      const { unitId, privatePropertyId } = req.query;
      const isFav = await FavoriteModel.isFavorite(req.user.id, { unitId, privatePropertyId });
      return ApiResponse.success(res, 'Favorite status checked', { isFavorite: isFav });
    } catch (err) {
      next(err);
    }
  }
}

module.exports = FavoriteController;
