const express = require('express')
const Order = require('../models/Order')
const Product = require('../models/Product')
const { protect, adminOnly } = require('../middleware/auth')

const router = express.Router()
const FREE_DELIVERY_ABOVE = 3000
const DELIVERY_FEE = 250

function makeTrackingId() {
  return `SV-${Date.now().toString(36).toUpperCase()}${Math.floor(Math.random() * 90 + 10)}`
}

// POST /api/orders — Cash on Delivery or simulated card payment only (zero-budget rule)
router.post('/', protect, async (req, res) => {
  try {
    const { items, shippingAddress, paymentMethod } = req.body || {}
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Your cart is empty.' })
    }
    if (!['cod', 'simulated-card'].includes(paymentMethod)) {
      return res.status(400).json({ message: 'Choose Cash on Delivery or simulated card payment.' })
    }
    const { fullName, phone, city, address } = shippingAddress || {}
    if (!fullName || !/^0\d{10}$/.test(phone || '') || !city || !address || address.trim().length < 10) {
      return res.status(400).json({ message: 'Enter your name, a valid mobile number (03xxxxxxxxx), city and full address.' })
    }

    const orderItems = []
    let subtotal = 0
    for (const item of items) {
      const product = await Product.findById(item.productId)
      if (!product) return res.status(404).json({ message: 'One product in your cart no longer exists.' })
      const quantity = Math.max(1, Math.min(20, Number(item.quantity) || 1))
      if (product.stock < quantity) {
        return res.status(400).json({ message: `Only ${product.stock} left in stock for ${product.name}.` })
      }
      orderItems.push({
        product: product._id,
        name: product.name,
        price: product.price,
        unit: product.unit,
        color: product.color,
        quantity,
      })
      subtotal += product.price * quantity
    }

    const deliveryFee = subtotal >= FREE_DELIVERY_ABOVE ? 0 : DELIVERY_FEE
    const order = await Order.create({
      user: req.user._id,
      trackingId: makeTrackingId(),
      items: orderItems,
      shippingAddress: { fullName, phone, city, address },
      paymentMethod,
      paymentStatus: paymentMethod === 'simulated-card' ? 'paid-simulated' : 'pending',
      subtotal,
      deliveryFee,
      total: subtotal + deliveryFee,
    })

    // Reduce stock after the order is safely stored
    await Promise.all(
      orderItems.map((item) =>
        Product.findByIdAndUpdate(item.product, { $inc: { stock: -item.quantity } }),
      ),
    )

    return res.status(201).json({ order })
  } catch (error) {
    return res.status(500).json({ message: 'Could not place your order. Please try again.' })
  }
})

router.get('/my', protect, async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 })
  return res.json({ orders })
})

// Public tracking by tracking ID + phone (no account needed to check status)
router.get('/track/:trackingId', async (req, res) => {
  const phone = req.query.phone || ''
  const order = await Order.findOne({ trackingId: req.params.trackingId.toUpperCase() })
  if (!order || order.shippingAddress.phone !== phone) {
    return res.status(404).json({ message: 'No order found for this tracking ID and mobile number.' })
  }
  return res.json({
    order: {
      trackingId: order.trackingId,
      orderStatus: order.orderStatus,
      paymentMethod: order.paymentMethod,
      paymentStatus: order.paymentStatus,
      items: order.items,
      total: order.total,
      city: order.shippingAddress.city,
      createdAt: order.createdAt,
    },
  })
})

router.get('/', protect, adminOnly, async (req, res) => {
  const orders = await Order.find().sort({ createdAt: -1 }).populate('user', 'name email')
  return res.json({ orders })
})

router.put('/:id/status', protect, adminOnly, async (req, res) => {
  const allowed = ['Placed', 'Confirmed', 'Packed', 'Out for delivery', 'Delivered', 'Cancelled']
  if (!allowed.includes(req.body.orderStatus)) {
    return res.status(400).json({ message: 'Invalid order status.' })
  }
  const order = await Order.findByIdAndUpdate(
    req.params.id,
    {
      orderStatus: req.body.orderStatus,
      ...(req.body.orderStatus === 'Delivered' ? { paymentStatus: 'paid' } : {}),
    },
    { new: true },
  )
  if (!order) return res.status(404).json({ message: 'Order not found.' })
  return res.json({ order })
})

module.exports = router
