import { Router } from 'express';
import { Sale } from '../models/Sale';
import { Product } from '../models/Product';

const router = Router();

// GET /api/sales - Get all sales
router.get('/', async (req, res) => {
  try {
    const { 
      startDate, 
      endDate, 
      customer, 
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
    
    if (customer) {
      query.customer = { $regex: customer, $options: 'i' };
    }
    
    if (status) {
      query.status = status;
    }
    
    const skip = (Number(page) - 1) * Number(limit);
    
    const sales = await Sale.find(query)
      .populate('createdBy', 'username')
      .populate('items.productId', 'name sku')
      .sort({ date: -1 })
      .skip(skip)
      .limit(Number(limit));
    
    const total = await Sale.countDocuments(query);
    
    res.json({
      sales,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit))
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch sales' });
  }
});

// GET /api/sales/:id - Get single sale
router.get('/:id', async (req, res) => {
  try {
    const sale = await Sale.findById(req.params.id)
      .populate('createdBy', 'username')
      .populate('items.productId', 'name sku unit');
    
    if (!sale) {
      return res.status(404).json({ error: 'Sale not found' });
    }
    
    res.json(sale);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch sale' });
  }
});

// POST /api/sales - Create new sale
router.post('/', async (req, res) => {
  try {
    const saleData = req.body;
    
    // Generate sale number if not provided
    if (!saleData.saleNumber) {
      const count = await Sale.countDocuments();
      saleData.saleNumber = `INV-${String(count + 1).padStart(6, '0')}`;
    }
    
    // Validate stock availability
    for (const item of saleData.items) {
      const product = await Product.findById(item.productId);
      if (!product) {
        return res.status(400).json({ error: `Product not found: ${item.productId}` });
      }
      if (product.stock < item.qty) {
        return res.status(400).json({ 
          error: `Insufficient stock for ${product.name}. Available: ${product.stock}, Required: ${item.qty}` 
        });
      }
    }
    
    // Calculate totals
    let subtotal = 0;
    saleData.items.forEach((item: any) => {
      item.total = item.qty * item.price - (item.discount || 0);
      subtotal += item.total;
    });
    
    saleData.subtotal = subtotal;
    saleData.taxAmount = (subtotal * (saleData.taxRate || 0)) / 100;
    saleData.total = subtotal + saleData.taxAmount - (saleData.discount || 0);
    
    const sale = new Sale(saleData);
    await sale.save();
    
    // Update product stock
    for (const item of sale.items) {
      await Product.findByIdAndUpdate(item.productId, {
        $inc: { stock: -item.qty }
      });
    }
    
    await sale.populate('createdBy', 'username');
    await sale.populate('items.productId', 'name sku');
    
    res.status(201).json(sale);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create sale' });
  }
});

// PUT /api/sales/:id - Update sale
router.put('/:id', async (req, res) => {
  try {
    const saleData = req.body;
    
    const existingSale = await Sale.findById(req.params.id);
    if (!existingSale) {
      return res.status(404).json({ error: 'Sale not found' });
    }
    
    // If status is being changed to refunded, restore stock
    if (saleData.status === 'refunded' && existingSale.status !== 'refunded') {
      for (const item of existingSale.items) {
        await Product.findByIdAndUpdate(item.productId, {
          $inc: { stock: item.qty }
        });
      }
    }
    
    // Calculate totals
    let subtotal = 0;
    saleData.items.forEach((item: any) => {
      item.total = item.qty * item.price - (item.discount || 0);
      subtotal += item.total;
    });
    
    saleData.subtotal = subtotal;
    saleData.taxAmount = (subtotal * (saleData.taxRate || 0)) / 100;
    saleData.total = subtotal + saleData.taxAmount - (saleData.discount || 0);
    
    const sale = await Sale.findByIdAndUpdate(
      req.params.id,
      saleData,
      { new: true, runValidators: true }
    ).populate('createdBy', 'username')
     .populate('items.productId', 'name sku');
    
    res.json(sale);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update sale' });
  }
});

// DELETE /api/sales/:id - Delete sale
router.delete('/:id', async (req, res) => {
  try {
    const sale = await Sale.findById(req.params.id);
    if (!sale) {
      return res.status(404).json({ error: 'Sale not found' });
    }
    
    // If sale was completed, restore stock
    if (sale.status === 'completed') {
      for (const item of sale.items) {
        await Product.findByIdAndUpdate(item.productId, {
          $inc: { stock: item.qty }
        });
      }
    }
    
    await Sale.findByIdAndDelete(req.params.id);
    
    res.json({ message: 'Sale deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete sale' });
  }
});

export { router as saleRoutes };
