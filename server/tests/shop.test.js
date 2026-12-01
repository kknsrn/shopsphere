import request from 'supertest';
import { setupDB, clearDB, teardownDB } from './setup.js';

let app;
let User;
let Product;

beforeAll(async () => {
  await setupDB();
  app = (await import('../src/app.js')).default;
  User = (await import('../src/models/User.js')).default;
  Product = (await import('../src/models/Product.js')).default;
});
afterEach(clearDB);
afterAll(teardownDB);

async function tokenFor(role = 'user') {
  const email = `${role}@test.com`;
  await User.create({ name: role, email, password: 'secret123', role });
  const res = await request(app).post('/api/auth/login').send({ email, password: 'secret123' });
  return res.body.token;
}

const sample = {
  name: 'Test Phone',
  description: 'A very good test phone',
  price: 1000,
  category: 'Electronics',
  image: 'https://example.com/p.png',
  stock: 3,
};

const address = { fullName: 'Saran', address: '12 Anna Salai', city: 'Chennai', pincode: '600002', phone: '9876543210' };

describe('Products', () => {
  it('only admins can create products', async () => {
    const user = await tokenFor('user');
    const res = await request(app).post('/api/products').set('Authorization', `Bearer ${user}`).send(sample);
    expect(res.status).toBe(403);
    const admin = await tokenFor('admin');
    const ok = await request(app).post('/api/products').set('Authorization', `Bearer ${admin}`).send(sample);
    expect(ok.status).toBe(201);
  });

  it('filters and paginates products', async () => {
    await Product.create([sample, { ...sample, name: 'Blue Shirt', description: 'Comfortable cotton shirt', category: 'Fashion', price: 500 }]);
    const res = await request(app).get('/api/products?category=Fashion');
    expect(res.body.products).toHaveLength(1);
    expect(res.body.products[0].name).toBe('Blue Shirt');
    const search = await request(app).get('/api/products?q=phone');
    expect(search.body.total).toBe(1);
  });

  it('adds a review and updates rating', async () => {
    const product = await Product.create(sample);
    const token = await tokenFor('user');
    const res = await request(app)
      .post(`/api/products/${product.id}/reviews`)
      .set('Authorization', `Bearer ${token}`)
      .send({ rating: 4, comment: 'Nice phone' });
    expect(res.status).toBe(201);
    expect(res.body.rating).toBe(4);
    const dup = await request(app)
      .post(`/api/products/${product.id}/reviews`)
      .set('Authorization', `Bearer ${token}`)
      .send({ rating: 5, comment: 'Again' });
    expect(dup.status).toBe(400);
  });
});

describe('Orders', () => {
  it('computes prices server-side and reserves stock', async () => {
    const product = await Product.create(sample);
    const token = await tokenFor('user');
    const res = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${token}`)
      .send({ items: [{ product: product.id, qty: 2 }], shippingAddress: address });
    expect(res.status).toBe(201);
    expect(res.body.itemsPrice).toBe(2000);
    expect(res.body.shippingPrice).toBe(0);
    expect(res.body.taxPrice).toBe(360);
    expect(res.body.totalPrice).toBe(2360);
    const after = await Product.findById(product.id);
    expect(after.stock).toBe(1);
  });

  it('rejects orders exceeding stock', async () => {
    const product = await Product.create(sample);
    const token = await tokenFor('user');
    const res = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${token}`)
      .send({ items: [{ product: product.id, qty: 5 }], shippingAddress: address });
    expect(res.status).toBe(400);
  });

  it('marks an order as paid', async () => {
    const product = await Product.create(sample);
    const token = await tokenFor('user');
    const order = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${token}`)
      .send({ items: [{ product: product.id, qty: 1 }], shippingAddress: address });
    const paid = await request(app).patch(`/api/orders/${order.body._id}/pay`).set('Authorization', `Bearer ${token}`);
    expect(paid.body.status).toBe('paid');
  });
});
