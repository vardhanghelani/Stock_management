import { Router } from 'express';
import { Supplier } from '../models/Supplier';

const router = Router();

// GET /api/suppliers - Get all suppliers
router.get('/', async (req, res) => {
  try {
    const { search, page = 1, limit = 50 } = req.query;
    
    const query: any = { isActive: true };
    
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { contactPerson: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }
    
    const skip = (Number(page) - 1) * Number(limit);
    
    const suppliers = await Supplier.find(query)
      .sort({ name: 1 })
      .skip(skip)
      .limit(Number(limit));
    
    const total = await Supplier.countDocuments(query);
    
    res.json({
      suppliers,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit))
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch suppliers' });
  }
});

// GET /api/suppliers/:id - Get single supplier
router.get('/:id', async (req, res) => {
  try {
    const supplier = await Supplier.findById(req.params.id);
    
    if (!supplier) {
      return res.status(404).json({ error: 'Supplier not found' });
    }
    
    res.json(supplier);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch supplier' });
  }
});

// POST /api/suppliers - Create new supplier
router.post('/', async (req, res) => {
  try {
    const supplierData = req.body;
    
    // Check if supplier name already exists
    const existingSupplier = await Supplier.findOne({ 
      name: supplierData.name,
      isActive: true 
    });
    if (existingSupplier) {
      return res.status(400).json({ error: 'Supplier name already exists' });
    }
    
    const supplier = new Supplier(supplierData);
    await supplier.save();
    
    res.status(201).json(supplier);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create supplier' });
  }
});

// PUT /api/suppliers/:id - Update supplier
router.put('/:id', async (req, res) => {
  try {
    const supplierData = req.body;
    
    // Check if supplier name already exists (excluding current supplier)
    if (supplierData.name) {
      const existingSupplier = await Supplier.findOne({ 
        name: supplierData.name,
        isActive: true,
        _id: { $ne: req.params.id } 
      });
      if (existingSupplier) {
        return res.status(400).json({ error: 'Supplier name already exists' });
      }
    }
    
    const supplier = await Supplier.findByIdAndUpdate(
      req.params.id,
      supplierData,
      { new: true, runValidators: true }
    );
    
    if (!supplier) {
      return res.status(404).json({ error: 'Supplier not found' });
    }
    
    res.json(supplier);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update supplier' });
  }
});

// DELETE /api/suppliers/:id - Delete supplier (soft delete)
router.delete('/:id', async (req, res) => {
  try {
    // Check if supplier has products
    const { Product } = await import('../models/Product');
    const productCount = await Product.countDocuments({ 
      supplierId: req.params.id,
      isActive: true 
    });
    
    if (productCount > 0) {
      return res.status(400).json({ 
        error: 'Cannot delete supplier with existing products' 
      });
    }
    
    const supplier = await Supplier.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );
    
    if (!supplier) {
      return res.status(404).json({ error: 'Supplier not found' });
    }
    
    res.json({ message: 'Supplier deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete supplier' });
  }
});

export { router as supplierRoutes };
