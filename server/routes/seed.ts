import { Router } from 'express';
import { User } from '../models/User';
import { Category } from '../models/Category';
import { Supplier } from '../models/Supplier';
import { Product } from '../models/Product';
import { Purchase } from '../models/Purchase';
import { Sale } from '../models/Sale';
import { StockAdjustment } from '../models/StockAdjustment';
import { Settings } from '../models/Settings';
import bcrypt from 'bcryptjs';

const router = Router();

// POST /api/seed - Seed database with demo data
router.post('/', async (req, res) => {
  try {
    // Clear existing data
    await User.deleteMany({});
    await Category.deleteMany({});
    await Supplier.deleteMany({});
    await Product.deleteMany({});
    await Purchase.deleteMany({});
    await Sale.deleteMany({});
    await StockAdjustment.deleteMany({});
    await Settings.deleteMany({});
    
    // Create default admin user
    const hashedPassword = await bcrypt.hash('admin123', 10);
    const adminUser = new User({
      username: 'admin',
      email: 'admin@stock.com',
      password: hashedPassword,
      role: 'admin'
    });
    await adminUser.save();
    
    // Create demo users
    const managerPassword = await bcrypt.hash('manager123', 10);
    const cashierPassword = await bcrypt.hash('cashier123', 10);
    
    const manager = new User({
      username: 'manager',
      email: 'manager@stock.com',
      password: managerPassword,
      role: 'manager'
    });
    await manager.save();
    
    const cashier = new User({
      username: 'cashier',
      email: 'cashier@stock.com',
      password: cashierPassword,
      role: 'cashier'
    });
    await cashier.save();
    
    // Create categories
    const categories = [
      { name: 'Beverages', description: 'Drinks and beverages' },
      { name: 'Food', description: 'Food items and snacks' },
      { name: 'Household', description: 'Household items and cleaning supplies' },
      { name: 'Electronics', description: 'Electronic devices and accessories' },
      { name: 'Clothing', description: 'Apparel and accessories' }
    ];
    
    const createdCategories = [];
    for (const cat of categories) {
      const category = new Category(cat);
      await category.save();
      createdCategories.push(category);
    }
    
    // Create suppliers
    const suppliers = [
      {
        name: 'General Supplier Co.',
        contactPerson: 'John Smith',
        phone: '+1-555-0101',
        email: 'john@generalsupplier.com',
        address: '123 Business St, City, State 12345',
        paymentTerms: 'Net 30'
      },
      {
        name: 'Food Distributors Inc.',
        contactPerson: 'Sarah Johnson',
        phone: '+1-555-0102',
        email: 'sarah@fooddist.com',
        address: '456 Food Ave, City, State 12345',
        paymentTerms: 'Net 15'
      },
      {
        name: 'Electronics Wholesale',
        contactPerson: 'Mike Chen',
        phone: '+1-555-0103',
        email: 'mike@electronics.com',
        address: '789 Tech Blvd, City, State 12345',
        paymentTerms: 'Net 45'
      }
    ];
    
    const createdSuppliers = [];
    for (const sup of suppliers) {
      const supplier = new Supplier(sup);
      await supplier.save();
      createdSuppliers.push(supplier);
    }
    
    // Create products
    const products = [
      {
        name: 'Apple Juice 1L',
        sku: 'SKU-001',
        barcode: '1234567890123',
        description: 'Fresh apple juice, 1 liter bottle',
        categoryId: createdCategories[0]._id,
        supplierId: createdSuppliers[1]._id,
        unit: 'ltr',
        costPrice: 1.20,
        sellPrice: 2.50,
        stock: 25,
        minStock: 10
      },
      {
        name: 'Rice 5kg',
        sku: 'SKU-002',
        barcode: '1234567890124',
        description: 'Premium basmati rice, 5kg bag',
        categoryId: createdCategories[1]._id,
        supplierId: createdSuppliers[1]._id,
        unit: 'kg',
        costPrice: 4.50,
        sellPrice: 7.00,
        stock: 15,
        minStock: 8
      },
      {
        name: 'Soap Bar',
        sku: 'SKU-003',
        barcode: '1234567890125',
        description: 'Antibacterial soap bar',
        categoryId: createdCategories[2]._id,
        supplierId: createdSuppliers[0]._id,
        unit: 'pcs',
        costPrice: 0.30,
        sellPrice: 0.80,
        stock: 50,
        minStock: 12
      },
      {
        name: 'Milk 500ml',
        sku: 'SKU-004',
        barcode: '1234567890126',
        description: 'Fresh whole milk, 500ml carton',
        categoryId: createdCategories[0]._id,
        supplierId: createdSuppliers[1]._id,
        unit: 'ltr',
        costPrice: 0.40,
        sellPrice: 1.00,
        stock: 30,
        minStock: 10
      },
      {
        name: 'Smartphone Case',
        sku: 'SKU-005',
        barcode: '1234567890127',
        description: 'Protective case for smartphones',
        categoryId: createdCategories[3]._id,
        supplierId: createdSuppliers[2]._id,
        unit: 'pcs',
        costPrice: 5.00,
        sellPrice: 12.00,
        stock: 20,
        minStock: 5
      },
      {
        name: 'Cotton T-Shirt',
        sku: 'SKU-006',
        barcode: '1234567890128',
        description: '100% cotton t-shirt, various sizes',
        categoryId: createdCategories[4]._id,
        supplierId: createdSuppliers[0]._id,
        unit: 'pcs',
        costPrice: 8.00,
        sellPrice: 18.00,
        stock: 40,
        minStock: 10
      },
      {
        name: 'Energy Drink',
        sku: 'SKU-007',
        barcode: '1234567890129',
        description: 'Energy drink, 250ml can',
        categoryId: createdCategories[0]._id,
        supplierId: createdSuppliers[1]._id,
        unit: 'pcs',
        costPrice: 1.50,
        sellPrice: 3.00,
        stock: 8,
        minStock: 15
      },
      {
        name: 'Cereal Box',
        sku: 'SKU-008',
        barcode: '1234567890130',
        description: 'Breakfast cereal, 500g box',
        categoryId: createdCategories[1]._id,
        supplierId: createdSuppliers[1]._id,
        unit: 'box',
        costPrice: 2.80,
        sellPrice: 4.50,
        stock: 6,
        minStock: 8
      }
    ];
    
    const createdProducts = [];
    for (const prod of products) {
      const product = new Product(prod);
      await product.save();
      createdProducts.push(product);
    }
    
    // Create sample purchases
    const purchases = [
      {
        purchaseNumber: 'PO-000001',
        date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 days ago
        supplierId: createdSuppliers[1]._id,
        items: [
          {
            productId: createdProducts[0]._id,
            qty: 50,
            cost: 1.20,
            total: 60.00
          },
          {
            productId: createdProducts[1]._id,
            qty: 20,
            cost: 4.50,
            total: 90.00
          }
        ],
        subtotal: 150.00,
        taxRate: 5,
        taxAmount: 7.50,
        discount: 0,
        total: 157.50,
        status: 'completed',
        createdBy: adminUser._id
      },
      {
        purchaseNumber: 'PO-000002',
        date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
        supplierId: createdSuppliers[0]._id,
        items: [
          {
            productId: createdProducts[2]._id,
            qty: 100,
            cost: 0.30,
            total: 30.00
          },
          {
            productId: createdProducts[5]._id,
            qty: 50,
            cost: 8.00,
            total: 400.00
          }
        ],
        subtotal: 430.00,
        taxRate: 5,
        taxAmount: 21.50,
        discount: 10.00,
        total: 441.50,
        status: 'completed',
        createdBy: manager._id
      }
    ];
    
    for (const purchase of purchases) {
      const newPurchase = new Purchase(purchase);
      await newPurchase.save();
    }
    
    // Create sample sales
    const sales = [
      {
        saleNumber: 'INV-000001',
        date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
        items: [
          {
            productId: createdProducts[0]._id,
            qty: 5,
            price: 2.50,
            total: 12.50
          },
          {
            productId: createdProducts[3]._id,
            qty: 3,
            price: 1.00,
            total: 3.00
          }
        ],
        subtotal: 15.50,
        taxRate: 5,
        taxAmount: 0.78,
        discount: 0,
        total: 16.28,
        customer: 'John Doe',
        paymentMethod: 'cash',
        status: 'completed',
        createdBy: cashier._id
      },
      {
        saleNumber: 'INV-000002',
        date: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
        items: [
          {
            productId: createdProducts[1]._id,
            qty: 2,
            price: 7.00,
            total: 14.00
          },
          {
            productId: createdProducts[2]._id,
            qty: 4,
            price: 0.80,
            total: 3.20
          }
        ],
        subtotal: 17.20,
        taxRate: 5,
        taxAmount: 0.86,
        discount: 1.00,
        total: 17.06,
        customer: 'Jane Smith',
        paymentMethod: 'card',
        status: 'completed',
        createdBy: cashier._id
      }
    ];
    
    for (const sale of sales) {
      const newSale = new Sale(sale);
      await newSale.save();
    }
    
    // Create sample stock adjustments
    const adjustments = [
      {
        date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
        productId: createdProducts[6]._id,
        qtyChange: -2,
        reason: 'Damaged goods',
        createdBy: manager._id
      },
      {
        date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        productId: createdProducts[7]._id,
        qtyChange: 5,
        reason: 'Found in back storage',
        createdBy: adminUser._id
      }
    ];
    
    for (const adjustment of adjustments) {
      const newAdjustment = new StockAdjustment(adjustment);
      await newAdjustment.save();
    }
    
    // Create default settings
    const settings = new Settings({
      companyName: 'Stock Management System',
      currency: '$',
      defaultTaxRate: 5,
      lowStockThreshold: 10,
      autoGenerateBarcode: false,
      barcodePrefix: 'SKU',
      invoicePrefix: 'INV',
      purchasePrefix: 'PO',
      companyAddress: '123 Business Street, City, State 12345',
      companyPhone: '+1-555-0123',
      companyEmail: 'info@stockmanagement.com'
    });
    await settings.save();
    
    res.json({
      message: 'Database seeded successfully with demo data',
      data: {
        users: 3,
        categories: createdCategories.length,
        suppliers: createdSuppliers.length,
        products: createdProducts.length,
        purchases: purchases.length,
        sales: sales.length,
        adjustments: adjustments.length
      }
    });
  } catch (error) {
    console.error('Seeding error:', error);
    res.status(500).json({ error: 'Failed to seed database' });
  }
});

// DELETE /api/seed - Clear all data
router.delete('/', async (req, res) => {
  try {
    await User.deleteMany({});
    await Category.deleteMany({});
    await Supplier.deleteMany({});
    await Product.deleteMany({});
    await Purchase.deleteMany({});
    await Sale.deleteMany({});
    await StockAdjustment.deleteMany({});
    await Settings.deleteMany({});
    
    res.json({ message: 'All data cleared successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to clear data' });
  }
});

export { router as seedRoutes };
