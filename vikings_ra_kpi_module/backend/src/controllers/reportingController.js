import * as reportService from '../services/reportingService.js';
import { convertToCsv, sendCsvResponse } from '../utils/exportHelper.js';

export const reportingController = {
  async getSales(req, res, next) {
    try {
      const result = await reportService.salesSummary(req.query);
      res.json(result);
    } catch (err) {
      next(err);
    }
  },

  async getInventory(req, res, next) {
    try {
      const result = await reportService.inventorySummary();
      res.json(result);
    } catch (err) {
      next(err);
    }
  },

  async getHR(req, res, next) {
    try {
      const result = await reportService.hrSummary();
      res.json(result);
    } catch (err) {
      next(err);
    }
  },

  async getFeedback(req, res, next) {
    try {
      const result = await reportService.feedbackSummary();
      res.json(result);
    } catch (err) {
      next(err);
    }
  },

  async getFinancial(req, res, next) {
    try {
      const result = await reportService.financeSummary();
      res.json(result);
    } catch (err) {
      next(err);
    }
  },

  async getConsolidated(req, res, next) {
    try {
      const result = await reportService.consolidated();
      res.json(result);
    } catch (err) {
      next(err);
    }
  },

  async getMetrics(req, res, next) {
    try {
      const entries = await Promise.all(
        Object.entries(reportService.metrics).map(async ([key, fn]) => [key, await fn()])
      );
      const metricsObj = Object.fromEntries(entries);
      res.json(metricsObj);
    } catch (err) {
      next(err);
    }
  },

  async exportReport(req, res, next) {
    try {
      const type = req.query.type || 'sales';
      let rows = [];

      if (type === 'sales') {
        const salesData = await reportService.salesSummary(req.query);
        rows = salesData.daily || [];
      } else if (type === 'inventory') {
        const invData = await reportService.inventorySummary();
        rows = invData.items || [];
      } else {
        return res.status(400).json({ error: 'Export type must be either "sales" or "inventory"' });
      }

      const csv = convertToCsv(rows);
      sendCsvResponse(res, `${type}-report.csv`, csv);
    } catch (err) {
      next(err);
    }
  }
};

export default reportingController;
