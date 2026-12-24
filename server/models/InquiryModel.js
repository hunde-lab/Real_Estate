const pool = require('../config/db');

class InquiryModel {
  static async create({
    customerId,
    unitId = null,
    privatePropertyId = null,
    customerName,
    customerEmail,
    customerPhone,
    message,
    priceSnapshot,
    currencySnapshot = 'ETB',
    propertySummarySnapshot,
    assignedAgentId = null
  }) {
    const [res] = await pool.query(
      `INSERT INTO inquiries (
        customer_id, unit_id, private_property_id,
        customer_name, customer_email, customer_phone, message,
        price_snapshot, currency_snapshot, property_summary_snapshot,
        status, assigned_agent_id
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'NEW', ?)`,
      [
        customerId,
        unitId,
        privatePropertyId,
        customerName.trim(),
        customerEmail.trim(),
        customerPhone.trim(),
        message.trim(),
        priceSnapshot,
        currencySnapshot,
        propertySummarySnapshot,
        assignedAgentId
      ]
    );
    return res.insertId;
  }

  static async getById(id) {
    const [rows] = await pool.query(
      `SELECT 
        i.*,
        c.full_name AS registered_customer_name,
        c.email AS registered_customer_email,
        c.phone AS registered_customer_phone,
        a.full_name AS assigned_agent_name,
        a.email AS assigned_agent_email,
        a.phone AS assigned_agent_phone,
        -- Unit details if inquiry was for unit
        u.unit_number, u.price AS current_unit_price, u.status AS current_unit_status,
        b.name AS building_name, p.name AS project_name, p.slug AS project_slug,
        (SELECT image_url FROM unit_images WHERE unit_id = u.id AND is_primary = 1 LIMIT 1) AS unit_image,
        -- Private property details if inquiry was for private property
        pp.title AS property_title, pp.slug AS property_slug, pp.price AS current_property_price,
        pp.status AS current_property_status, pp.main_image AS property_image
       FROM inquiries i
       JOIN users c ON i.customer_id = c.id
       LEFT JOIN users a ON i.assigned_agent_id = a.id
       LEFT JOIN units u ON i.unit_id = u.id
       LEFT JOIN buildings b ON u.building_id = b.id
       LEFT JOIN projects p ON u.project_id = p.id
       LEFT JOIN private_properties pp ON i.private_property_id = pp.id
       WHERE i.id = ?
       LIMIT 1`,
      [id]
    );

    if (rows.length === 0) return null;
    const inquiry = rows[0];

    // Fetch notes
    const [notes] = await pool.query(
      `SELECT n.*, u.full_name AS author_name, u.role AS author_role
       FROM inquiry_notes n
       JOIN users u ON n.user_id = u.id
       WHERE n.inquiry_id = ?
       ORDER BY n.created_at ASC`,
      [id]
    );

    return {
      ...inquiry,
      notes
    };
  }

  static async getAll({
    status,
    agentId,
    unassigned,
    customerId,
    search,
    sortBy = 'newest',
    page = 1,
    limit = 15
  }) {
    const offset = (page - 1) * limit;
    const whereClauses = [];
    const values = [];

    if (status && status !== 'ALL') {
      whereClauses.push('i.status = ?');
      values.push(status);
    }
    if (unassigned) {
      whereClauses.push('i.assigned_agent_id IS NULL');
    } else if (agentId) {
      whereClauses.push('i.assigned_agent_id = ?');
      values.push(agentId);
    }
    if (customerId) {
      whereClauses.push('i.customer_id = ?');
      values.push(customerId);
    }
    if (search) {
      whereClauses.push('(i.customer_name LIKE ? OR i.customer_email LIKE ? OR i.customer_phone LIKE ? OR i.property_summary_snapshot LIKE ?)');
      const term = `%${search}%`;
      values.push(term, term, term, term);
    }

    const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

    let orderSql = 'ORDER BY i.created_at DESC';
    if (sortBy === 'oldest') orderSql = 'ORDER BY i.created_at ASC';
    if (sortBy === 'price_desc') orderSql = 'ORDER BY i.price_snapshot DESC';

    const [countRows] = await pool.query(
      `SELECT COUNT(*) AS total FROM inquiries i ${whereSql}`,
      values
    );
    const total = countRows[0].total;

    const [rows] = await pool.query(
      `SELECT 
        i.*,
        a.full_name AS assigned_agent_name,
        a.email AS assigned_agent_email,
        a.phone AS assigned_agent_phone,
        u.unit_number,
        u.bedrooms AS unit_bedrooms,
        u.bathrooms AS unit_bathrooms,
        u.area_sqm AS unit_area_sqm,
        u.status AS unit_current_status,
        p.slug AS project_slug,
        p.name AS project_name,
        b.name AS building_name,
        pp.slug AS property_slug,
        pp.title AS private_property_title,
        pp.status AS property_current_status,
        (SELECT image_url FROM unit_images WHERE unit_id = u.id AND is_primary = 1 LIMIT 1) AS unit_primary_image,
        pp.main_image AS property_primary_image,
        (SELECT COUNT(*) FROM inquiry_notes WHERE inquiry_id = i.id) AS notes_count
       FROM inquiries i
       LEFT JOIN users a ON i.assigned_agent_id = a.id
       LEFT JOIN units u ON i.unit_id = u.id
       LEFT JOIN projects p ON u.project_id = p.id
       LEFT JOIN buildings b ON u.building_id = b.id
       LEFT JOIN private_properties pp ON i.private_property_id = pp.id
       ${whereSql}
       ${orderSql}
       LIMIT ? OFFSET ?`,
      [...values, limit, offset]
    );

    return {
      inquiries: rows,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    };
  }

  static async updateStatus(id, status) {
    await pool.query('UPDATE inquiries SET status = ? WHERE id = ?', [status, id]);
    return true;
  }

  static async assignAgent(id, agentId) {
    await pool.query('UPDATE inquiries SET assigned_agent_id = ? WHERE id = ?', [agentId, id]);
    return true;
  }

  static async addNote(inquiryId, userId, note) {
    const [res] = await pool.query(
      'INSERT INTO inquiry_notes (inquiry_id, user_id, note) VALUES (?, ?, ?)',
      [inquiryId, userId, note.trim()]
    );
    return res.insertId;
  }

  static async getStats(agentId = null) {
    const params = [];
    let whereSql = '';
    if (agentId) {
      whereSql = 'WHERE assigned_agent_id = ?';
      params.push(agentId);
    }

    const [rows] = await pool.query(
      `SELECT 
        COUNT(*) AS total_inquiries,
        SUM(CASE WHEN status = 'NEW' THEN 1 ELSE 0 END) AS new_inquiries,
        SUM(CASE WHEN status = 'CONTACTED' THEN 1 ELSE 0 END) AS contacted_inquiries,
        SUM(CASE WHEN status = 'FOLLOW_UP' THEN 1 ELSE 0 END) AS follow_up_inquiries,
        SUM(CASE WHEN status = 'INTERESTED' THEN 1 ELSE 0 END) AS interested_inquiries,
        SUM(CASE WHEN status = 'NOT_INTERESTED' THEN 1 ELSE 0 END) AS not_interested_inquiries,
        SUM(CASE WHEN status = 'CLOSED' THEN 1 ELSE 0 END) AS closed_inquiries
       FROM inquiries
       ${whereSql}`,
      params
    );

    // Also get global unassigned count
    const [unassignedRows] = await pool.query(
      `SELECT COUNT(*) AS unassigned_count FROM inquiries WHERE assigned_agent_id IS NULL`
    );

    return {
      ...(rows[0] || {}),
      unassigned_inquiries: unassignedRows[0]?.unassigned_count || 0
    };
  }
}

module.exports = InquiryModel;
