const mongoose = require('mongoose')

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    slug: { type: String, required: true, unique: true, lowercase: true },
    description: { type: String, required: true, maxlength: 1000 },
    category: {
      type: String,
      required: true,
      enum: ['Fresh Produce', 'Dairy & Eggs', 'Bakery', 'Beverages', 'Snacks', 'Household'],
    },
    price: { type: Number, required: true, min: 0 },
    compareAtPrice: { type: Number, default: null, min: 0 },
    unit: { type: String, required: true, default: 'pack' },
    stock: { type: Number, required: true, default: 0, min: 0 },
    color: { type: String, default: '#22c55e' },
    imageUrl: { type: String, default: '' },
    featured: { type: Boolean, default: false },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    reviewsCount: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true },
)

productSchema.index({ name: 'text', description: 'text', category: 'text' })

module.exports = mongoose.model('Product', productSchema)
