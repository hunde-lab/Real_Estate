const pool = require('../config/db');

class LogService {
  static async log({ userId = null, userName = 'System', action, entityType, entityId = null, details = null, ipAddress = null }) {
    try {
      const detailsJson = details ? (typeof details === 'string' ? details : JSON.stringify(details)) : null;
      await pool.query(
        `INSERT INTO activity_logs (user_id, user_name, action, entity_type, entity_id, details, ip_address)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [userId, userName, action, entityType, entityId, detailsJson, ipAddress]
      );
    } catch (err) {
      console.error('Failed to write activity log:', err.message);
    }
  }
}

module.exports = LogService;
