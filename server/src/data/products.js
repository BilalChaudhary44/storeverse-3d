// Initial catalogue. Prices are sample PKR prices for the university demonstration.
// Colors drive the 3D shelf visuals and product card art — no paid assets needed.
const products = [
  // Fresh Produce
  { name: 'Fresh Red Apples',
    imageUrl: '/products/fresh-red-apples.jpg', category: 'Fresh Produce', price: 450, compareAtPrice: 550, unit: 'kg', stock: 80, color: '#dc2626', featured: true, rating: 4.8, description: 'Crisp, sweet red apples picked for daily freshness. Perfect for lunchboxes, salads and juices.' },
  { name: 'Bananas (Dozen)',
    imageUrl: '/products/bananas-dozen.jpg', category: 'Fresh Produce', price: 220, compareAtPrice: 260, unit: 'dozen', stock: 120, color: '#facc15', featured: true, rating: 4.7, description: 'Naturally ripened bananas, rich in potassium and energy. A dozen fresh pieces in every bunch.' },
  { name: 'Oranges (Kinnow)',
    imageUrl: '/products/kinnow-oranges.jpg', category: 'Fresh Produce', price: 380, compareAtPrice: null, unit: 'kg', stock: 95, color: '#f97316', featured: false, rating: 4.6, description: 'Juicy seasonal kinnow oranges full of vitamin C. Great for fresh juice at home.' },
  { name: 'Fresh Tomatoes',
    imageUrl: '/products/fresh-tomatoes.jpg', category: 'Fresh Produce', price: 180, compareAtPrice: 220, unit: 'kg', stock: 140, color: '#ef4444', featured: false, rating: 4.5, description: 'Firm, ripe tomatoes for curries, salads and sauces. Sourced fresh every morning.' },
  { name: 'Green Grapes',
    imageUrl: '/products/green-grapes.jpg', category: 'Fresh Produce', price: 520, compareAtPrice: 600, unit: 'kg', stock: 60, color: '#84cc16', featured: true, rating: 4.9, description: 'Sweet seedless green grapes, chilled and ready to eat. A premium healthy snack.' },
  { name: 'Fresh Carrots',
    imageUrl: '/products/fresh-carrots.jpg', category: 'Fresh Produce', price: 150, compareAtPrice: null, unit: 'kg', stock: 110, color: '#fb923c', featured: false, rating: 4.4, description: 'Crunchy orange carrots, ideal for juices, halwa and everyday cooking.' },

  // Dairy & Eggs
  { name: 'Fresh Milk 1L',
    imageUrl: '/products/fresh-milk-1l.jpg', category: 'Dairy & Eggs', price: 260, compareAtPrice: 280, unit: 'litre', stock: 200, color: '#38bdf8', featured: true, rating: 4.7, description: 'Pasteurized full-cream milk in a sealed one-litre pack. Daily essential for tea and breakfast.' },
  { name: 'Farm Eggs (12)',
    imageUrl: '/products/farm-eggs-12.jpg', category: 'Dairy & Eggs', price: 420, compareAtPrice: 460, unit: 'dozen', stock: 90, color: '#fbbf24', featured: false, rating: 4.6, description: 'Twelve protein-rich farm eggs, carefully packed to arrive unbroken at your door.' },
  { name: 'Greek Yogurt 500g',
    imageUrl: '/products/greek-yogurt-500g.jpg', category: 'Dairy & Eggs', price: 350, compareAtPrice: null, unit: '500g tub', stock: 70, color: '#a78bfa', featured: false, rating: 4.8, description: 'Thick, creamy Greek yogurt with live cultures. Perfect with fruit or as a raita base.' },
  { name: 'Cheddar Cheese 200g',
    imageUrl: '/products/cheddar-cheese-200g.jpg', category: 'Dairy & Eggs', price: 640, compareAtPrice: 720, unit: '200g pack', stock: 45, color: '#f59e0b', featured: false, rating: 4.7, description: 'Mature cheddar slices that melt beautifully on burgers, sandwiches and pasta.' },

  // Bakery
  { name: 'Whole Wheat Bread',
    imageUrl: '/products/whole-wheat-bread.jpg', category: 'Bakery', price: 180, compareAtPrice: 200, unit: 'loaf', stock: 85, color: '#b45309', featured: false, rating: 4.5, description: 'Soft whole-wheat loaf baked fresh daily. High in fibre, great for sandwiches and toast.' },
  { name: 'Butter Croissants (4)',
    imageUrl: '/products/butter-croissants-4.jpg', category: 'Bakery', price: 520, compareAtPrice: 600, unit: 'pack of 4', stock: 40, color: '#d97706', featured: true, rating: 4.9, description: 'Flaky, golden butter croissants baked in-store every morning. Best served warm.' },
  { name: 'Chocolate Cake 1lb',
    imageUrl: '/products/chocolate-cake-1lb.jpg', category: 'Bakery', price: 1450, compareAtPrice: 1650, unit: '1 lb cake', stock: 18, color: '#7c2d12', featured: false, rating: 4.9, description: 'Rich chocolate layer cake with smooth ganache. A celebration favourite for birthdays.' },

  // Beverages
  { name: 'Orange Juice 1L',
    imageUrl: '/products/orange-juice-1l.jpg', category: 'Beverages', price: 390, compareAtPrice: 440, unit: 'litre', stock: 130, color: '#fb923c', featured: true, rating: 4.6, description: '100% orange juice with no added sugar. Chilled, fresh and full of vitamin C.' },
  { name: 'Cold Coffee 300ml',
    imageUrl: '/products/cold-coffee-300ml.jpg', category: 'Beverages', price: 320, compareAtPrice: null, unit: 'bottle', stock: 75, color: '#92400e', featured: false, rating: 4.7, description: 'Smooth ready-to-drink cold coffee with a rich roasted flavour. Serve over ice.' },
  { name: 'Mineral Water 6 x 1.5L',
    imageUrl: '/products/mineral-water-6x15l.jpg', category: 'Beverages', price: 540, compareAtPrice: 600, unit: 'pack of 6', stock: 160, color: '#0ea5e9', featured: false, rating: 4.5, description: 'Six large bottles of purified mineral water. A household essential at a bundle price.' },
  { name: 'Green Tea (25 Bags)',
    imageUrl: '/products/green-tea-25-bags.jpg', category: 'Beverages', price: 450, compareAtPrice: 520, unit: 'box of 25', stock: 65, color: '#16a34a', featured: false, rating: 4.6, description: 'Light, refreshing green tea bags rich in antioxidants. A calm start to any day.' },

  // Snacks
  { name: 'Sea Salt Chips 150g',
    imageUrl: '/products/sea-salt-chips-150g.jpg', category: 'Snacks', price: 220, compareAtPrice: 250, unit: '150g pack', stock: 210, color: '#2563eb', featured: true, rating: 4.6, description: 'Thin-cut potato chips with sea salt. Crispy, light and impossible to stop eating.' },
  { name: 'Roasted Almonds 250g',
    imageUrl: '/products/roasted-almonds-250g.jpg', category: 'Snacks', price: 980, compareAtPrice: 1150, unit: '250g jar', stock: 55, color: '#a16207', featured: false, rating: 4.8, description: 'Premium roasted almonds, lightly salted. Healthy energy for work and study.' },
  { name: 'Chocolate Bar 100g',
    imageUrl: '/products/chocolate-bar-100g.jpg', category: 'Snacks', price: 350, compareAtPrice: null, unit: '100g bar', stock: 180, color: '#581c87', featured: false, rating: 4.7, description: 'Smooth milk chocolate bar with a rich cocoa taste. A little happiness in every bite.' },
  { name: 'Mixed Nuts Trail Mix',
    imageUrl: '/products/trail-mix-300g.jpg', category: 'Snacks', price: 760, compareAtPrice: 850, unit: '300g pack', stock: 48, color: '#ca8a04', featured: false, rating: 4.7, description: 'Cashews, almonds, raisins and seeds in one energizing trail mix pack.' },

  // Household
  { name: 'Dishwashing Liquid 750ml',
    imageUrl: '/products/dishwashing-liquid-750ml.jpg', category: 'Household', price: 420, compareAtPrice: 480, unit: 'bottle', stock: 95, color: '#0891b2', featured: false, rating: 4.5, description: 'Lemon-fresh dishwashing liquid that cuts grease fast and is gentle on hands.' },
  { name: 'Laundry Detergent 2kg',
    imageUrl: '/products/laundry-detergent-2kg.jpg', category: 'Household', price: 1150, compareAtPrice: 1300, unit: '2kg pack', stock: 60, color: '#4f46e5', featured: true, rating: 4.6, description: 'Powerful 2kg laundry detergent for bright colours and deep stain removal.' },
  { name: 'Paper Towels (6 Rolls)',
    imageUrl: '/products/paper-towels-6-rolls.jpg', category: 'Household', price: 680, compareAtPrice: null, unit: 'pack of 6', stock: 88, color: '#e2e8f0', featured: false, rating: 4.4, description: 'Six absorbent kitchen paper towel rolls. Strong even when wet.' },
]

module.exports = products
