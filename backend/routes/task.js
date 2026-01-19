const express = require('express');
const router = express.Router();
const authenticateToken = require('../middleware/auth');
const pool = require('../config/database');

// 获取所有待办事项
router.get('/', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId;
    const { status } = req.query; // 可选：筛选状态

    let query = 'SELECT * FROM tasks WHERE user_id = ?';
    const params = [userId];

    if (status !== undefined) {
      query += ' AND status = ?';
      params.push(status);
    }

    query += ' ORDER BY deadline ASC, id DESC';

    const [tasks] = await pool.execute(query, params);

    res.json({ tasks });
  } catch (error) {
    console.error('获取待办事项错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 创建待办事项
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { title, deadline, priority } = req.body;
    const userId = req.user.userId;

    if (!title) {
      return res.status(400).json({ message: '任务标题不能为空' });
    }

    const [result] = await pool.execute(
      'INSERT INTO tasks (user_id, title, status, deadline, priority) VALUES (?, ?, 0, ?, ?)',
      [userId, title, deadline || null, priority || 0]
    );

    const [newTask] = await pool.execute('SELECT * FROM tasks WHERE id = ?', [result.insertId]);

    res.status(201).json({
      message: '待办事项创建成功',
      task: newTask[0]
    });
  } catch (error) {
    console.error('创建待办事项错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 更新待办事项
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const taskId = req.params.id;
    const { title, status, deadline, priority } = req.body;
    const userId = req.user.userId;

    // 检查任务是否存在且属于当前用户
    const [tasks] = await pool.execute(
      'SELECT * FROM tasks WHERE id = ? AND user_id = ?',
      [taskId, userId]
    );

    if (tasks.length === 0) {
      return res.status(404).json({ message: '任务不存在' });
    }

    // 构建更新字段
    const updateFields = [];
    const updateValues = [];

    if (title !== undefined) {
      updateFields.push('title = ?');
      updateValues.push(title);
    }
    if (status !== undefined) {
      updateFields.push('status = ?');
      updateValues.push(status);
    }
    if (deadline !== undefined) {
      updateFields.push('deadline = ?');
      updateValues.push(deadline);
    }
    if (priority !== undefined) {
      updateFields.push('priority = ?');
      updateValues.push(priority);
    }

    if (updateFields.length === 0) {
      return res.status(400).json({ message: '没有要更新的字段' });
    }

    updateValues.push(taskId, userId);
    await pool.execute(
      `UPDATE tasks SET ${updateFields.join(', ')} WHERE id = ? AND user_id = ?`,
      updateValues
    );

    const [updatedTask] = await pool.execute('SELECT * FROM tasks WHERE id = ?', [taskId]);

    res.json({
      message: '待办事项更新成功',
      task: updatedTask[0]
    });
  } catch (error) {
    console.error('更新待办事项错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 删除待办事项
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const taskId = req.params.id;
    const userId = req.user.userId;

    // 检查任务是否存在且属于当前用户
    const [tasks] = await pool.execute(
      'SELECT id FROM tasks WHERE id = ? AND user_id = ?',
      [taskId, userId]
    );

    if (tasks.length === 0) {
      return res.status(404).json({ message: '任务不存在' });
    }

    await pool.execute('DELETE FROM tasks WHERE id = ? AND user_id = ?', [taskId, userId]);

    res.json({ message: '待办事项删除成功' });
  } catch (error) {
    console.error('删除待办事项错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

module.exports = router;
