const pool = require('../config/db');

class SettingsModel {
  static async getAll() {
    const [rows] = await pool.query('SELECT setting_key, setting_value, description FROM settings');
    const settings = {};
    rows.forEach(r => {
      settings[r.setting_key] = r.setting_value;
    });
    return settings;
  }

  static async getByKey(key) {
    const [rows] = await pool.query('SELECT setting_value FROM settings WHERE setting_key = ? LIMIT 1', [key]);
    return rows[0] ? rows[0].setting_value : null;
  }

  static async updateMany(settingsObj) {
    for (const [key, value] of Object.entries(settingsObj)) {
      await pool.query(
        `INSERT INTO settings (setting_key, setting_value)
         VALUES (?, ?)
         ON DUPLICATE KEY UPDATE setting_value = ?`,
        [key, String(value), String(value)]
      );
    }
    return true;
  }
}

module.exports = SettingsModel;
