require('dotenv').config()
const bcrypt = require('bcryptjs')
const connectDB = require('./config/db')
const User = require('./models/User')
const Product = require('./models/Product')
const Review = require('./models/Review')
const products = [...require('./data/products'), ...require('./data/products-extra')]

function slugify(text) {
  return text.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
}

async function seed() {
  await connectDB()

  const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@storeverse.demo'
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'change-me-before-seeding'
  let admin = await User.findOne({ email: adminEmail })
  if (!admin) {
    admin = await User.create({
      name: 'Store Admin',
      email: adminEmail,
      passwordHash: await bcrypt.hash(adminPassword, 10),
      role: 'admin',
    })
    console.log(`Admin created: ${adminEmail} / ${adminPassword}`)
  } else {
    console.log(`Admin already exists: ${adminEmail}`)
  }

  const demoEmail = 'customer@storeverse.demo'
  let customer = await User.findOne({ email: demoEmail })
  if (!customer) {
    customer = await User.create({
      name: 'Demo Customer',
      email: demoEmail,
      passwordHash: await bcrypt.hash('Customer@123', 10),
      phone: '03001234567',
      role: 'customer',
    })
    console.log(`Demo customer created: ${demoEmail} / Customer@123`)
  }

  let created = 0
  for (const item of products) {
    const slug = slugify(item.name)
    const exists = await Product.findOne({ slug })
    if (!exists) {
      await Product.create({ ...item, slug, reviewsCount: 1 })
      created += 1
    }
  }
  console.log(`Products seeded: ${created} new, ${products.length - created} already present.`)

  // One sample review per product so ratings look alive in the demo
  const all = await Product.find()
  for (const product of all) {
    const has = await Review.findOne({ product: product._id, user: customer._id })
    if (!has) {
      await Review.create({
        product: product._id,
        user: customer._id,
        userName: customer.name,
        rating: Math.round(product.rating) || 5,
        comment: 'Fresh quality and fast delivery. Ordered again this week.',
      })
    }
  }
  console.log('Sample reviews ready.')
  process.exit(0)
}

seed().catch((error) => {
  console.error('Seed failed:', error.message)
  process.exit(1)
})
