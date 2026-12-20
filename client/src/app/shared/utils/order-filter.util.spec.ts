import { MOCK_ORDER_RESPONSE, MOCK_SCENARIO_RESPONSES } from '../../../testing/order.mock';
import { countOrderItems, filterOrderItems } from './order-filter.util';

describe('order-filter.util', () => {
  const items = MOCK_ORDER_RESPONSE.order.items;

  it('counts matched and pending items', () => {
    expect(countOrderItems(items)).toEqual({ all: 10, matched: 9, pending: 1 });
    expect(countOrderItems(MOCK_SCENARIO_RESPONSES.just_received.order.items)).toEqual({
      all: 10,
      matched: 0,
      pending: 10,
    });
  });

  it('filters by SKU, supplier name and customer name case-insensitively', () => {
    const bySku = filterOrderItems(items, { query: 'demo-009', status: 'all' }, 'ru');
    expect(bySku.map((item) => item.id)).toEqual([9]);

    const bySupplier = filterOrderItems(items, { query: 'sinikon', status: 'all' }, 'ru');
    expect(bySupplier.map((item) => item.id)).toEqual([1]);

    const byCustomer = filterOrderItems(items, { query: 'труба', status: 'all' }, 'ru');
    expect(byCustomer.map((item) => item.id)).toEqual([1, 2, 8]);
  });

  it('filters by item status combined with search', () => {
    const pending = filterOrderItems(items, { query: '', status: 'pending' }, 'ru');
    expect(pending.map((item) => item.id)).toEqual([10]);

    const matchedValve = filterOrderItems(items, { query: 'клапан', status: 'matched' }, 'ru');
    expect(matchedValve.map((item) => item.id)).toEqual([9]);

    const noResults = filterOrderItems(items, { query: 'клапан', status: 'pending' }, 'ru');
    expect(noResults).toEqual([]);
  });
});
