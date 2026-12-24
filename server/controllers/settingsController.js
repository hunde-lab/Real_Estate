const SettingsModel = require('../models/SettingsModel');
const ApiResponse = require('../utils/apiResponse');
const LogService = require('../services/logService');

class SettingsController {
  static async getSettings(req, res, next) {
    try {
      const settings = await SettingsModel.getAll();
      return ApiResponse.success(res, 'Settings retrieved successfully', settings);
    } catch (err) {
      next(err);
    }
  }

  static async updateSettings(req, res, next) {
    try {
      const settings = req.body;
      if (!settings || typeof settings !== 'object') {
        return ApiResponse.error(res, 'Invalid settings payload', 400);
      }

      await SettingsModel.updateMany(settings);

      await LogService.log({
        userId: req.user.id,
        userName: req.user.full_name,
        action: 'UPDATE_SETTINGS',
        entityType: 'SETTINGS',
        entityId: null,
        details: settings,
        ipAddress: req.ip
      });

      const updated = await SettingsModel.getAll();
      return ApiResponse.success(res, 'Settings updated successfully', updated);
    } catch (err) {
      next(err);
    }
  }
}

module.exports = SettingsController;
