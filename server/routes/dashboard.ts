import { Router } from 'express';
import { Product } from '../models/Product';
import { Sale } from '../models/Sale';
import { Purchase } from '../models/Purchase';
import { StockAdjustment } from '../models/StockAdjustment';

const router = Router();

// GET /api/dashboard/stats - Get dashboard statistics
router.get('/stats', async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    // Get total stock value
    const products = await Product.find({ isActive: true });
    const totalStockValue = products.reduce((sum, product) => {
      return sum + (product.stock * product.costPrice);
    }, 0);
    
    // Get low stock count
    const lowStockCount = products.filter(product => 
      product.stock <= (product.minStock || 0)
    ).length;
    
    // Get today's sales
    const todaySales = await Sale.find({
      date: { $gte: today, $lt: tomorrow },
      status: 'completed'
    });
    
    const todaysSalesTotal = todaySales.reduce((sum, sale) => sum + sale.total, 0);
    
    // Get today's profit
    const todayProfit = todaySales.reduce((sum, sale) => {
      const costTotal = sale.items.reduce((itemSum, item) => {
        const product = products.find(p => p._id.toString() === item.productId.toString());
        return itemSum + (item.qty * (product?.costPrice || 0));
      }, 0);
      return sum + (sale.total - costTotal);
    }, 0);
    
    // Get sales trend (last 7 days)
    const sevenDaysAgo = new Date(today);
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    const salesTrend = await Sale.aggregate([
      {
        $match: {
          date: { $gte: sevenDaysAgo, $lt: tomorrow },
          status: 'completed'
        }
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$date' }
          },
          totalSales: { $sum: '$total' }
        }
      },
      {
        $sort: { _id: 1 }
      }
    ]);
    
    // Get low stock products
    const lowStockProducts = await Product.find({
      isActive: true,
      $expr: { $lte: ['$stock', '$minStock'] }
    })
    .populate('categoryId', 'name')
    .select('name sku stock minStock')
    .limit(10);
    
    res.json({
      totalStockValue,
      lowStockCount,
      todaysSales: todaysSalesTotal,
      profitToday: todayProfit,
      salesTrend,
      lowStockProducts
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch dashboard stats' });
  }
});

// GET /api/dashboard/recent-activity - Get recent activity
router.get('/recent-activity', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit as string) || 20;
    
    // Get recent sales
    const recentSales = await Sale.find({ status: 'completed' })
      .populate('createdBy', 'username')
      .populate('items.productId', 'name sku')
      .sort({ date: -1 })
      .limit(limit / 2);
    
    // Get recent purchases
    const recentPurchases = await Purchase.find({ status: 'completed' })
      .populate('supplierId', 'name')
      .populate('createdBy', 'username')
      .populate('items.productId', 'name sku')
      .sort({ date: -1 })
      .limit(limit / 2);
    
    // Get recent stock adjustments
    const recentAdjustments = await StockAdjustment.find()
      .populate('productId', 'name sku')
      .populate('createdBy', 'username')
      .sort({ date: -1 })
      .limit(limit / 2);
    
    // Combine and sort all activities
    const activities = [
      ...recentSales.map(sale => ({
        type: 'sale',
        id: sale._id,
        date: sale.date,
        description: `Sale ${sale.saleNumber} - ${sale.total.toFixed(2)}`,
        user: sale.createdBy,
        details: sale.items.map(item => item.productId.name).join(', ')
      })),
      ...recentPurchases.map(purchase => ({
        type: 'purchase',
        id: purchase._id,
        date: purchase.date,
        description: `Purchase ${purchase.purchaseNumber} - ${purchase.total.toFixed(2)}`,
        user: purchase.createdBy,
        details: purchase.items.map(item => item.productId.name).join(', ')
      })),
      ...recentAdjustments.map(adjustment => ({
        type: 'adjustment',
        id: adjustment._id,
        date: adjustment.date,
        description: `Stock adjustment - ${adjustment.qtyChange > 0 ? '+' : ''}${adjustment.qtyChange}`,
        user: adjustment.createdBy,
        details: `${adjustment.productId.name} (${adjustment.reason})`
      }))
    ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
     .slice(0, limit);
    
    res.json(activities);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch recent activity' });
  }
});

export { router as dashboardRoutes };
