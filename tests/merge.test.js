import { test } from 'node:test';
import assert from 'node:assert/strict';

globalThis.localStorage = { getItem: () => null, setItem() {} };
const { mergeData } = await import('../js/store.js');
const { optimizeList } = await import('../js/optimize.js');

test('merge adds a store, reuses items by name, skips duplicate prices, keeps existing data', () => {
  const s = {
    stores: [{ id: 'wf', name: 'Whole Foods' }],
    items: [{ id: 'a', name: 'Scallions', category: 'Produce', unit: 'ea' }],
    prices: [{ id: 'p0', itemId: 'a', storeId: 'wf', price: 1.99, qty: 1, unit: 'ea', date: '2026-11-20' }],
    list: [{ id: 'l', itemId: 'a', qty: 1 }],
  };
  const data = {
    stores: [{ id: 'coop', name: 'West Chester Co-op', offersDelivery: false }],
    items: [{ id: 'x1', name: 'scallions', category: 'Produce', unit: 'ea' }, { id: 'x2', name: 'Beef broth, 32 oz', category: 'Pantry', unit: 'fl oz' }],
    prices: [
      { itemId: 'x1', storeId: 'coop', price: 1.49, qty: 1, unit: 'ea', date: '2026-12-01' },
      { itemId: 'x2', storeId: 'coop', price: 2.79, qty: 32, unit: 'fl oz', date: '2026-12-01' },
    ],
  };
  assert.deepEqual(mergeData(s, data), { stores: 1, items: 1, prices: 2 });
  assert.equal(s.items.length, 2);
  assert.equal(s.prices.filter((p) => p.itemId === 'a').length, 2); // existing item now priced at both stores
  assert.equal(s.list.length, 1);
  assert.deepEqual(mergeData(s, data), { stores: 0, items: 0, prices: 0 }); // opening the link twice adds nothing
});

test('stores without delivery are left out of delivery plans', () => {
  const stores = [{ id: 'a', name: 'A', deliveryFee: 5 }, { id: 'c', name: 'Co-op', offersDelivery: false }];
  const items = [{ id: 'm', name: 'Milk', unit: 'gal' }];
  const prices = [
    { itemId: 'm', storeId: 'a', price: 6, qty: 1, unit: 'gal', date: '2026-12-01' },
    { itemId: 'm', storeId: 'c', price: 4, qty: 1, unit: 'gal', date: '2026-12-01' },
  ];
  const list = [{ id: 'l', itemId: 'm', qty: 1, unit: 'gal' }];
  assert.equal(optimizeList({ list, items, stores, prices, mode: 'store' }).plan.groups[0].store.id, 'c');
  const d = optimizeList({ list, items, stores, prices, mode: 'delivery' });
  assert.equal(d.plan.groups[0].store.id, 'a');
  assert.equal(d.singles.length, 1);
});
