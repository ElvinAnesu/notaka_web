export function paginate<T>(items: T[], page: number, pageSize: number) {
  const totalPages = Math.max(Math.ceil(items.length / pageSize), 1);
  const safePage = Math.min(Math.max(page, 1), totalPages);
  const start = (safePage - 1) * pageSize;
  return {
    items: items.slice(start, start + pageSize),
    page: safePage,
    totalPages
  };
}

export function includesQuery(value: string, query: string) {
  return value.toLowerCase().includes(query.trim().toLowerCase());
}
