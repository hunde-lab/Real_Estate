const pool = require('../config/db');

class UnitModel {
  static async getByFloorId(floorId) {
    const [rows] = await pool.query(
      `SELECT 
        u.*,
        f.floor_number, f.name AS floor_name,
        b.name AS building_name,
        p.name AS project_name, p.slug AS project_slug,
        (SELECT image_url FROM unit_images WHERE unit_id = u.id AND is_primary = 1 LIMIT 1) AS primary_image
       FROM units u
       JOIN floors f ON u.floor_id = f.id
       JOIN buildings b ON u.building_id = b.id
       JOIN projects p ON u.project_id = p.id
       WHERE u.floor_id = ?
       ORDER BY u.unit_number ASC`,
      [floorId]
    );
    return rows;
  }

  static async getById(id) {
    const [rows] = await pool.query(
      `SELECT 
        u.*,
        f.floor_number, f.name AS floor_name,
        b.name AS building_name,
        p.name AS project_name, p.slug AS project_slug, p.location AS project_location
       FROM units u
       JOIN floors f ON u.floor_id = f.id
       JOIN buildings b ON u.building_id = b.id
       JOIN projects p ON u.project_id = p.id
       WHERE u.id = ?
       LIMIT 1`,
      [id]
    );

    if (rows.length === 0) return null;
    const unit = rows[0];

    // Fetch all images
    const [images] = await pool.query(
      'SELECT * FROM unit_images WHERE unit_id = ? ORDER BY is_primary DESC, sort_order ASC',
      [unit.id]
    );

    return {
      ...unit,
      images
    };
  }

  static async searchUnits({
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
    sortBy = 'price_asc',
    page = 1,
    limit = 12
  }) {
    const offset = (page - 1) * limit;
    const whereClauses = [];
    const values = [];

    if (projectId) {
      whereClauses.push('u.project_id = ?');
      values.push(projectId);
    }
    if (buildingId) {
      whereClauses.push('u.building_id = ?');
      values.push(buildingId);
    }
    if (floorId) {
      whereClauses.push('u.floor_id = ?');
      values.push(floorId);
    }
    if (bedrooms) {
      whereClauses.push('u.bedrooms = ?');
      values.push(bedrooms);
    }
    if (bathrooms) {
      whereClauses.push('u.bathrooms = ?');
      values.push(bathrooms);
    }
    if (status) {
      whereClauses.push('u.status = ?');
      values.push(status);
    }
    if (minPrice) {
      whereClauses.push('u.price >= ?');
      values.push(minPrice);
    }
    if (maxPrice) {
      whereClauses.push('u.price <= ?');
      values.push(maxPrice);
    }
    if (minArea) {
      whereClauses.push('u.area_sqm >= ?');
      values.push(minArea);
    }
    if (maxArea) {
      whereClauses.push('u.area_sqm <= ?');
      values.push(maxArea);
    }

    const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

    let orderSql = 'ORDER BY u.price ASC';
    if (sortBy === 'price_desc') orderSql = 'ORDER BY u.price DESC';
    if (sortBy === 'area_asc') orderSql = 'ORDER BY u.area_sqm ASC';
    if (sortBy === 'area_desc') orderSql = 'ORDER BY u.area_sqm DESC';
    if (sortBy === 'newest') orderSql = 'ORDER BY u.created_at DESC';

    const [countRows] = await pool.query(
      `SELECT COUNT(*) AS total FROM units u ${whereSql}`,
      values
    );
    const total = countRows[0].total;

    const [rows] = await pool.query(
      `SELECT 
        u.*,
        f.floor_number, f.name AS floor_name,
        b.name AS building_name,
        p.name AS project_name, p.slug AS project_slug,
        (SELECT image_url FROM unit_images WHERE unit_id = u.id AND is_primary = 1 LIMIT 1) AS primary_image
       FROM units u
       JOIN floors f ON u.floor_id = f.id
       JOIN buildings b ON u.building_id = b.id
       JOIN projects p ON u.project_id = p.id
       ${whereSql}
       ${orderSql}
       LIMIT ? OFFSET ?`,
      [...values, limit, offset]
    );

    return {
      units: rows,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    };
  }

  static async create(data) {
    const [res] = await pool.query(
      `INSERT INTO units (project_id, building_id, floor_id, unit_number, property_type, bedrooms, bathrooms, area_sqm, price, currency, status, description, features, floor_plan_url)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.project_id,
        data.building_id,
        data.floor_id,
        data.unit_number,
        data.property_type || 'APARTMENT',
        data.bedrooms || 1,
        data.bathrooms || 1,
        data.area_sqm,
        data.price, // Individual selling price
        data.currency || 'ETB',
        data.status || 'AVAILABLE',
        data.description || null,
        typeof data.features === 'object' ? JSON.stringify(data.features) : data.features,
        data.floor_plan_url || null
      ]
    );
    return res.insertId;
  }

  static async update(id, data) {
    const fields = [];
    const values = [];

    const allowed = ['unit_number', 'bedrooms', 'bathrooms', 'area_sqm', 'price', 'currency', 'status', 'description', 'features', 'floor_plan_url'];
    for (const key of allowed) {
      if (data[key] !== undefined) {
        fields.push(`${key} = ?`);
        let val = data[key];
        if (key === 'features' && typeof val === 'object') {
          val = JSON.stringify(val);
        }
        values.push(val);
      }
    }

    if (fields.length === 0) return true;

    values.push(id);
    await pool.query(`UPDATE units SET ${fields.join(', ')} WHERE id = ?`, values);
    return true;
  }

  static async delete(id) {
    await pool.query('DELETE FROM units WHERE id = ?', [id]);
    return true;
  }

  static async addImage(unitId, imageUrl, isPrimary = false, caption = null, sortOrder = 0) {
    if (isPrimary) {
      await pool.query('UPDATE unit_images SET is_primary = 0 WHERE unit_id = ?', [unitId]);
    }
    const [res] = await pool.query(
      'INSERT INTO unit_images (unit_id, image_url, is_primary, sort_order, caption) VALUES (?, ?, ?, ?, ?)',
      [unitId, imageUrl, isPrimary ? 1 : 0, sortOrder, caption]
    );
    return res.insertId;
  }

  static async setPrimaryImage(unitId, imageId) {
    await pool.query('UPDATE unit_images SET is_primary = 0 WHERE unit_id = ?', [unitId]);
    await pool.query('UPDATE unit_images SET is_primary = 1 WHERE id = ? AND unit_id = ?', [imageId, unitId]);
    return true;
  }

  static async deleteImage(imageId) {
    await pool.query('DELETE FROM unit_images WHERE id = ?', [imageId]);
    return true;
  }
}

module.exports = UnitModel;
