import * as reportService from '../services/reportingService.js';
import * as kpiService from '../services/kpiService.js';

export const dashboardController = {
  async getDashboard(req, res, next) {
    try {
      const [data, kpis] = await Promise.all([
        reportService.dashboard(),
        kpiService.results()
      ]);

      res.json({
        ...data,
        kpiSummary: {
          totalTracked: kpis.length,
          metCount: kpis.filter(k => k.status === 'on_target').length,
          needsAttentionCount: kpis.filter(k => k.status !== 'on_target').length
        }
      });
    } catch (err) {
      next(err);
    }
  }
};

export default dashboardController;
