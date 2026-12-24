const pool = require('../config/db');

class FavoriteModel {
  static async getUserFavorites(userId) {
    // Get favorites with either unit details or private property details
    const [rows] = await pool.query(
      `SELECT 
        f.id AS favorite_id,
        f.user_id,
        f.unit_id,
        f.private_property_id,
        f.created_at,
        -- Unit data if favorite is a unit
        u.unit_number,
        u.bedrooms AS unit_bedrooms,
        u.bathrooms AS unit_bathrooms,
        u.area_sqm AS unit_area_sqm,
        u.price AS unit_price,
        u.currency AS unit_currency,
        u.status AS unit_status,
        b.name AS building_name,
        p.name AS project_name,
        p.slug AS project_slug,
        (SELECT image_url FROM unit_images WHERE unit_id = u.id AND is_primary = 1 LIMIT 1) AS unit_image,
        -- Private property data if favorite is private property
        pp.title AS property_title,
        pp.slug AS property_slug,
        pp.property_type,
        pp.location AS property_location,
        pp.price AS property_price,
        pp.currency AS property_currency,
        pp.bedrooms AS property_bedrooms,
        pp.bathrooms AS property_bathrooms,
        pp.building_area_sqm AS property_building_area,
        pp.status AS property_status,
        pp.main_image AS property_image
       FROM favorites f
       LEFT JOIN units u ON f.unit_id = u.id
       LEFT JOIN buildings b ON u.building_id = b.id
       LEFT JOIN projects p ON u.project_id = p.id
       LEFT JOIN private_properties pp ON f.private_property_id = pp.id
       WHERE f.user_id = ?
       ORDER BY f.created_at DESC`,
      [userId]
    );

    return rows.map(row => {
      const isUnit = !!row.unit_id;
      return {
        favorite_id: row.favorite_id,
        type: isUnit ? 'UNIT' : 'PRIVATE_PROPERTY',
        created_at: row.created_at,
        target_id: isUnit ? row.unit_id : row.private_property_id,
        item: isUnit ? {
          id: row.unit_id,
          unit_number: row.unit_number,
          bedrooms: row.unit_bedrooms,
          bathrooms: row.unit_bathrooms,
          area_sqm: row.unit_area_sqm,
          price: row.unit_price,
          currency: row.unit_currency,
          status: row.unit_status,
          building_name: row.building_name,
          project_name: row.project_name,
          project_slug: row.project_slug,
          image: row.unit_image
        } : {
          id: row.private_property_id,
          title: row.property_title,
          slug: row.property_slug,
          property_type: row.property_type,
          location: row.property_location,
          price: row.property_price,
          currency: row.property_currency,
          bedrooms: row.property_bedrooms,
          bathrooms: row.property_bathrooms,
          building_area_sqm: row.property_building_area,
          status: row.property_status,
          image: row.property_image
        }
      };
    });
  }

  static async addFavorite(userId, { unitId, privatePropertyId }) {
    if (!unitId && !privatePropertyId) {
      throw new Error('Either unitId or privatePropertyId is required');
    }

    if (unitId) {
      const [res] = await pool.query(
        'INSERT IGNORE INTO favorites (user_id, unit_id) VALUES (?, ?)',
        [userId, unitId]
      );
      return res.insertId || null;
    } else {
      const [res] = await pool.query(
        'INSERT IGNORE INTO favorites (user_id, private_property_id) VALUES (?, ?)',
        [userId, privatePropertyId]
      );
      return res.insertId || null;
    }
  }

  static async removeFavorite(userId, favoriteId) {
    await pool.query('DELETE FROM favorites WHERE id = ? AND user_id = ?', [favoriteId, userId]);
    return true;
  }

  static async removeByTarget(userId, { unitId, privatePropertyId }) {
    if (unitId) {
      await pool.query('DELETE FROM favorites WHERE user_id = ? AND unit_id = ?', [userId, unitId]);
    } else if (privatePropertyId) {
      await pool.query('DELETE FROM favorites WHERE user_id = ? AND private_property_id = ?', [userId, privatePropertyId]);
    }
    return true;
  }

  static async isFavorite(userId, { unitId, privatePropertyId }) {
    if (unitId) {
      const [rows] = await pool.query('SELECT id FROM favorites WHERE user_id = ? AND unit_id = ? LIMIT 1', [userId, unitId]);
      return rows.length > 0;
    }
    if (privatePropertyId) {
      const [rows] = await pool.query('SELECT id FROM favorites WHERE user_id = ? AND private_property_id = ? LIMIT 1', [userId, privatePropertyId]);
      return rows.length > 0;
    }
    return false;
  }
}

module.exports = FavoriteModel;
