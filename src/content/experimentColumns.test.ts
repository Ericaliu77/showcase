import { describe, expect, test } from 'vitest';
import { chunkIntoColumns } from './experimentColumns';

describe('chunkIntoColumns', () => {
  test('groups lab items into fixed-size vertical columns', () => {
    expect(chunkIntoColumns([1, 2, 3, 4, 5], 2)).toEqual([
      [1, 2],
      [3, 4],
      [5],
    ]);
  });
});
