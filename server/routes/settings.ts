import { Router } from 'express';
import { Settings } from '../models/Settings';

const router = Router();

// GET /api/settings - Get settings
router.get('/', async (req, res) => {
  try {
    let settings = await Settings.findOne();
    
    if (!settings) {
      // Create default settings if none exist
      settings = new Settings({
        companyName: 'Stock Management System',
        currency: '$',
        defaultTaxRate: 0,
        lowStockThreshold: 10,
        autoGenerateBarcode: false,
        barcodePrefix: 'SKU',
        invoicePrefix: 'INV',
        purchasePrefix: 'PO'
      });
      await settings.save();
    }
    
    res.json(settings);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch settings' });
  }
});

// PUT /api/settings - Update settings
router.put('/', async (req, res) => {
  try {
    const settingsData = req.body;
    
    let settings = await Settings.findOne();
    
    if (!settings) {
      settings = new Settings(settingsData);
    } else {
      Object.assign(settings, settingsData);
    }
    
    await settings.save();
    
    res.json(settings);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update settings' });
  }
});

export { router as settingsRoutes };
