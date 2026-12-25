const express = require('express')
const Product = require('../models/Product')
const Order = require('../models/Order')
const User = require('../models/User')
const { protect, adminOnly } = require('../middleware/auth')

const router = express.Router()

router.get('/stats', protect, adminOnly, async (req, res) => {
  const [products, orders, customers] = await Promise.all([
    Product.countDocuments(),
    Order.find(),
    User.countDocuments({ role: 'customer' }),
  ])
  const revenue = orders
    .filter((order) => order.orderStatus !== 'Cancelled')
    .reduce((sum, order) => sum + order.total, 0)
  const lowStock = await Product.find({ stock: { $lte: 10 } }).sort({ stock: 1 }).limit(8)
  const byStatus = {}
  for (const order of orders) byStatus[order.orderStatus] = (byStatus[order.orderStatus] || 0) + 1
  return res.json({
    stats: {
      products,
      orders: orders.length,
      customers,
      revenue,
      byStatus,
      lowStock: lowStock.map((p) => ({ id: p._id, name: p.name, stock: p.stock })),
    },
  })
})

module.exports = router
