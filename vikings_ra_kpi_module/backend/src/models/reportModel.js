import pool from '../config/db.js';
import { sales as mockSales, inventory as mockInventory, hr as mockHR, feedback as mockFeedback, finance as mockFinance } from '../data/mock.js';

function fallbackSales(query = {}) {
  let filtered = [...mockSales];
  if (query.from) {
    filtered = filtered.filter(s => s.date >= query.from);
  }
  if (query.to) {
    filtered = filtered.filter(s => s.date <= query.to);
  }
  if (query.category) {
    filtered = filtered.filter(s => s.category.toLowerCase() === query.category.toLowerCase());
  }

  const totalSales = filtered.reduce((acc, curr) => acc + curr.amount, 0);
  const totalOrders = filtered.reduce((acc, curr) => acc + curr.orders, 0);

  return {
    currency: 'PHP',
    totalSales,
    totalOrders,
    averageOrderValue: totalOrders > 0 ? Number((totalSales / totalOrders).toFixed(2)) : 0,
    daily: filtered,
    source: 'demo'
  };
}

function fallbackInventory() {
  const lowStock = mockInventory.filter(item => item.quantity < item.reorderPoint);
  return {
    items: mockInventory,
    lowStock,
    totalItems: mockInventory.length,
    lowStockCount: lowStock.length,
    source: 'demo'
  };
}

export const reportModel = {
  async findSales(query = {}) {
    try {
      const conditions = ["s.status = 'Completed'"];
      const params = [];

      if (query.from) {
        conditions.push("DATE(s.created_at) >= ?");
        params.push(query.from);
      }
      if (query.to) {
        conditions.push("DATE(s.created_at) <= ?");
        params.push(query.to);
      }
      if (query.category) {
        conditions.push("LOWER(COALESCE(m.category, 'General')) = LOWER(?)");
        params.push(query.category);
      }

      const whereClause = "WHERE " + conditions.join(" AND ");

      const [items] = await pool.query(
        `SELECT 
          DATE_FORMAT(s.created_at, '%Y-%m-%d') AS date,
          COALESCE(m.category, 'Grill') AS category,
          si.item_name AS item,
          CAST(SUM(si.quantity) AS UNSIGNED) AS orders,
          CAST(SUM(si.line_total) AS DOUBLE) AS amount
        FROM sale_items si
        JOIN sales s ON si.sale_id = s.id
        LEFT JOIN menu_items m ON si.menu_item_id = m.id
        ${whereClause}
        GROUP BY date, category, si.item_name
        ORDER BY date ASC, amount DESC`,
        params
      );

      // If category filter is active, aggregate from the filtered items
      let totalSales = 0;
      let totalOrders = 0;

      if (query.category) {
        totalSales = items.reduce((acc, curr) => acc + curr.amount, 0);
        totalOrders = items.reduce((acc, curr) => acc + curr.orders, 0);
      } else {
        const totalConditions = ["status = 'Completed'"];
        const totalParams = [];
        if (query.from) {
          totalConditions.push("DATE(created_at) >= ?");
          totalParams.push(query.from);
        }
        if (query.to) {
          totalConditions.push("DATE(created_at) <= ?");
          totalParams.push(query.to);
        }
        const [salesTotals] = await pool.query(
          `SELECT 
            CAST(COALESCE(SUM(total_amount), 0) AS DOUBLE) AS totalSales,
            COUNT(*) AS totalOrders
          FROM sales
          WHERE ${totalConditions.join(" AND ")}`,
          totalParams
        );
        totalSales = Number(salesTotals[0]?.totalSales || 0);
        totalOrders = Number(salesTotals[0]?.totalOrders || 0);
      }

      const averageOrderValue = totalOrders > 0 ? Number((totalSales / totalOrders).toFixed(2)) : 0;

      return {
        currency: 'PHP',
        totalSales,
        totalOrders,
        averageOrderValue,
        daily: items,
        source: 'database'
      };
    } catch (err) {
      console.warn('Live MySQL findSales error, falling back to mock:', err.message);
      return fallbackSales(query);
    }
  },

  async findInventory() {
    try {
      const [rows] = await pool.query(
        `SELECT 
          id,
          name AS item,
          CAST(quantity_on_hand AS DOUBLE) AS quantity,
          CAST(reorder_level AS DOUBLE) AS reorderPoint,
          unit
        FROM inventory_items
        WHERE is_active = 1
        ORDER BY name ASC`
      );

      const items = rows.map(r => ({
        id: r.id,
        item: r.item,
        quantity: r.quantity,
        reorderPoint: r.reorderPoint,
        unit: r.unit
      }));

      const lowStock = items.filter(i => i.quantity <= i.reorderPoint);

      return {
        items,
        lowStock,
        totalItems: items.length,
        lowStockCount: lowStock.length,
        source: 'database'
      };
    } catch (err) {
      console.warn('Live MySQL findInventory error, falling back to mock:', err.message);
      return fallbackInventory();
    }
  },

  async findHR() {
    try {
      const [empRows] = await pool.query("SELECT COUNT(*) AS totalStaff FROM employees WHERE status = 'active'");
      const totalStaff = Number(empRows[0]?.totalStaff || 0);

      // Attendance records for today (or most recent shift date recorded)
      const [todayRecords] = await pool.query(
        "SELECT status, COUNT(*) as cnt FROM attendance WHERE date = CURDATE() GROUP BY status"
      );

      let records = todayRecords;
      if (records.length === 0) {
        const [recentDateRow] = await pool.query("SELECT MAX(date) as maxDate FROM attendance");
        const maxDate = recentDateRow[0]?.maxDate;
        if (maxDate) {
          const [recentRecords] = await pool.query(
            "SELECT status, COUNT(*) as cnt FROM attendance WHERE date = ? GROUP BY status",
            [maxDate]
          );
          records = recentRecords;
        }
      }

      let presentToday = 0;
      let absentToday = 0;
      for (const r of records) {
        if (r.status === 'present' || r.status === 'late' || r.status === 'half-day') {
          presentToday += Number(r.cnt);
        } else if (r.status === 'absent') {
          absentToday += Number(r.cnt);
        }
      }

      if (totalStaff > presentToday && absentToday === 0) {
        absentToday = Math.max(0, totalStaff - presentToday);
      }

      const attendanceRate = totalStaff > 0 ? Number(((presentToday / totalStaff) * 100).toFixed(1)) : 100;

      return {
        totalStaff,
        presentToday,
        absentToday,
        attendanceRate,
        source: 'database'
      };
    } catch (err) {
      console.warn('Live MySQL findHR error, falling back to mock:', err.message);
      return { ...mockHR, source: 'demo' };
    }
  },

  async findFeedback() {
    try {
      const [rows] = await pool.query(
        `SELECT 
          CAST(COALESCE(AVG(rating), 0) AS DOUBLE) AS avgRating,
          COUNT(*) AS totalResponses,
          CAST(COALESCE(SUM(CASE WHEN rating >= 4 THEN 1 ELSE 0 END), 0) AS UNSIGNED) AS positive,
          CAST(COALESCE(SUM(CASE WHEN rating = 3 THEN 1 ELSE 0 END), 0) AS UNSIGNED) AS neutral,
          CAST(COALESCE(SUM(CASE WHEN rating <= 2 THEN 1 ELSE 0 END), 0) AS UNSIGNED) AS negative
        FROM feedback`
      );

      const r = rows[0] || {};
      const averageRating = Number((r.avgRating || 0).toFixed(1));
      const totalResponses = Number(r.totalResponses || 0);
      const positive = Number(r.positive || 0);
      const neutral = Number(r.neutral || 0);
      const negative = Number(r.negative || 0);

      return {
        averageRating,
        totalResponses,
        positive,
        neutral,
        negative,
        source: 'database'
      };
    } catch (err) {
      console.warn('Live MySQL findFeedback error, falling back to mock:', err.message);
      return { ...mockFeedback, source: 'demo' };
    }
  },

  async findFinancial() {
    try {
      const [salesRow] = await pool.query(
        "SELECT CAST(COALESCE(SUM(total_amount), 0) AS DOUBLE) AS revenue FROM sales WHERE status = 'Completed'"
      );
      const revenue = Number(salesRow[0]?.revenue || 0);

      const [poRow] = await pool.query(
        "SELECT CAST(COALESCE(SUM(quantity * unit_cost), 0) AS DOUBLE) AS poCost FROM purchase_order_items"
      );
      const poCost = Number(poRow[0]?.poCost || 0);

      const [payrollRow] = await pool.query(
        "SELECT CAST(COALESCE(SUM(gross_pay), 0) AS DOUBLE) AS payrollCost FROM payroll"
      );
      const payrollCost = Number(payrollRow[0]?.payrollCost || 0);

      const expenses = poCost + payrollCost;
      const netIncome = revenue - expenses;

      return {
        revenue,
        expenses,
        netIncome,
        currency: 'PHP',
        source: 'database'
      };
    } catch (err) {
      console.warn('Live MySQL findFinancial error, falling back to mock:', err.message);
      return { ...mockFinance, source: 'demo' };
    }
  }
};

export default reportModel;
