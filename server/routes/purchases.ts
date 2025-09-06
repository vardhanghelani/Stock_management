import { Router } from 'express';
import { Purchase } from '../models/Purchase';
import { Product } from '../models/Product';

const router = Router();

// GET /api/purchases - Get all purchases
router.get('/', async (req, res) => {
  try {
    const { 
      startDate, 
      endDate, 
      supplier, 
      status, 
      page = 1, 
      limit = 50 
    } = req.query;
    
    const query: any = {};
    
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate as string);
      if (endDate) query.date.$lte = new Date(endDate as string);
    }
    
    if (supplier) {
      query.supplierId = supplier;
    }
    
    if (status) {
      query.status = status;
    }
    
    const skip = (Number(page) - 1) * Number(limit);
    
    const purchases = await Purchase.find(query)
      .populate('supplierId', 'name')
      .populate('createdBy', 'username')
      .populate('items.productId', 'name sku')
      .sort({ date: -1 })
      .skip(skip)
      .limit(Number(limit));
    
    const total = await Purchase.countDocuments(query);
    
    res.json({
      purchases,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit))
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch purchases' });
  }
});

// GET /api/purchases/:id - Get single purchase
router.get('/:id', async (req, res) => {
  try {
    const purchase = await Purchase.findById(req.params.id)
      .populate('supplierId', 'name contactPerson phone email')
      .populate('createdBy', 'username')
      .populate('items.productId', 'name sku unit');
    
    if (!purchase) {
      return res.status(404).json({ error: 'Purchase not found' });
    }
    
    res.json(purchase);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch purchase' });
  }
});

// POST /api/purchases - Create new purchase
router.post('/', async (req, res) => {
  try {
    const purchaseData = req.body;
    
    // Generate purchase number if not provided
    if (!purchaseData.purchaseNumber) {
      const count = await Purchase.countDocuments();
      purchaseData.purchaseNumber = `PO-${String(count + 1).padStart(6, '0')}`;
    }
    
    // Calculate totals
    let subtotal = 0;
    purchaseData.items.forEach((item: any) => {
      item.total = item.qty * item.cost;
      subtotal += item.total;
    });
    
    purchaseData.subtotal = subtotal;
    purchaseData.taxAmount = (subtotal * (purchaseData.taxRate || 0)) / 100;
    purchaseData.total = subtotal + purchaseData.taxAmount - (purchaseData.discount || 0);
    
    const purchase = new Purchase(purchaseData);
    await purchase.save();
    
    // Update product stock and cost prices
    for (const item of purchase.items) {
      await Product.findByIdAndUpdate(item.productId, {
        $inc: { stock: item.qty },
        costPrice: item.cost
      });
    }
    
    await purchase.populate('supplierId', 'name');
    await purchase.populate('createdBy', 'username');
    await purchase.populate('items.productId', 'name sku');
    
    res.status(201).json(purchase);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create purchase' });
  }
});

// PUT /api/purchases/:id - Update purchase
router.put('/:id', async (req, res) => {
  try {
    const purchaseData = req.body;
    
    const existingPurchase = await Purchase.findById(req.params.id);
    if (!existingPurchase) {
      return res.status(404).json({ error: 'Purchase not found' });
    }
    
    // If status is being changed to completed, update stock
    if (purchaseData.status === 'completed' && existingPurchase.status !== 'completed') {
      for (const item of purchaseData.items) {
        await Product.findByIdAndUpdate(item.productId, {
          $inc: { stock: item.qty },
          costPrice: item.cost
        });
      }
    }
    
    // Calculate totals
    let subtotal = 0;
    purchaseData.items.forEach((item: any) => {
      item.total = item.qty * item.cost;
      subtotal += item.total;
    });
    
    purchaseData.subtotal = subtotal;
    purchaseData.taxAmount = (subtotal * (purchaseData.taxRate || 0)) / 100;
    purchaseData.total = subtotal + purchaseData.taxAmount - (purchaseData.discount || 0);
    
    const purchase = await Purchase.findByIdAndUpdate(
      req.params.id,
      purchaseData,
      { new: true, runValidators: true }
    ).populate('supplierId', 'name')
     .populate('createdBy', 'username')
     .populate('items.productId', 'name sku');
    
    res.json(purchase);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update purchase' });
  }
});

// DELETE /api/purchases/:id - Delete purchase
router.delete('/:id', async (req, res) => {
  try {
    const purchase = await Purchase.findById(req.params.id);
    if (!purchase) {
      return res.status(404).json({ error: 'Purchase not found' });
    }
    
    // If purchase was completed, reverse stock changes
    if (purchase.status === 'completed') {
      for (const item of purchase.items) {
        await Product.findByIdAndUpdate(item.productId, {
          $inc: { stock: -item.qty }
        });
      }
    }
    
    await Purchase.findByIdAndDelete(req.params.id);
    
    res.json({ message: 'Purchase deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete purchase' });
  }
});

export { router as purchaseRoutes };
