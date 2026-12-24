const pool = require('../config/db');

class PropertyModel {
  static async search({
    type,
    minPrice,
    maxPrice,
    bedrooms,
    bathrooms,
    status,
    hasGarden,
    search,
    sortBy = 'newest',
    page = 1,
    limit = 12
  }) {
    const offset = (page - 1) * limit;
    const whereClauses = [];
    const values = [];

    if (type) {
      whereClauses.push('p.property_type = ?');
      values.push(type);
    }
    if (status) {
      whereClauses.push('p.status = ?');
      values.push(status);
    }
    if (bedrooms) {
      whereClauses.push('p.bedrooms >= ?');
      values.push(bedrooms);
    }
    if (bathrooms) {
      whereClauses.push('p.bathrooms >= ?');
      values.push(bathrooms);
    }
    if (hasGarden !== undefined && hasGarden !== null && hasGarden !== '') {
      whereClauses.push('p.has_garden = ?');
      values.push(hasGarden ? 1 : 0);
    }
    if (minPrice) {
      whereClauses.push('p.price >= ?');
      values.push(minPrice);
    }
    if (maxPrice) {
      whereClauses.push('p.price <= ?');
      values.push(maxPrice);
    }
    if (search) {
      whereClauses.push('(p.title LIKE ? OR p.location LIKE ? OR p.description LIKE ?)');
      const term = `%${search}%`;
      values.push(term, term, term);
    }

    const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

    let orderSql = 'ORDER BY p.created_at DESC';
    if (sortBy === 'price_asc') orderSql = 'ORDER BY p.price ASC';
    if (sortBy === 'price_desc') orderSql = 'ORDER BY p.price DESC';
    if (sortBy === 'area_asc') orderSql = 'ORDER BY p.building_area_sqm ASC';
    if (sortBy === 'area_desc') orderSql = 'ORDER BY p.building_area_sqm DESC';

    const [countRows] = await pool.query(
      `SELECT COUNT(*) AS total FROM private_properties p ${whereSql}`,
      values
    );
    const total = countRows[0].total;

    const [rows] = await pool.query(
      `SELECT p.*,
        (SELECT image_url FROM private_property_images WHERE property_id = p.id AND is_primary = 1 LIMIT 1) AS primary_gallery_image
       FROM private_properties p
       ${whereSql}
       ${orderSql}
       LIMIT ? OFFSET ?`,
      [...values, limit, offset]
    );

    return {
      properties: rows,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    };
  }

  static async getByIdOrSlug(identifier) {
    const isId = !isNaN(identifier);
    const [rows] = await pool.query(
      `SELECT p.* FROM private_properties p
       WHERE ${isId ? 'p.id = ?' : 'p.slug = ?'}
       LIMIT 1`,
      [identifier]
    );

    if (rows.length === 0) return null;
    const property = rows[0];

    const [images] = await pool.query(
      'SELECT * FROM private_property_images WHERE property_id = ? ORDER BY is_primary DESC, sort_order ASC',
      [property.id]
    );

    return {
      ...property,
      images
    };
  }

  static async create(data) {
    const slug = data.slug || data.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
    const [res] = await pool.query(
      `INSERT INTO private_properties (
        title, slug, property_type, location, price, currency,
        bedrooms, bathrooms, building_area_sqm, land_area_sqm,
        floors, parking_spaces, has_garden, amenities,
        floor_plan_url, status, description, main_image, latitude, longitude
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.title,
        slug,
        data.property_type || 'VILLA',
        data.location,
        data.price,
        data.currency || 'ETB',
        data.bedrooms || 3,
        data.bathrooms || 2,
        data.building_area_sqm || 0,
        data.land_area_sqm || 0,
        data.floors || 1,
        data.parking_spaces || 1,
        data.has_garden ? 1 : 0,
        typeof data.amenities === 'object' ? JSON.stringify(data.amenities) : data.amenities,
        data.floor_plan_url || null,
        data.status || 'AVAILABLE',
        data.description || null,
        data.main_image || null,
        data.latitude || null,
        data.longitude || null
      ]
    );
    return res.insertId;
  }

  static async update(id, data) {
    const fields = [];
    const values = [];

    const allowed = [
      'title', 'slug', 'property_type', 'location', 'price', 'currency',
      'bedrooms', 'bathrooms', 'building_area_sqm', 'land_area_sqm',
      'floors', 'parking_spaces', 'has_garden', 'amenities',
      'floor_plan_url', 'status', 'description', 'main_image', 'latitude', 'longitude'
    ];

    for (const key of allowed) {
      if (data[key] !== undefined) {
        fields.push(`${key} = ?`);
        let val = data[key];
        if (key === 'amenities' && typeof val === 'object') {
          val = JSON.stringify(val);
        }
        if (key === 'has_garden') {
          val = val ? 1 : 0;
        }
        values.push(val);
      }
    }

    if (fields.length === 0) return true;

    values.push(id);
    await pool.query(`UPDATE private_properties SET ${fields.join(', ')} WHERE id = ?`, values);
    return true;
  }

  static async delete(id) {
    await pool.query('DELETE FROM private_properties WHERE id = ?', [id]);
    return true;
  }

  static async addImage(propertyId, imageUrl, isPrimary = false, sortOrder = 0) {
    if (isPrimary) {
      await pool.query('UPDATE private_property_images SET is_primary = 0 WHERE property_id = ?', [propertyId]);
    }
    const [res] = await pool.query(
      'INSERT INTO private_property_images (property_id, image_url, is_primary, sort_order) VALUES (?, ?, ?, ?)',
      [propertyId, imageUrl, isPrimary ? 1 : 0, sortOrder]
    );
    return res.insertId;
  }

  static async setPrimaryImage(propertyId, imageId) {
    await pool.query('UPDATE private_property_images SET is_primary = 0 WHERE property_id = ?', [propertyId]);
    await pool.query('UPDATE private_property_images SET is_primary = 1 WHERE id = ? AND property_id = ?', [imageId, propertyId]);
    return true;
  }

  static async deleteImage(imageId) {
    await pool.query('DELETE FROM private_property_images WHERE id = ?', [imageId]);
    return true;
  }
}

module.exports = PropertyModel;
