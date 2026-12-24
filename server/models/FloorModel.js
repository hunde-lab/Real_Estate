const pool = require('../config/db');

class FloorModel {
  static async getByBuildingId(buildingId) {
    const [rows] = await pool.query(
      `SELECT f.*,
        COUNT(u.id) AS total_units,
        SUM(CASE WHEN u.status = 'AVAILABLE' THEN 1 ELSE 0 END) AS available_units,
        SUM(CASE WHEN u.status = 'RESERVED' THEN 1 ELSE 0 END) AS reserved_units,
        SUM(CASE WHEN u.status = 'SOLD' THEN 1 ELSE 0 END) AS sold_units
       FROM floors f
       LEFT JOIN units u ON f.id = u.floor_id
       WHERE f.building_id = ?
       GROUP BY f.id
       ORDER BY f.floor_number DESC`,
      [buildingId]
    );
    return rows;
  }

  static async getById(id) {
    const [rows] = await pool.query(
      `SELECT f.*, 
        b.name AS building_name, b.project_id,
        p.name AS project_name, p.slug AS project_slug
       FROM floors f
       JOIN buildings b ON f.building_id = b.id
       JOIN projects p ON b.project_id = p.id
       WHERE f.id = ?
       LIMIT 1`,
      [id]
    );
    return rows[0] || null;
  }

  static async create(data) {
    const [res] = await pool.query(
      'INSERT INTO floors (building_id, floor_number, name, description) VALUES (?, ?, ?, ?)',
      [data.building_id, data.floor_number, data.name, data.description || null]
    );
    return res.insertId;
  }

  static async update(id, data) {
    const fields = [];
    const values = [];

    if (data.floor_number !== undefined) {
      fields.push('floor_number = ?');
      values.push(data.floor_number);
    }
    if (data.name !== undefined) {
      fields.push('name = ?');
      values.push(data.name);
    }
    if (data.description !== undefined) {
      fields.push('description = ?');
      values.push(data.description);
    }

    if (fields.length === 0) return true;

    values.push(id);
    await pool.query(`UPDATE floors SET ${fields.join(', ')} WHERE id = ?`, values);
    return true;
  }

  static async delete(id) {
    await pool.query('DELETE FROM floors WHERE id = ?', [id]);
    return true;
  }
}

module.exports = FloorModel;
