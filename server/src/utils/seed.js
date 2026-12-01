import Product from '../models/Product.js';
import User from '../models/User.js';

const img = (seed) => `https://picsum.photos/seed/${seed}/600/450`;

const PRODUCTS = [
  ['Wireless Noise-Cancelling Headphones', 'Electronics', 'Sonix', 4999, 25, 'headphones', 'Over-ear Bluetooth headphones with 40-hour battery life, active noise cancellation and fast USB-C charging.'],
  ['Smart Fitness Band', 'Electronics', 'Pulse', 2499, 40, 'fitband', 'Track steps, heart rate, SpO2 and sleep. Water resistant up to 50m with a 14-day battery.'],
  ['Mechanical Keyboard (Hot-swap)', 'Electronics', 'KeyForge', 6499, 12, 'keyboard', '75% layout, hot-swappable switches, RGB backlight and aluminium frame for a premium typing feel.'],
  ['Portable Bluetooth Speaker', 'Electronics', 'Sonix', 1999, 30, 'speaker', 'Compact IPX7 waterproof speaker with deep bass and 12 hours of playtime.'],
  ['Cotton Crew-Neck T-Shirt', 'Fashion', 'Threadline', 599, 100, 'tshirt', '100% combed cotton, breathable regular-fit t-shirt available in everyday colours.'],
  ['Slim-Fit Denim Jeans', 'Fashion', 'Threadline', 1499, 60, 'jeans', 'Stretchable slim-fit jeans with a mid-rise waist and classic five-pocket styling.'],
  ['Running Shoes', 'Fashion', 'Stride', 3299, 35, 'shoes', 'Lightweight mesh upper with cushioned sole designed for daily runs and gym sessions.'],
  ['Leather Wallet', 'Fashion', 'Hide&Co', 899, 4, 'wallet', 'Genuine leather bi-fold wallet with RFID protection and 8 card slots.'],
  ['Stainless Steel Water Bottle', 'Home', 'EcoSip', 699, 80, 'bottle', 'Double-walled vacuum insulated bottle — keeps drinks cold for 24h and hot for 12h.'],
  ['Ceramic Coffee Mug Set (4)', 'Home', 'Brewhouse', 999, 20, 'mugs', 'Set of four 350ml glazed ceramic mugs, microwave and dishwasher safe.'],
  ['LED Desk Lamp', 'Home', 'Lumina', 1299, 3, 'desklamp', 'Adjustable LED lamp with 5 brightness levels, 3 colour temperatures and USB charging port.'],
  ['Atomic Habits (Paperback)', 'Books', 'Penguin', 499, 50, 'book1', 'A practical guide to building good habits and breaking bad ones, one small step at a time.'],
  ['Clean Code (Paperback)', 'Books', 'Pearson', 799, 18, 'book2', 'A handbook of agile software craftsmanship — write code that is readable and maintainable.'],
  ['Yoga Mat (6mm)', 'Sports', 'FlexFit', 899, 45, 'yogamat', 'Non-slip, eco-friendly TPE yoga mat with carrying strap.'],
  ['Adjustable Dumbbells (10kg pair)', 'Sports', 'IronCore', 2999, 10, 'dumbbell', 'Space-saving adjustable dumbbells with secure spin-lock collars.'],
  ['Cricket Bat (Kashmir Willow)', 'Sports', 'Boundary', 1799, 15, 'cricketbat', 'Full-size Kashmir willow bat with cane handle — great for leather and tennis balls.'],
];

export async function seed() {
  if (process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
    const admin = await User.findOne({ email: process.env.ADMIN_EMAIL.toLowerCase() });
    if (!admin) {
      await User.create({ name: 'Admin', email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD, role: 'admin' });
      console.log('Admin user created');
    }
  }
  if (!(await User.exists({ email: 'demo@shopsphere.dev' }))) {
    await User.create({ name: 'Demo Shopper', email: 'demo@shopsphere.dev', password: 'demo1234' });
  }
  if ((await Product.estimatedDocumentCount()) === 0) {
    await Product.insertMany(
      PRODUCTS.map(([name, category, brand, price, stock, seedKey, description]) => ({
        name, category, brand, price, stock, description, image: img(seedKey),
      }))
    );
    console.log('Seeded products');
  }
}
