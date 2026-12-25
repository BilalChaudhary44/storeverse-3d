const mongoose = require('mongoose')

const orderItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    name: { type: String, required: true },
    price: { type: Number, required: true },
    unit: { type: String, default: 'pack' },
    color: { type: String, default: '#22c55e' },
    quantity: { type: Number, required: true, min: 1 },
  },
  { _id: false },
)

const orderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    trackingId: { type: String, required: true, unique: true },
    items: { type: [orderItemSchema], required: true },
    shippingAddress: {
      fullName: { type: String, required: true },
      phone: { type: String, required: true },
      city: { type: String, required: true },
      address: { type: String, required: true },
    },
    paymentMethod: { type: String, enum: ['cod', 'simulated-card'], required: true },
    paymentStatus: { type: String, enum: ['pending', 'paid-simulated', 'paid'], default: 'pending' },
    orderStatus: {
      type: String,
      enum: ['Placed', 'Confirmed', 'Packed', 'Out for delivery', 'Delivered', 'Cancelled'],
      default: 'Placed',
    },
    subtotal: { type: Number, required: true },
    deliveryFee: { type: Number, required: true },
    total: { type: Number, required: true },
  },
  { timestamps: true },
)

module.exports = mongoose.model('Order', orderSchema)
