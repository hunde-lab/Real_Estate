const pool = require('../config/db');

class ProjectModel {
  static async getAll({ status, search, page = 1, limit = 10 }) {
    const offset = (page - 1) * limit;
    const whereClauses = [];
    const values = [];

    if (status) {
      whereClauses.push('p.status = ?');
      values.push(status);
    }

    if (search) {
      whereClauses.push('(p.name LIKE ? OR p.location LIKE ?)');
      const term = `%${search}%`;
      values.push(term, term);
    }

    const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

    const [countRows] = await pool.query(
      `SELECT COUNT(*) AS total FROM projects p ${whereSql}`,
      values
    );
    const total = countRows[0].total;

    // Detailed project summary with aggregated unit counts
    const [rows] = await pool.query(
      `SELECT 
        p.*,
        COUNT(DISTINCT b.id) AS building_count,
        COUNT(DISTINCT u.id) AS total_units,
        SUM(CASE WHEN u.status = 'AVAILABLE' THEN 1 ELSE 0 END) AS available_units,
        SUM(CASE WHEN u.status = 'RESERVED' THEN 1 ELSE 0 END) AS reserved_units,
        SUM(CASE WHEN u.status = 'SOLD' THEN 1 ELSE 0 END) AS sold_units
       FROM projects p
       LEFT JOIN buildings b ON p.id = b.project_id
       LEFT JOIN units u ON p.id = u.project_id
       ${whereSql}
       GROUP BY p.id
       ORDER BY p.created_at DESC
       LIMIT ? OFFSET ?`,
      [...values, limit, offset]
    );

    return {
      projects: rows,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    };
  }

  static async getByIdOrSlug(identifier) {
    const isId = !isNaN(identifier);
    const [rows] = await pool.query(
      `SELECT 
        p.*,
        COUNT(DISTINCT b.id) AS building_count,
        COUNT(DISTINCT u.id) AS total_units,
        SUM(CASE WHEN u.status = 'AVAILABLE' THEN 1 ELSE 0 END) AS available_units,
        SUM(CASE WHEN u.status = 'RESERVED' THEN 1 ELSE 0 END) AS reserved_units,
        SUM(CASE WHEN u.status = 'SOLD' THEN 1 ELSE 0 END) AS sold_units
       FROM projects p
       LEFT JOIN buildings b ON p.id = b.project_id
       LEFT JOIN units u ON p.id = u.project_id
       WHERE ${isId ? 'p.id = ?' : 'p.slug = ?'}
       GROUP BY p.id
       LIMIT 1`,
      [identifier]
    );

    if (rows.length === 0) return null;
    const project = rows[0];

    // Fetch buildings under this project
    const [buildings] = await pool.query(
      `SELECT b.*,
        COUNT(DISTINCT f.id) AS floor_count,
        COUNT(DISTINCT u.id) AS total_units,
        SUM(CASE WHEN u.status = 'AVAILABLE' THEN 1 ELSE 0 END) AS available_units
       FROM buildings b
       LEFT JOIN floors f ON b.id = f.building_id
       LEFT JOIN units u ON b.id = u.building_id
       WHERE b.project_id = ?
       GROUP BY b.id
       ORDER BY b.name ASC`,
      [project.id]
    );

    // Fetch gallery images
    const [images] = await pool.query(
      'SELECT * FROM project_images WHERE project_id = ? ORDER BY sort_order ASC',
      [project.id]
    );

    return {
      ...project,
      buildings,
      images
    };
  }

  static async create(data) {
    const slug = data.slug || data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
    const [res] = await pool.query(
      `INSERT INTO projects (name, slug, location, description, main_image, status, total_buildings, amenities, nearby_locations, starting_price, latitude, longitude)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.name,
        slug,
        data.location,
        data.description || null,
        data.main_image || null,
        data.status || 'UNDER_CONSTRUCTION',
        data.total_buildings || 1,
        typeof data.amenities === 'object' ? JSON.stringify(data.amenities) : data.amenities,
        data.nearby_locations || null,
        data.starting_price || 0.00,
        data.latitude || null,
        data.longitude || null
      ]
    );
    return res.insertId;
  }

  static async update(id, data) {
    const fields = [];
    const values = [];

    const allowed = ['name', 'slug', 'location', 'description', 'main_image', 'status', 'total_buildings', 'amenities', 'nearby_locations', 'starting_price', 'latitude', 'longitude'];
    for (const key of allowed) {
      if (data[key] !== undefined) {
        fields.push(`${key} = ?`);
        let val = data[key];
        if (key === 'amenities' && typeof val === 'object') {
          val = JSON.stringify(val);
        }
        values.push(val);
      }
    }

    if (fields.length === 0) return true;

    values.push(id);
    await pool.query(`UPDATE projects SET ${fields.join(', ')} WHERE id = ?`, values);
    return true;
  }

  static async delete(id) {
    await pool.query('DELETE FROM projects WHERE id = ?', [id]);
    return true;
  }

  static async addImage(projectId, imageUrl, caption = null, sortOrder = 0) {
    const [res] = await pool.query(
      'INSERT INTO project_images (project_id, image_url, caption, sort_order) VALUES (?, ?, ?, ?)',
      [projectId, imageUrl, caption, sortOrder]
    );
    return res.insertId;
  }

  static async deleteImage(imageId) {
    await pool.query('DELETE FROM project_images WHERE id = ?', [imageId]);
    return true;
  }
}

module.exports = ProjectModel;
