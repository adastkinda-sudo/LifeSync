const express = require('express');
const router = express.Router();
const authenticateToken = require('../middleware/auth');
const pool = require('../config/database');

// 格式化日期为 YYYY-MM-DD 字符串，避免时区转换问题
const formatDateForResponse = (date) => {
  if (!date) return null;
  if (typeof date === 'string') return date.split('T')[0];
  // 如果是 Date 对象，转换为本地日期字符串
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

// 获取账单记录列表
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { month, year } = req.query;
    const userId = req.user.userId;

    let query = `
      SELECT r.id, r.amount, r.date, r.note, r.category_id,
             c.name as category_name, c.type, c.icon
      FROM records r
      LEFT JOIN categories c ON r.category_id = c.id
      WHERE r.user_id = ?
    `;
    const params = [userId];

    if (month && year) {
      query += ' AND YEAR(r.date) = ? AND MONTH(r.date) = ?';
      params.push(year, month);
    }

    query += ' ORDER BY r.date DESC, r.id DESC';

    const [records] = await pool.execute(query, params);

    // 格式化日期字段
    const formattedRecords = records.map(record => ({
      ...record,
      date: formatDateForResponse(record.date)
    }));

    res.json({ records: formattedRecords });
  } catch (error) {
    console.error('获取账单记录错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 创建账单记录
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { category_id, amount, date, note } = req.body;
    const userId = req.user.userId;

    if (!category_id || !amount || !date) {
      return res.status(400).json({ message: '分类、金额和日期不能为空' });
    }

    // 验证分类是否存在且属于该用户或为系统默认
    const [categories] = await pool.execute(
      'SELECT id FROM categories WHERE id = ? AND (user_id = 0 OR user_id = ?)',
      [category_id, userId]
    );

    if (categories.length === 0) {
      return res.status(400).json({ message: '分类不存在' });
    }

    console.log('接收到的日期:', date);
    console.log('日期类型:', typeof date);

    const [result] = await pool.execute(
      'INSERT INTO records (user_id, category_id, amount, date, note) VALUES (?, ?, ?, ?, ?)',
      [userId, category_id, amount, date, note || null]
    );

    // 获取完整记录信息
    const [newRecord] = await pool.execute(
      `SELECT r.id, r.amount, r.date, r.note, r.category_id,
              c.name as category_name, c.type, c.icon
       FROM records r
       LEFT JOIN categories c ON r.category_id = c.id
       WHERE r.id = ?`,
      [result.insertId]
    );

    res.status(201).json({
      message: '记录创建成功',
      record: {
        ...newRecord[0],
        date: formatDateForResponse(newRecord[0].date)
      }
    });
  } catch (error) {
    console.error('创建账单记录错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 更新账单记录
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const recordId = req.params.id;
    const { category_id, amount, date, note } = req.body;
    const userId = req.user.userId;

    // 检查记录是否存在且属于当前用户
    const [records] = await pool.execute(
      'SELECT id FROM records WHERE id = ? AND user_id = ?',
      [recordId, userId]
    );

    if (records.length === 0) {
      return res.status(404).json({ message: '记录不存在' });
    }

    // 验证分类
    if (category_id) {
      const [categories] = await pool.execute(
        'SELECT id FROM categories WHERE id = ? AND (user_id = 0 OR user_id = ?)',
        [category_id, userId]
      );

      if (categories.length === 0) {
        return res.status(400).json({ message: '分类不存在' });
      }
    }

    // 更新记录
    const updateFields = [];
    const updateValues = [];

    if (category_id !== undefined) {
      updateFields.push('category_id = ?');
      updateValues.push(category_id);
    }
    if (amount !== undefined) {
      updateFields.push('amount = ?');
      updateValues.push(amount);
    }
    if (date !== undefined) {
      updateFields.push('date = ?');
      updateValues.push(date);
    }
    if (note !== undefined) {
      updateFields.push('note = ?');
      updateValues.push(note);
    }

    if (updateFields.length === 0) {
      return res.status(400).json({ message: '没有要更新的字段' });
    }

    updateValues.push(recordId, userId);
    await pool.execute(
      `UPDATE records SET ${updateFields.join(', ')} WHERE id = ? AND user_id = ?`,
      updateValues
    );

    // 获取更新后的记录
    const [updatedRecord] = await pool.execute(
      `SELECT r.id, r.amount, r.date, r.note, r.category_id,
              c.name as category_name, c.type, c.icon
       FROM records r
       LEFT JOIN categories c ON r.category_id = c.id
       WHERE r.id = ?`,
      [recordId]
    );

    res.json({
      message: '记录更新成功',
      record: {
        ...updatedRecord[0],
        date: formatDateForResponse(updatedRecord[0].date)
      }
    });
  } catch (error) {
    console.error('更新账单记录错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 删除账单记录
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const recordId = req.params.id;
    const userId = req.user.userId;

    // 检查记录是否存在且属于当前用户
    const [records] = await pool.execute(
      'SELECT id FROM records WHERE id = ? AND user_id = ?',
      [recordId, userId]
    );

    if (records.length === 0) {
      return res.status(404).json({ message: '记录不存在' });
    }

    await pool.execute('DELETE FROM records WHERE id = ? AND user_id = ?', [recordId, userId]);

    res.json({ message: '记录删除成功' });
  } catch (error) {
    console.error('删除账单记录错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

module.exports = router;
