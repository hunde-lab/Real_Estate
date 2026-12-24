const pool = require('../config/db');

class BuildingModel {
  static async getByProjectId(projectId) {
    const [rows] = await pool.query(
      `SELECT b.*,
        COUNT(DISTINCT f.id) AS floor_count,
        COUNT(DISTINCT u.id) AS total_units,
        SUM(CASE WHEN u.status = 'AVAILABLE' THEN 1 ELSE 0 END) AS available_units,
        SUM(CASE WHEN u.status = 'RESERVED' THEN 1 ELSE 0 END) AS reserved_units,
        SUM(CASE WHEN u.status = 'SOLD' THEN 1 ELSE 0 END) AS sold_units
       FROM buildings b
       LEFT JOIN floors f ON b.id = f.building_id
       LEFT JOIN units u ON b.id = u.building_id
       WHERE b.project_id = ?
       GROUP BY b.id
       ORDER BY b.name ASC`,
      [projectId]
    );
    return rows;
  }

  static async getById(id) {
    const [rows] = await pool.query(
      `SELECT b.*, p.name AS project_name, p.slug AS project_slug, p.location AS project_location
       FROM buildings b
       JOIN projects p ON b.project_id = p.id
       WHERE b.id = ?
       LIMIT 1`,
      [id]
    );
    return rows[0] || null;
  }

  // Interactive Building Explorer Aggregation Query
  static async getBuildingElevation(buildingId) {
    const building = await this.getById(buildingId);
    if (!building) return null;

    const [floors] = await pool.query(
      `SELECT 
        f.id AS floor_id,
        f.floor_number,
        f.name AS floor_name,
        f.description AS floor_description,
        COUNT(u.id) AS total_units,
        SUM(CASE WHEN u.status = 'AVAILABLE' THEN 1 ELSE 0 END) AS available_units,
        SUM(CASE WHEN u.status = 'RESERVED' THEN 1 ELSE 0 END) AS reserved_units,
        SUM(CASE WHEN u.status = 'SOLD' THEN 1 ELSE 0 END) AS sold_units,
        MIN(CASE WHEN u.status = 'AVAILABLE' THEN u.price ELSE NULL END) AS min_available_price,
        MAX(CASE WHEN u.status = 'AVAILABLE' THEN u.price ELSE NULL END) AS max_available_price
       FROM floors f
       LEFT JOIN units u ON f.id = u.floor_id
       WHERE f.building_id = ?
       GROUP BY f.id, f.floor_number, f.name, f.description
       ORDER BY f.floor_number DESC`,
      [buildingId]
    );

    return {
      building,
      elevation: floors
    };
  }

  static async create(data) {
    const [res] = await pool.query(
      `INSERT INTO buildings (project_id, name, total_floors, description, main_image, status)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        data.project_id,
        data.name,
        data.total_floors || 1,
        data.description || null,
        data.main_image || null,
        data.status || 'UNDER_CONSTRUCTION'
      ]
    );
    return res.insertId;
  }

  static async update(id, data) {
    const fields = [];
    const values = [];

    const allowed = ['name', 'total_floors', 'description', 'main_image', 'status'];
    for (const key of allowed) {
      if (data[key] !== undefined) {
        fields.push(`${key} = ?`);
        values.push(data[key]);
      }
    }

    if (fields.length === 0) return true;

    values.push(id);
    await pool.query(`UPDATE buildings SET ${fields.join(', ')} WHERE id = ?`, values);
    return true;
  }

  static async delete(id) {
    await pool.query('DELETE FROM buildings WHERE id = ?', [id]);
    return true;
  }
}

module.exports = BuildingModel;
