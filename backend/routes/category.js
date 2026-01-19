const express = require('express');
const router = express.Router();
const authenticateToken = require('../middleware/auth');
const pool = require('../config/database');

// 获取所有分类（系统默认 + 用户自定义）
router.get('/', authenticateToken, async (req, res) => {
  try {
    const [categories] = await pool.execute(
      `SELECT id, name, type, icon, user_id 
       FROM categories 
       WHERE user_id = 0 OR user_id = ? 
       ORDER BY user_id ASC, type ASC, id ASC`,
      [req.user.userId]
    );

    res.json({ categories });
  } catch (error) {
    console.error('获取分类错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 创建自定义分类
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { name, type, icon } = req.body;

    if (!name || !type) {
      return res.status(400).json({ message: '分类名称和类型不能为空' });
    }

    // 检查是否已存在同名分类
    const [existing] = await pool.execute(
      'SELECT id FROM categories WHERE name = ? AND user_id = ?',
      [name, req.user.userId]
    );

    if (existing.length > 0) {
      return res.status(400).json({ message: '该分类已存在' });
    }

    const [result] = await pool.execute(
      'INSERT INTO categories (user_id, name, type, icon) VALUES (?, ?, ?, ?)',
      [req.user.userId, name, type, icon || 'default']
    );

    res.status(201).json({
      message: '分类创建成功',
      category: {
        id: result.insertId,
        name,
        type,
        icon: icon || 'default',
        user_id: req.user.userId
      }
    });
  } catch (error) {
    console.error('创建分类错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 删除自定义分类
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const categoryId = req.params.id;

    // 检查分类是否属于当前用户
    const [categories] = await pool.execute(
      'SELECT user_id FROM categories WHERE id = ?',
      [categoryId]
    );

    if (categories.length === 0) {
      return res.status(404).json({ message: '分类不存在' });
    }

    if (categories[0].user_id === 0) {
      return res.status(403).json({ message: '不能删除系统默认分类' });
    }

    if (categories[0].user_id !== req.user.userId) {
      return res.status(403).json({ message: '无权删除此分类' });
    }

    await pool.execute('DELETE FROM categories WHERE id = ?', [categoryId]);

    res.json({ message: '分类删除成功' });
  } catch (error) {
    console.error('删除分类错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

module.exports = router;
