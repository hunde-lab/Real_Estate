const pool = require('../config/db');

class UserModel {
  static async findByEmail(email) {
    const [rows] = await pool.query(
      'SELECT id, full_name, email, phone, password_hash, role, status, avatar_url, created_at, updated_at FROM users WHERE email = ? LIMIT 1',
      [email.toLowerCase().trim()]
    );
    return rows[0] || null;
  }

  static async findById(id) {
    const [rows] = await pool.query(
      'SELECT id, full_name, email, phone, role, status, avatar_url, created_at, updated_at FROM users WHERE id = ? LIMIT 1',
      [id]
    );
    return rows[0] || null;
  }

  static async create({ fullName, email, phone, passwordHash, role = 'CUSTOMER', status = 'ACTIVE' }) {
    const [result] = await pool.query(
      `INSERT INTO users (full_name, email, phone, password_hash, role, status)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [fullName.trim(), email.toLowerCase().trim(), phone ? phone.trim() : null, passwordHash, role, status]
    );
    return result.insertId;
  }

  static async updateProfile(id, { fullName, phone, avatarUrl }) {
    const fields = [];
    const values = [];

    if (fullName !== undefined) {
      fields.push('full_name = ?');
      values.push(fullName.trim());
    }
    if (phone !== undefined) {
      fields.push('phone = ?');
      values.push(phone ? phone.trim() : null);
    }
    if (avatarUrl !== undefined) {
      fields.push('avatar_url = ?');
      values.push(avatarUrl);
    }

    if (fields.length === 0) return true;

    values.push(id);
    await pool.query(`UPDATE users SET ${fields.join(', ')} WHERE id = ?`, values);
    return true;
  }

  static async updatePassword(id, passwordHash) {
    await pool.query('UPDATE users SET password_hash = ? WHERE id = ?', [passwordHash, id]);
    return true;
  }

  static async updateRole(id, role) {
    await pool.query('UPDATE users SET role = ? WHERE id = ?', [role, id]);
    return true;
  }

  static async updateStatus(id, status) {
    await pool.query('UPDATE users SET status = ? WHERE id = ?', [status, id]);
    return true;
  }

  static async getAgents() {
    const [rows] = await pool.query(
      `SELECT id, full_name, email, phone, role, status, avatar_url, created_at
       FROM users
       WHERE role = 'AGENT' AND status = 'ACTIVE'
       ORDER BY full_name ASC`
    );
    return rows;
  }

  static async listAll({ role, search, page = 1, limit = 20 }) {
    const offset = (page - 1) * limit;
    const whereClauses = [];
    const values = [];

    if (role) {
      whereClauses.push('role = ?');
      values.push(role);
    }

    if (search) {
      whereClauses.push('(full_name LIKE ? OR email LIKE ? OR phone LIKE ?)');
      const term = `%${search}%`;
      values.push(term, term, term);
    }

    const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

    const [countRows] = await pool.query(
      `SELECT COUNT(*) AS total FROM users ${whereSql}`,
      values
    );
    const total = countRows[0].total;

    const [rows] = await pool.query(
      `SELECT id, full_name, email, phone, role, status, avatar_url, created_at
       FROM users
       ${whereSql}
       ORDER BY created_at DESC
       LIMIT ? OFFSET ?`,
      [...values, limit, offset]
    );

    return {
      users: rows,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    };
  }
}

module.exports = UserModel;
