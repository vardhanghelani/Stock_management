# Stock Management System - Database Setup

This document explains how to set up and use the MongoDB-connected Stock Management System.

## 🚀 Quick Start

1. **Start the development server:**
   ```bash
   npm run dev
   ```

2. **Access the application:**
   - Frontend: http://localhost:8080
   - API: http://localhost:8080/api

3. **Seed the database with demo data:**
   - Navigate to http://localhost:8080/seed
   - Click "Seed Database" to populate with demo data
   - Or use the API directly: `POST http://localhost:8080/api/seed`

## 📊 Demo Data

The seed function creates:

### Users
- **admin** / admin123 (Admin role)
- **manager** / manager123 (Manager role)  
- **cashier** / cashier123 (Cashier role)

### Sample Data
- 5 product categories (Beverages, Food, Household, Electronics, Clothing)
- 3 suppliers with contact information
- 8 sample products with realistic pricing and stock levels
- Sample purchases and sales transactions
- Stock adjustments
- Default system settings

## 🗄️ Database Models

### Core Models
- **User**: Authentication and role management
- **Product**: Inventory items with pricing and stock tracking
- **Category**: Product organization with hierarchical support
- **Supplier**: Vendor management with contact details
- **Purchase**: Incoming inventory transactions
- **Sale**: Customer sales transactions
- **StockAdjustment**: Manual stock corrections
- **Settings**: System configuration

### Key Features
- **Real-time stock tracking**: Stock levels update automatically with purchases and sales
- **Low stock alerts**: Products below minimum stock are highlighted
- **Comprehensive reporting**: Dashboard with key metrics and trends
- **Role-based access**: Different permissions for admin, manager, and cashier roles
- **Audit trail**: All transactions are tracked with timestamps and user attribution

## 🔧 API Endpoints

### Products
- `GET /api/products` - List all products (with filtering)
- `POST /api/products` - Create new product
- `PUT /api/products/:id` - Update product
- `DELETE /api/products/:id` - Delete product (soft delete)
- `POST /api/products/:id/adjust-stock` - Adjust stock levels

### Categories
- `GET /api/categories` - List all categories
- `GET /api/categories/tree` - Get hierarchical category tree
- `POST /api/categories` - Create new category
- `PUT /api/categories/:id` - Update category
- `DELETE /api/categories/:id` - Delete category

### Suppliers
- `GET /api/suppliers` - List all suppliers
- `POST /api/suppliers` - Create new supplier
- `PUT /api/suppliers/:id` - Update supplier
- `DELETE /api/suppliers/:id` - Delete supplier

### Purchases
- `GET /api/purchases` - List all purchases
- `POST /api/purchases` - Create new purchase (updates stock automatically)
- `PUT /api/purchases/:id` - Update purchase
- `DELETE /api/purchases/:id` - Delete purchase (reverses stock changes)

### Sales
- `GET /api/sales` - List all sales
- `POST /api/sales` - Create new sale (validates and updates stock)
- `PUT /api/sales/:id` - Update sale
- `DELETE /api/sales/:id` - Delete sale (restores stock)

### Dashboard
- `GET /api/dashboard/stats` - Get key metrics and statistics
- `GET /api/dashboard/recent-activity` - Get recent transactions

### Users
- `GET /api/users` - List all users
- `POST /api/users` - Create new user
- `POST /api/users/login` - User authentication
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

### Settings
- `GET /api/settings` - Get system settings
- `PUT /api/settings` - Update system settings

### Database Management
- `POST /api/seed` - Seed database with demo data
- `DELETE /api/seed` - Clear all data from database

## 🔐 Authentication

The system includes basic authentication with role-based access control:

- **Admin**: Full access to all features
- **Manager**: Access to most features except user management
- **Cashier**: Limited to sales and basic product viewing

## 📈 Dashboard Features

The dashboard provides:
- Total stock value calculation
- Low stock alerts
- Today's sales and profit metrics
- Sales trend charts (last 7 days)
- Recent activity feed
- Quick action buttons

## 🛠️ Development

### Database Connection
The application connects to MongoDB using the connection string:
```
mongodb+srv://Vardhan1910:VARgh%40245@vardhancluster.pny8g.mongodb.net/Stock?retryWrites=true&w=majority
```

### Environment Variables
Create a `.env` file in the root directory if you need to customize:
```
MONGODB_URI=your_mongodb_connection_string
PORT=8080
```

### Building for Production
```bash
npm run build
npm start
```

## 🧪 Testing the System

1. **Seed the database** with demo data
2. **Login** with admin/admin123
3. **Navigate to Dashboard** to see real-time metrics
4. **Create a new sale** to see stock updates
5. **Add a purchase** to increase stock levels
6. **Check low stock alerts** on the dashboard
7. **View reports** and analytics

## 🔄 Data Flow

1. **Purchases** → Increase product stock + update cost prices
2. **Sales** → Decrease product stock + validate availability
3. **Stock Adjustments** → Manual stock corrections with audit trail
4. **Dashboard** → Real-time calculations based on current data

The system maintains data consistency and provides comprehensive tracking of all inventory movements.
