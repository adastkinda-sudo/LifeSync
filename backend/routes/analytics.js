const express = require('express');
const router = express.Router();
const authenticateToken = require('../middleware/auth');
const pool = require('../config/database');

// 获取总览数据（今日、本月、本年支出）
router.get('/overview', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId;
    const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth() + 1;
    const day = today.getDate();

    // 今日支出
    const [todayExpenses] = await pool.execute(
      `SELECT COALESCE(SUM(amount), 0) as total
       FROM records r
       JOIN categories c ON r.category_id = c.id
       WHERE r.user_id = ? AND c.type = 1
       AND YEAR(r.date) = ? AND MONTH(r.date) = ? AND DAY(r.date) = ?`,
      [userId, year, month, day]
    );

    // 本月支出
    const [monthExpenses] = await pool.execute(
      `SELECT COALESCE(SUM(amount), 0) as total
       FROM records r
       JOIN categories c ON r.category_id = c.id
       WHERE r.user_id = ? AND c.type = 1
       AND YEAR(r.date) = ? AND MONTH(r.date) = ?`,
      [userId, year, month]
    );

    // 本年支出
    const [yearExpenses] = await pool.execute(
      `SELECT COALESCE(SUM(amount), 0) as total
       FROM records r
       JOIN categories c ON r.category_id = c.id
       WHERE r.user_id = ? AND c.type = 1
       AND YEAR(r.date) = ?`,
      [userId, year]
    );

    // 本月收入
    const [monthIncome] = await pool.execute(
      `SELECT COALESCE(SUM(amount), 0) as total
       FROM records r
       JOIN categories c ON r.category_id = c.id
       WHERE r.user_id = ? AND c.type = 2
       AND YEAR(r.date) = ? AND MONTH(r.date) = ?`,
      [userId, year, month]
    );

    res.json({
      today: parseFloat(todayExpenses[0].total),
      month: parseFloat(monthExpenses[0].total),
      year: parseFloat(yearExpenses[0].total),
      monthIncome: parseFloat(monthIncome[0].total)
    });
  } catch (error) {
    console.error('获取总览数据错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 获取本月每日消费趋势
router.get('/trend', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId;
    const { year, month } = req.query;
    const currentYear = year || new Date().getFullYear();
    const currentMonth = month || new Date().getMonth() + 1;

    // 获取该月所有日期的支出
    const [trends] = await pool.execute(
      `SELECT DAY(r.date) as day, COALESCE(SUM(amount), 0) as total
       FROM records r
       JOIN categories c ON r.category_id = c.id
       WHERE r.user_id = ? AND c.type = 1
       AND YEAR(r.date) = ? AND MONTH(r.date) = ?
       GROUP BY DAY(r.date)
       ORDER BY day ASC`,
      [userId, currentYear, currentMonth]
    );

    // 构建完整的数据（包含0支出的日期）
    const daysInMonth = new Date(currentYear, currentMonth, 0).getDate();
    const trendMap = {};
    trends.forEach(item => {
      trendMap[item.day] = parseFloat(item.total);
    });

    const result = [];
    for (let day = 1; day <= daysInMonth; day++) {
      result.push({
        day,
        amount: trendMap[day] || 0
      });
    }

    res.json({ trends: result });
  } catch (error) {
    console.error('获取趋势数据错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 获取分类占比统计
router.get('/category-stats', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId;
    const { year, month } = req.query;
    const currentYear = year || new Date().getFullYear();
    const currentMonth = month || new Date().getMonth() + 1;

    let query = `
      SELECT c.id, c.name, c.icon, COALESCE(SUM(r.amount), 0) as total
      FROM categories c
      LEFT JOIN records r ON c.id = r.category_id 
        AND r.user_id = ? 
        AND c.type = 1
        AND YEAR(r.date) = ? 
        AND MONTH(r.date) = ?
      WHERE (c.user_id = 0 OR c.user_id = ?) AND c.type = 1
      GROUP BY c.id, c.name, c.icon
      HAVING total > 0
      ORDER BY total DESC
      LIMIT 10
    `;

    const [stats] = await pool.execute(query, [userId, currentYear, currentMonth, userId]);

    const result = stats.map(item => ({
      id: item.id,
      name: item.name,
      icon: item.icon,
      amount: parseFloat(item.total)
    }));

    res.json({ stats: result });
  } catch (error) {
    console.error('获取分类统计错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 获取Top 5支出分类
router.get('/top-categories', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId;
    const { year, month } = req.query;
    const currentYear = year || new Date().getFullYear();
    const currentMonth = month || new Date().getMonth() + 1;

    const [topCategories] = await pool.execute(
      `SELECT c.name, c.icon, COALESCE(SUM(r.amount), 0) as total
       FROM categories c
       LEFT JOIN records r ON c.id = r.category_id 
         AND r.user_id = ? 
         AND c.type = 1
         AND YEAR(r.date) = ? 
         AND MONTH(r.date) = ?
       WHERE (c.user_id = 0 OR c.user_id = ?) AND c.type = 1
       GROUP BY c.id, c.name, c.icon
       HAVING total > 0
       ORDER BY total DESC
       LIMIT 5`,
      [userId, currentYear, currentMonth, userId]
    );

    const result = topCategories.map(item => ({
      name: item.name,
      icon: item.icon,
      amount: parseFloat(item.total)
    }));

    res.json({ topCategories: result });
  } catch (error) {
    console.error('获取Top分类错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

module.exports = router;
