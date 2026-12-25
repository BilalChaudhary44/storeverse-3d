/*
 * Smart Label data — AR-style product intelligence shown on the product page
 * (freshness, nutrition highlights, benefits and recipe ideas).
 * Deterministic per category so the demo needs no paid AI/nutrition API.
 */
const LABELS = {
  'Fresh Produce': {
    freshness: 98,
    calories: '52 kcal / 100g',
    highlights: ['Vitamin Rich', 'Farm Fresh', 'No Preservatives'],
    benefits: ['Checked this morning', 'Naturally ripened', 'Rich in fibre'],
    recipes: [
      { name: 'Fresh Fruit Salad', detail: 'Chopped fruit · Mint · Lemon' },
      { name: 'Morning Smoothie', detail: 'Fruit · Yogurt · Honey' },
    ],
  },
  'Dairy & Eggs': {
    freshness: 96,
    calories: '103 kcal / glass',
    highlights: ['Calcium Rich', 'High Protein', '100% Natural'],
    benefits: ['Pasteurized & sealed', 'Strong bones support', 'Daily energy'],
    recipes: [
      { name: 'Cappuccino', detail: 'Espresso · Steamed Milk · Foam' },
      { name: 'Fluffy Pancakes', detail: 'Flour · Milk · Eggs · Maple Syrup' },
    ],
  },
  Bakery: {
    freshness: 97,
    calories: '265 kcal / serving',
    highlights: ['Baked Today', 'Golden Crust', 'No Artificial Colours'],
    benefits: ['Baked in-store daily', 'Soft & fluffy texture', 'Best served warm'],
    recipes: [
      { name: 'Classic French Toast', detail: 'Bread · Egg · Cinnamon' },
      { name: 'Club Sandwich', detail: 'Toast · Egg · Cheese · Salad' },
    ],
  },
  Beverages: {
    freshness: 95,
    calories: '45 kcal / 100ml',
    highlights: ['Vitamin C', 'No Added Sugar', 'Serve Chilled'],
    benefits: ['Hydration boost', 'Natural flavour', 'Family size options'],
    recipes: [
      { name: 'Citrus Cooler', detail: 'Juice · Soda · Mint · Ice' },
      { name: 'Breakfast Combo', detail: 'Juice · Toast · Eggs' },
    ],
  },
  Snacks: {
    freshness: 94,
    calories: '150 kcal / serving',
    highlights: ['Crispy & Light', 'Party Favourite', 'Sealed Fresh'],
    benefits: ['Perfect tea-time partner', 'Shareable pack', 'Quality checked'],
    recipes: [
      { name: 'Movie Night Bowl', detail: 'Chips · Nuts · Chocolate' },
      { name: 'Trail Mix Jar', detail: 'Nuts · Raisins · Seeds' },
    ],
  },
  Household: {
    freshness: 99,
    calories: 'Home Essential',
    highlights: ['Deep Clean', 'Family Pack', 'Value Size'],
    benefits: ['Tough on stains', 'Gentle on hands', 'Long-lasting supply'],
    recipes: [
      { name: 'Weekly Home Reset', detail: 'Kitchen · Laundry · Floors' },
      { name: 'Guest-Ready Home', detail: 'Clean · Fresh · Organized' },
    ],
  },
}

export function smartLabelFor(product) {
  return LABELS[product.category] || LABELS['Fresh Produce']
}
