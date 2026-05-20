export function chunkIntoColumns<T>(items: T[], columnSize = 2): T[][] {
  if (columnSize < 1) {
    return [items];
  }

  const columns: T[][] = [];

  for (let index = 0; index < items.length; index += columnSize) {
    columns.push(items.slice(index, index + columnSize));
  }

  return columns;
}
