const express = require('express')
const Product = require('../models/Product')
const Review = require('../models/Review')
const { protect, adminOnly } = require('../middleware/auth')

const router = express.Router()

function slugify(text) {
  return text.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
}

// GET /api/products?search=&category=&sort=price-asc|price-desc|rating|name&featured=true
router.get('/', async (req, res) => {
  try {
    const { search = '', category = '', sort = 'featured', featured = '' } = req.query
    const filter = {}
    if (category && category !== 'All') filter.category = category
    if (featured === 'true') filter.featured = true
    if (search.trim()) {
      const pattern = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i')
      filter.$or = [{ name: pattern }, { description: pattern }, { category: pattern }]
    }
    const sortMap = {
      'price-asc': { price: 1 },
      'price-desc': { price: -1 },
      rating: { rating: -1 },
      name: { name: 1 },
      featured: { featured: -1, rating: -1 },
    }
    const products = await Product.find(filter).sort(sortMap[sort] || sortMap.featured)
    return res.json({ products })
  } catch (error) {
    return res.status(500).json({ message: 'Could not load products.' })
  }
})

router.get('/:slug', async (req, res) => {
  try {
    const product = await Product.findOne({ slug: req.params.slug })
    if (!product) return res.status(404).json({ message: 'Product not found.' })
    const reviews = await Review.find({ product: product._id }).sort({ createdAt: -1 }).limit(20)
    const related = await Product.find({ category: product.category, _id: { $ne: product._id } }).limit(4)
    return res.json({ product, reviews, related })
  } catch (error) {
    return res.status(500).json({ message: 'Could not load this product.' })
  }
})

router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const body = { ...req.body }
    if (!body.name || !body.category || body.price == null) {
      return res.status(400).json({ message: 'Name, category and price are required.' })
    }
    body.slug = slugify(body.name)
    const clash = await Product.findOne({ slug: body.slug })
    if (clash) body.slug = `${body.slug}-${Date.now().toString(36)}`
    const product = await Product.create(body)
    return res.status(201).json({ product })
  } catch (error) {
    return res.status(400).json({ message: error.message || 'Could not create product.' })
  }
})

router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const body = { ...req.body }
    delete body.slug
    delete body.rating
    delete body.reviewsCount
    const product = await Product.findByIdAndUpdate(req.params.id, body, {
      new: true,
      runValidators: true,
    })
    if (!product) return res.status(404).json({ message: 'Product not found.' })
    return res.json({ product })
  } catch (error) {
    return res.status(400).json({ message: error.message || 'Could not update product.' })
  }
})

router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id)
    if (!product) return res.status(404).json({ message: 'Product not found.' })
    await Review.deleteMany({ product: product._id })
    return res.json({ message: 'Product deleted.' })
  } catch (error) {
    return res.status(500).json({ message: 'Could not delete product.' })
  }
})

// POST /api/products/:id/reviews
router.post('/:id/reviews', protect, async (req, res) => {
  try {
    const { rating, comment } = req.body || {}
    if (!rating || rating < 1 || rating > 5) return res.status(400).json({ message: 'Please choose a rating from 1 to 5.' })
    if (!comment || comment.trim().length < 3) return res.status(400).json({ message: 'Please write a short review.' })
    const product = await Product.findById(req.params.id)
    if (!product) return res.status(404).json({ message: 'Product not found.' })

    const existing = await Review.findOne({ product: product._id, user: req.user._id })
    if (existing) {
      existing.rating = rating
      existing.comment = comment.trim()
      await existing.save()
    } else {
      await Review.create({
        product: product._id,
        user: req.user._id,
        userName: req.user.name,
        rating,
        comment: comment.trim(),
      })
    }
    const all = await Review.find({ product: product._id })
    product.reviewsCount = all.length
    product.rating = Math.round((all.reduce((sum, r) => sum + r.rating, 0) / all.length) * 10) / 10
    await product.save()
    const reviews = await Review.find({ product: product._id }).sort({ createdAt: -1 }).limit(20)
    return res.status(201).json({ product, reviews })
  } catch (error) {
    return res.status(500).json({ message: 'Could not save your review.' })
  }
})

module.exports = router
