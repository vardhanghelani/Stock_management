import { Router } from 'express';
import { StockAdjustment } from '../models/StockAdjustment';
import { Product } from '../models/Product';

const router = Router();

// GET /api/stock-adjustments - Get all stock adjustments
router.get('/', async (req, res) => {
  try {
    const { 
      startDate, 
      endDate, 
      productId, 
      reason, 
      page = 1, 
      limit = 50 
    } = req.query;
    
    const query: any = {};
    
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate as string);
      if (endDate) query.date.$lte = new Date(endDate as string);
    }
    
    if (productId) {
      query.productId = productId;
    }
    
    if (reason) {
      query.reason = { $regex: reason, $options: 'i' };
    }
    
    const skip = (Number(page) - 1) * Number(limit);
    
    const adjustments = await StockAdjustment.find(query)
      .populate('productId', 'name sku')
      .populate('createdBy', 'username')
      .sort({ date: -1 })
      .skip(skip)
      .limit(Number(limit));
    
    const total = await StockAdjustment.countDocuments(query);
    
    res.json({
      adjustments,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit))
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch stock adjustments' });
  }
});

// GET /api/stock-adjustments/:id - Get single stock adjustment
router.get('/:id', async (req, res) => {
  try {
    const adjustment = await StockAdjustment.findById(req.params.id)
      .populate('productId', 'name sku unit')
      .populate('createdBy', 'username');
    
    if (!adjustment) {
      return res.status(404).json({ error: 'Stock adjustment not found' });
    }
    
    res.json(adjustment);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch stock adjustment' });
  }
});

// POST /api/stock-adjustments - Create new stock adjustment
router.post('/', async (req, res) => {
  try {
    const adjustmentData = req.body;
    
    const product = await Product.findById(adjustmentData.productId);
    if (!product) {
      return res.status(400).json({ error: 'Product not found' });
    }
    
    const newStock = product.stock + adjustmentData.qtyChange;
    if (newStock < 0) {
      return res.status(400).json({ 
        error: 'Insufficient stock. Cannot reduce stock below zero.' 
      });
    }
    
    const adjustment = new StockAdjustment(adjustmentData);
    await adjustment.save();
    
    // Update product stock
    product.stock = newStock;
    await product.save();
    
    await adjustment.populate('productId', 'name sku unit');
    await adjustment.populate('createdBy', 'username');
    
    res.status(201).json(adjustment);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create stock adjustment' });
  }
});

// PUT /api/stock-adjustments/:id - Update stock adjustment
router.put('/:id', async (req, res) => {
  try {
    const adjustmentData = req.body;
    
    const existingAdjustment = await StockAdjustment.findById(req.params.id);
    if (!existingAdjustment) {
      return res.status(404).json({ error: 'Stock adjustment not found' });
    }
    
    // If qtyChange is being modified, we need to reverse the old change and apply the new one
    if (adjustmentData.qtyChange !== undefined && 
        adjustmentData.qtyChange !== existingAdjustment.qtyChange) {
      
      const product = await Product.findById(existingAdjustment.productId);
      if (!product) {
        return res.status(400).json({ error: 'Product not found' });
      }
      
      // Reverse the old adjustment
      const oldStock = product.stock - existingAdjustment.qtyChange;
      
      // Apply the new adjustment
      const newStock = oldStock + adjustmentData.qtyChange;
      if (newStock < 0) {
        return res.status(400).json({ 
          error: 'Insufficient stock. Cannot reduce stock below zero.' 
        });
      }
      
      product.stock = newStock;
      await product.save();
    }
    
    const adjustment = await StockAdjustment.findByIdAndUpdate(
      req.params.id,
      adjustmentData,
      { new: true, runValidators: true }
    ).populate('productId', 'name sku unit')
     .populate('createdBy', 'username');
    
    res.json(adjustment);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update stock adjustment' });
  }
});

// DELETE /api/stock-adjustments/:id - Delete stock adjustment
router.delete('/:id', async (req, res) => {
  try {
    const adjustment = await StockAdjustment.findById(req.params.id);
    if (!adjustment) {
      return res.status(404).json({ error: 'Stock adjustment not found' });
    }
    
    // Reverse the stock adjustment
    const product = await Product.findById(adjustment.productId);
    if (product) {
      product.stock = product.stock - adjustment.qtyChange;
      await product.save();
    }
    
    await StockAdjustment.findByIdAndDelete(req.params.id);
    
    res.json({ message: 'Stock adjustment deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete stock adjustment' });
  }
});

export { router as stockAdjustmentRoutes };
