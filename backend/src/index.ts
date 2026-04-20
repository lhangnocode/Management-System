import express from 'express';  
import cors from 'cors';  
import dotenv from 'dotenv';  
import { PrismaClient } from '@prisma/client';  
const prisma = new PrismaClient();  
dotenv.config();  
const app = express();  
app.use(cors());  
app.use(express.json());  
const PORT = process.env.PORT || 5000;  

app.get('/', (req, res) => {
  res.send('🌟 API HQTCSDL Project is running!');
});

app.get('/api/customers', async (req, res) => { 
  try { 
    const customers = await prisma.customers.findMany({ take: 10 }); 
    res.json(customers); 
  } catch (error) { 
    res.status(500).json({ error: 'Internal Server Error' }); 
  } 
});

// Test API: Get top 20 latest orders with customer details
app.get('/api/orders', async (req, res) => { 
  try { 
    const orders = await prisma.orders.findMany({ 
      take: 20,
      orderBy: { orderDate: 'desc' },
      include: {
        customers: {
          select: {
            customerName: true
          }
        }
      }
    }); 
    res.json(orders); 
  } catch (error) { 
    res.status(500).json({ error: 'Internal Server Error' }); 
  } 
});

// API Mới: Dashboard Statistics (Thống kê cho Data Dashboard)
app.get('/api/dashboard/stats', async (req, res) => {
  try {
    const totalCustomers = await prisma.customers.count();
    const totalOrders = await prisma.orders.count();
    
    // Tính tổng doanh thu (sum of payment amount)
    const revenueObj = await prisma.payments.aggregate({
      _sum: { amount: true }
    });
    const totalRevenue = Number(revenueObj._sum.amount) || 0;

    // Đếm trạng thái đơn hàng để vẽ biểu đồ
    const ordersByStatusRaw = await prisma.orders.groupBy({
      by: ['status'],
      _count: { orderNumber: true }
    });
    
    const ordersByStatus = ordersByStatusRaw.map(item => ({
      name: item.status,
      value: item._count.orderNumber
    }));

    res.json({
      totalCustomers,
      totalOrders,
      totalRevenue,
      ordersByStatus
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// API Quản lý Sản phẩm (Chức năng tìm kiếm, đánh trang, lọc theo danh mục)
app.get('/api/products', async (req, res) => {
  try {
    const { search, productLine, page = '1', limit = '20' } = req.query;
    
    // Tạo cấu trúc query động
    const whereClause: any = {};
    
    if (search && typeof search === 'string') {
      whereClause.OR = [
        { productName: { contains: search } },
        { productCode: { contains: search } },
        { productVendor: { contains: search } }
      ];
    }

    if (productLine && typeof productLine === 'string' && productLine !== 'All') {
      whereClause.productLine = productLine;
    }

    const pageNumber = parseInt(page as string);
    const limitNumber = parseInt(limit as string);

    // SQL Tự động phân trang và lọc qua Prisma
    const [products, totalCount] = await Promise.all([
      prisma.products.findMany({
        where: whereClause,
        skip: (pageNumber - 1) * limitNumber,
        take: limitNumber,
        orderBy: { quantityInStock: 'asc' }, // Sắp xếp sản phẩm sắp hết hàng lên trước
      }),
      prisma.products.count({ where: whereClause })
    ]);

    res.json({
      data: products,
      total: totalCount,
      page: pageNumber,
      limit: limitNumber,
      totalPages: Math.ceil(totalCount / limitNumber)
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// Lấy danh sách Product Lines để làm bộ lọc Dropdown
app.get('/api/product-lines', async (req, res) => {
  try {
    const lines = await prisma.productlines.findMany({
      select: { productLine: true }
    });
    res.json(lines.map(l => l.productLine));
  } catch (error) {
     res.status(500).json({ error: 'Internal Server Error' });
  }
});

app.get('/api/dashboard/pivot-data', async (req, res) => {
  try {
     const data = await prisma.orderdetails.findMany({
       take: 500, // láº¥y máº«u 500 records cho bÃ¡o cÃ¡o Ä‘á»ƒ khÃ´ng quÃ¡ táº£i
       include: {
         orders: true,
         products: true
       }
     });

     const formatted = data.map(o => ({
       'Product': o.products.productName,
       'Category': o.products.productLine,
       'Status': o.orders.status,
       'Year': new Date(o.orders.orderDate).getFullYear(),
       'Quantity': o.quantityOrdered,
       'Price': Number(o.priceEach),
       'Total': Number(o.quantityOrdered * o.priceEach)
     }));

     res.json(formatted);
  } catch (error) {
     res.status(500).json({ error: 'Internal Server Error', details: error.message });
  }
});

app.listen(PORT, () => { console.log(`Server is running on port ${PORT}`); }); 
