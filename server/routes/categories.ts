import { Router } from 'express';
import { Category } from '../models/Category';

const router = Router();

// GET /api/categories - Get all categories
router.get('/', async (req, res) => {
  try {
    const categories = await Category.find({ isActive: true })
      .populate('parentId', 'name')
      .sort({ name: 1 });
    
    res.json(categories);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
});

// GET /api/categories/tree - Get categories as tree structure
router.get('/tree', async (req, res) => {
  try {
    const categories = await Category.find({ isActive: true }).sort({ name: 1 });
    
    // Build tree structure
    const categoryMap = new Map();
    const rootCategories: any[] = [];
    
    categories.forEach(cat => {
      categoryMap.set(cat._id.toString(), { ...cat.toObject(), children: [] });
    });
    
    categories.forEach(cat => {
      const categoryObj = categoryMap.get(cat._id.toString());
      if (cat.parentId) {
        const parent = categoryMap.get(cat.parentId.toString());
        if (parent) {
          parent.children.push(categoryObj);
        }
      } else {
        rootCategories.push(categoryObj);
      }
    });
    
    res.json(rootCategories);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch category tree' });
  }
});

// GET /api/categories/:id - Get single category
router.get('/:id', async (req, res) => {
  try {
    const category = await Category.findById(req.params.id)
      .populate('parentId', 'name');
    
    if (!category) {
      return res.status(404).json({ error: 'Category not found' });
    }
    
    res.json(category);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch category' });
  }
});

// POST /api/categories - Create new category
router.post('/', async (req, res) => {
  try {
    const categoryData = req.body;
    
    // Check if category name already exists
    const existingCategory = await Category.findOne({ 
      name: categoryData.name,
      isActive: true 
    });
    if (existingCategory) {
      return res.status(400).json({ error: 'Category name already exists' });
    }
    
    const category = new Category(categoryData);
    await category.save();
    
    await category.populate('parentId', 'name');
    
    res.status(201).json(category);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create category' });
  }
});

// PUT /api/categories/:id - Update category
router.put('/:id', async (req, res) => {
  try {
    const categoryData = req.body;
    
    // Check if category name already exists (excluding current category)
    if (categoryData.name) {
      const existingCategory = await Category.findOne({ 
        name: categoryData.name,
        isActive: true,
        _id: { $ne: req.params.id } 
      });
      if (existingCategory) {
        return res.status(400).json({ error: 'Category name already exists' });
      }
    }
    
    const category = await Category.findByIdAndUpdate(
      req.params.id,
      categoryData,
      { new: true, runValidators: true }
    ).populate('parentId', 'name');
    
    if (!category) {
      return res.status(404).json({ error: 'Category not found' });
    }
    
    res.json(category);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update category' });
  }
});

// DELETE /api/categories/:id - Delete category (soft delete)
router.delete('/:id', async (req, res) => {
  try {
    // Check if category has products
    const { Product } = await import('../models/Product');
    const productCount = await Product.countDocuments({ 
      categoryId: req.params.id,
      isActive: true 
    });
    
    if (productCount > 0) {
      return res.status(400).json({ 
        error: 'Cannot delete category with existing products' 
      });
    }
    
    // Check if category has subcategories
    const subcategoryCount = await Category.countDocuments({ 
      parentId: req.params.id,
      isActive: true 
    });
    
    if (subcategoryCount > 0) {
      return res.status(400).json({ 
        error: 'Cannot delete category with subcategories' 
      });
    }
    
    const category = await Category.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );
    
    if (!category) {
      return res.status(404).json({ error: 'Category not found' });
    }
    
    res.json({ message: 'Category deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete category' });
  }
});

export { router as categoryRoutes };
