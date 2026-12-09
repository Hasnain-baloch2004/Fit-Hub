import mongoose from 'mongoose';
import { ORDER_ITEM_STATUS } from '../config/constants.js';

/**
 * One order can contain products from several sellers. Each item keeps its own
 * fulfilment status so every seller manages only their part of the order.
 * Product name/price/image are copied in so the order never changes afterwards.
 */
const orderItemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  seller: { type: mongoose.Schema.Types.ObjectId, ref: 'Seller', required: true },
  name: { type: String, required: true },
  image: { type: String, default: '' },
  price: { type: Number, required: true },
  quantity: { type: Number, required: true, min: 1 },
  status: { type: String, enum: ORDER_ITEM_STATUS, default: 'pending' },
});

const orderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    items: { type: [orderItemSchema], validate: (v) => v.length > 0 },
    subtotal: { type: Number, required: true },
    discount: { type: Number, default: 0 },
    total: { type: Number, required: true },
    couponCode: { type: String, default: '' },
    shippingAddress: {
      fullName: { type: String, required: true },
      phone: { type: String, required: true },
      address: { type: String, required: true },
      city: { type: String, required: true },
    },
    paymentMethod: { type: String, enum: ['cod'], default: 'cod' },
    status: {
      type: String,
      enum: ['pending', 'processing', 'shipped', 'delivered', 'cancelled'],
      default: 'pending',
    },
  },
  { timestamps: true },
);

orderSchema.index({ 'items.seller': 1, createdAt: -1 });

/** Derives the overall order status from its items' statuses. */
function deriveStatus(items) {
  const active = items.filter((i) => i.status !== 'cancelled');
  if (active.length === 0) return 'cancelled';
  if (active.every((i) => i.status === 'delivered')) return 'delivered';
  if (active.every((i) => i.status !== 'pending')) return 'shipped';
  if (active.some((i) => i.status !== 'pending')) return 'processing';
  return 'pending';
}

orderSchema.pre('save', function syncStatus() {
  this.status = deriveStatus(this.items);
});

export const Order = mongoose.model('Order', orderSchema);
