const pool = require('../config/db');

const getAllPayroll = async (req, res, next) => {
  try {
    const { employeeId, period, status } = req.query;

    // Employees see only their own records
    const effectiveEmployeeId =
      req.user.role === 'employee' ? req.user.employeeId : (employeeId || null);

    let sql = `
      SELECT p.*, CONCAT(e.first_name, ' ', e.last_name) AS employee_name, e.position
      FROM payroll p
      JOIN employees e ON e.id = p.employee_id
      WHERE 1=1
    `;
    const params = [];

    if (effectiveEmployeeId) { sql += ' AND p.employee_id = ?'; params.push(effectiveEmployeeId); }
    if (period)              { sql += ' AND p.period = ?';      params.push(period); }
    if (status)              { sql += ' AND p.status = ?';      params.push(status); }

    sql += ' ORDER BY p.processed_date DESC';

    const [rows] = await pool.query(sql, params);
    res.json(rows.map(toPayroll));
  } catch (err) {
    next(err);
  }
};

const getPayslip = async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT p.*,
              e.first_name, e.last_name, e.email, e.phone,
              e.position, e.department, e.hire_date, e.salary AS base_salary
       FROM payroll p
       JOIN employees e ON e.id = p.employee_id
       WHERE p.id = ?`,
      [req.params.id]
    );

    if (!rows.length) return res.status(404).json({ message: 'Payslip not found.' });

    const row = rows[0];
    const payslip = toPayroll(row);
    payslip.employee = {
      id:         row.employee_id,
      firstName:  row.first_name,
      lastName:   row.last_name,
      email:      row.email,
      phone:      row.phone,
      position:   row.position,
      department: row.department,
      hireDate:   row.hire_date,
      salary:     parseFloat(row.base_salary),
    };

    res.json(payslip);
  } catch (err) {
    next(err);
  }
};

const processPayroll = async (req, res, next) => {
  try {
    const { employeeId, period, basicPay, overtime, allowances, sss, philhealth, pagibig, tax } = req.body;
    if (!employeeId || !period || basicPay === undefined) {
      return res.status(400).json({ message: 'employeeId, period, and basicPay are required.' });
    }

    const numBasic      = Number(basicPay) || 0;
    const numOvertime   = Number(overtime) || 0;
    const numAllowances = Number(allowances) || 0;
    const numSss        = Number(sss) || 0;
    const numPhilhealth = Number(philhealth) || 0;
    const numPagibig    = Number(pagibig) || 0;
    const numTax        = Number(tax) || 0;

    const grossPay      = numBasic + numOvertime + numAllowances;
    const deductions    = numSss + numPhilhealth + numPagibig + numTax;
    const netPay        = grossPay - deductions;
    const processedDate = new Date().toISOString().split('T')[0];

    // Determine period_start and period_end
    let periodStart = req.body.periodStart || req.body.period_start;
    let periodEnd   = req.body.periodEnd || req.body.period_end;

    if (!periodStart || !periodEnd) {
      const now = new Date();
      const year = now.getFullYear();
      const month = String(now.getMonth() + 1).padStart(2, '0');

      if (/\b1\s*-\s*15\b/.test(period)) {
        periodStart = `${year}-${month}-01`;
        periodEnd   = `${year}-${month}-15`;
      } else if (/\b16\s*-\s*(28|29|30|31)\b/.test(period)) {
        const lastDay = new Date(year, now.getMonth() + 1, 0).getDate();
        periodStart = `${year}-${month}-16`;
        periodEnd   = `${year}-${month}-${lastDay}`;
      } else {
        periodStart = `${year}-${month}-01`;
        periodEnd   = `${year}-${month}-15`;
      }
    }

    const [result] = await pool.query(
      `INSERT INTO payroll
         (employee_id, period, period_start, period_end, basic_pay, overtime, allowances, gross_pay, sss, philhealth, pagibig, tax, deductions, net_pay, status, processed_date)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?)`,
      [
        employeeId, period,
        periodStart, periodEnd,
        numBasic, numOvertime, numAllowances, grossPay,
        numSss, numPhilhealth, numPagibig, numTax, deductions,
        netPay, processedDate,
      ]
    );

    const [rows] = await pool.query(
      `SELECT p.*, CONCAT(e.first_name, ' ', e.last_name) AS employee_name, e.position
       FROM payroll p JOIN employees e ON e.id = p.employee_id
       WHERE p.id = ?`,
      [result.insertId]
    );

    res.status(201).json(toPayroll(rows[0]));
  } catch (err) {
    next(err);
  }
};

const updatePayrollStatus = async (req, res, next) => {
  try {
    const [check] = await pool.query('SELECT id FROM payroll WHERE id = ?', [req.params.id]);
    if (!check.length) return res.status(404).json({ message: 'Payroll record not found.' });

    const newStatus = req.body.status || 'paid';
    await pool.query('UPDATE payroll SET status = ? WHERE id = ?', [newStatus, req.params.id]);

    const [rows] = await pool.query(
      `SELECT p.*, CONCAT(e.first_name, ' ', e.last_name) AS employee_name, e.position
       FROM payroll p JOIN employees e ON e.id = p.employee_id
       WHERE p.id = ?`,
      [req.params.id]
    );
    res.json(toPayroll(rows[0]));
  } catch (err) {
    next(err);
  }
};

const getPayrollSummary = async (req, res, next) => {
  try {
    const [[summary]] = await pool.query(`
      SELECT
        COALESCE(ROUND(SUM(basic_pay + overtime + allowances), 2), 0.00) AS totalGross,
        COALESCE(ROUND(SUM(sss + philhealth + pagibig + tax), 2), 0.00)  AS totalDeductions,
        COALESCE(ROUND(SUM(net_pay), 2), 0.00)                           AS totalNetPay,
        COALESCE(SUM(status = 'paid'), 0)                                AS paidCount,
        COALESCE(SUM(status = 'pending'), 0)                             AS pendingCount,
        COUNT(*)                                                         AS totalRecords
      FROM payroll
    `);
    res.json({
      totalGross: parseFloat(summary.totalGross || 0),
      totalDeductions: parseFloat(summary.totalDeductions || 0),
      totalNetPay: parseFloat(summary.totalNetPay || 0),
      paidCount: parseInt(summary.paidCount || 0, 10),
      pendingCount: parseInt(summary.pendingCount || 0, 10),
      totalRecords: parseInt(summary.totalRecords || 0, 10),
    });
  } catch (err) {
    next(err);
  }
};

// ─── Helper ──────────────────────────────────────────────────────────────────────
function toPayroll(row) {
  if (!row) return null;
  return {
    id:             row.id,
    employeeId:     row.employee_id,
    employeeName:   row.employee_name || undefined,
    position:       row.position      || undefined,
    period:         row.period,
    basicPay:       parseFloat(row.basic_pay),
    overtime:       parseFloat(row.overtime),
    allowances:     parseFloat(row.allowances),
    grossPay:       parseFloat(row.gross_pay || (parseFloat(row.basic_pay) + parseFloat(row.overtime) + parseFloat(row.allowances))),
    sss:            parseFloat(row.sss),
    philhealth:     parseFloat(row.philhealth),
    pagibig:        parseFloat(row.pagibig),
    tax:            parseFloat(row.tax),
    deductions:     parseFloat(row.deductions || (parseFloat(row.sss) + parseFloat(row.philhealth) + parseFloat(row.pagibig) + parseFloat(row.tax))),
    netPay:         parseFloat(row.net_pay),
    status:         row.status,
    processedDate:  row.processed_date,
  };
}

module.exports = { getAllPayroll, getPayslip, processPayroll, updatePayrollStatus, getPayrollSummary };
