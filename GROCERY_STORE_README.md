# 🛒 GroceryStore - Professional Inventory Management System

A complete, production-ready grocery store management system with a beautiful white and green theme, perfect for day-to-day operations in any grocery store.

## ✨ Features

### 🎨 **Professional Design**
- Clean white and green theme optimized for grocery stores
- Modern, intuitive interface
- Responsive design for all devices
- Professional color scheme that's easy on the eyes

### 📊 **Real-time Dashboard**
- Live stock value calculations
- Low stock alerts with visual indicators
- Daily sales and profit tracking
- Interactive sales trend charts
- Quick action buttons for common tasks

### 🗄️ **Complete Inventory Management**
- Product catalog with SKU, barcode, and pricing
- Category management with hierarchical structure
- Supplier management with contact details
- Real-time stock tracking
- Low stock alerts and reorder levels

### 💰 **Sales & Purchase Management**
- Point-of-sale system with invoice generation
- Purchase order management
- Automatic stock updates
- Tax calculations and discounts
- Multiple payment methods (Cash, Card, UPI, Credit)

### 👥 **User Management**
- Role-based access control (Admin, Manager, Cashier)
- Secure authentication
- User activity tracking
- Permission-based feature access

### 📈 **Reporting & Analytics**
- Sales reports and trends
- Profit analysis
- Stock movement reports
- Low stock reports
- Export functionality

## 🚀 Quick Start

### 1. **Start the Application**
```bash
npm run dev
```

### 2. **Access the Application**
- **Frontend**: http://localhost:8080
- **API**: http://localhost:8080/api

### 3. **Seed Demo Data**
- Go to http://localhost:8080/seed
- Click "Seed Database" to populate with realistic grocery store data

### 4. **Login**
- **Admin**: admin / admin123 (Full access)
- **Manager**: manager / manager123 (Management access)
- **Cashier**: cashier / cashier123 (Sales access)

## 🛍️ Demo Data Included

### **Products (8 items)**
- Apple Juice 1L - $2.50
- Rice 5kg - $7.00
- Soap Bar - $0.80
- Milk 500ml - $1.00
- Smartphone Case - $12.00
- Cotton T-Shirt - $18.00
- Energy Drink - $3.00
- Cereal Box - $4.50

### **Categories (5)**
- Beverages
- Food
- Household
- Electronics
- Clothing

### **Suppliers (3)**
- General Supplier Co.
- Food Distributors Inc.
- Electronics Wholesale

### **Sample Transactions**
- Recent sales with real customer data
- Purchase orders with supplier details
- Stock adjustments and movements

## 🎯 Perfect for Real Grocery Stores

### **Daily Operations**
- ✅ Point-of-sale transactions
- ✅ Inventory receiving
- ✅ Stock adjustments
- ✅ Customer management
- ✅ Supplier management

### **Business Intelligence**
- ✅ Real-time sales tracking
- ✅ Profit margin analysis
- ✅ Low stock alerts
- ✅ Sales trend analysis
- ✅ Performance metrics

### **Professional Features**
- ✅ Barcode support
- ✅ Tax calculations
- ✅ Multiple payment methods
- ✅ Invoice generation
- ✅ Role-based permissions

## 🗄️ Database Schema

### **Core Models**
- **Products**: SKU, name, pricing, stock levels, categories
- **Categories**: Hierarchical product organization
- **Suppliers**: Vendor management with contact details
- **Users**: Authentication and role management
- **Sales**: Customer transactions with items and payments
- **Purchases**: Supplier orders with stock updates
- **Stock Adjustments**: Manual stock corrections
- **Settings**: System configuration

## 🔧 API Endpoints

### **Products**
- `GET /api/products` - List products with filtering
- `POST /api/products` - Create new product
- `PUT /api/products/:id` - Update product
- `DELETE /api/products/:id` - Delete product
- `POST /api/products/:id/adjust-stock` - Adjust stock

### **Sales**
- `GET /api/sales` - List sales with filtering
- `POST /api/sales` - Create new sale
- `PUT /api/sales/:id` - Update sale
- `DELETE /api/sales/:id` - Delete sale

### **Purchases**
- `GET /api/purchases` - List purchases
- `POST /api/purchases` - Create purchase order
- `PUT /api/purchases/:id` - Update purchase
- `DELETE /api/purchases/:id` - Delete purchase

### **Dashboard**
- `GET /api/dashboard/stats` - Get key metrics
- `GET /api/dashboard/recent-activity` - Get recent activity

### **Database Management**
- `POST /api/seed` - Seed with demo data
- `DELETE /api/seed` - Clear all data

## 🎨 Theme & Design

### **Color Palette**
- **Primary Green**: #16a34a (Professional grocery green)
- **Background**: Clean white (#ffffff)
- **Accent**: Light green (#f0fdf4)
- **Text**: Dark green (#14532d)
- **Success**: Green tones
- **Warning**: Yellow tones
- **Danger**: Red tones

### **UI Components**
- Modern card-based layout
- Rounded corners and subtle shadows
- Smooth hover animations
- Professional typography
- Intuitive iconography

## 📱 Responsive Design

- **Desktop**: Full-featured dashboard with charts
- **Tablet**: Optimized layout for touch
- **Mobile**: Streamlined interface for quick access

## 🔐 Security Features

- Password hashing with bcrypt
- Role-based access control
- Input validation and sanitization
- CORS protection
- Secure API endpoints

## 🚀 Production Ready

### **Performance**
- Optimized database queries
- Efficient indexing
- Caching strategies
- Fast API responses

### **Scalability**
- MongoDB for horizontal scaling
- Modular architecture
- RESTful API design
- Component-based frontend

### **Deployment**
- Docker support
- Environment configuration
- Production build optimization
- Health check endpoints

## 📊 Business Benefits

### **For Store Owners**
- Real-time business insights
- Automated inventory management
- Reduced manual errors
- Better customer service
- Increased profitability

### **For Staff**
- Easy-to-use interface
- Quick transaction processing
- Clear stock alerts
- Streamlined workflows
- Role-appropriate access

### **For Customers**
- Faster checkout process
- Accurate pricing
- Better product availability
- Professional service
- Receipt management

## 🛠️ Technical Stack

- **Frontend**: React 18 + TypeScript + TailwindCSS
- **Backend**: Node.js + Express + TypeScript
- **Database**: MongoDB with Mongoose
- **Authentication**: bcrypt + JWT
- **Charts**: Recharts
- **UI Components**: Radix UI + TailwindCSS
- **Icons**: Lucide React

## 📈 Future Enhancements

- Barcode scanning integration
- Mobile app development
- Advanced reporting
- Multi-location support
- Customer loyalty programs
- Integration with payment gateways
- Automated reordering
- Advanced analytics

---

**Ready to transform your grocery store operations!** 🛒✨

This system is designed to be immediately usable in any grocery store environment, with professional features and a clean, intuitive interface that your staff will love to use every day.
