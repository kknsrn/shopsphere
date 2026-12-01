import reducer, { addToCart, cartTotals, removeFromCart, setQty, type CartItem } from './cartSlice';

const item: CartItem = { product: 'p1', name: 'Phone', image: '', price: 500, stock: 3, qty: 1 };

describe('cartSlice', () => {
  it('adds and merges items without exceeding stock', () => {
    let state = reducer({ items: [] }, addToCart(item));
    state = reducer(state, addToCart({ ...item, qty: 5 }));
    expect(state.items).toHaveLength(1);
    expect(state.items[0].qty).toBe(3);
  });

  it('clamps quantity and removes items', () => {
    let state = reducer({ items: [item] }, setQty({ product: 'p1', qty: 0 }));
    expect(state.items[0].qty).toBe(1);
    state = reducer(state, removeFromCart('p1'));
    expect(state.items).toHaveLength(0);
  });

  it('applies free shipping above ₹999 and 18% GST', () => {
    expect(cartTotals([{ ...item, qty: 1 }])).toEqual({ itemsPrice: 500, shippingPrice: 49, taxPrice: 90, totalPrice: 639 });
    expect(cartTotals([{ ...item, qty: 2 }]).shippingPrice).toBe(0);
  });
});
