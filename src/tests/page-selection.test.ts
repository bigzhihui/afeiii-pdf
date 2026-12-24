import { expect, it } from 'vitest';
import { selectedPages, manualPageOrder } from '../js/utils/helpers';

it.each(['1,6', '1.5', '2-3-4', '3-2', '1,,2', '1,2e0', '2x', '0', '1,'])(
  'refuses the entire selection for %s',
  (value) => {
    expect(selectedPages(value, 5)).toEqual([]);
  }
);

it('empty means no selection and ranges follow source order', () => {
  expect(selectedPages(' ', 5)).toEqual([]);
  expect(selectedPages('5, 2-3, 2', 5)).toEqual([2, 3, 5]);
});

it('manual order accepts only whole positive numbers and keeps their order', () => {
  expect(manualPageOrder('5,2,4,1,3')).toEqual([5, 2, 4, 1, 3]);
  for (const input of ['1,2x', '1,2.5', '1,2-3', '1,0', '1,,2']) {
    expect(manualPageOrder(input)).toEqual([]);
  }
});
