import reportModel from '../models/reportModel.js';

export async function salesSummary(query = {}) {
  return await reportModel.findSales(query);
}

export async function inventorySummary() {
  return await reportModel.findInventory();
}

export async function hrSummary() {
  return await reportModel.findHR();
}

export async function feedbackSummary() {
  return await reportModel.findFeedback();
}

export async function financeSummary() {
  return await reportModel.findFinancial();
}

export async function dashboard() {
  const [sales, inventory, hr, feedback, finance] = await Promise.all([
    salesSummary(),
    inventorySummary(),
    hrSummary(),
    feedbackSummary(),
    financeSummary()
  ]);

  return {
    sales,
    inventory,
    hr,
    feedback,
    finance,
    source: sales.source || 'database'
  };
}

export async function consolidated() {
  return await dashboard();
}

export const metrics = {
  total_sales: async () => (await salesSummary()).totalSales,
  net_income: async () => (await financeSummary()).netIncome,
  attendance_rate: async () => (await hrSummary()).attendanceRate,
  average_rating: async () => (await feedbackSummary()).averageRating,
  low_stock_items: async () => (await inventorySummary()).lowStock.length
};

export default {
  salesSummary,
  inventorySummary,
  hrSummary,
  feedbackSummary,
  financeSummary,
  dashboard,
  consolidated,
  metrics
};
