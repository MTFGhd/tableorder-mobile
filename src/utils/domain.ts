import type { Addition, Category, MenuItem, Order, OrderLine } from '@/types/domain';

export function getCategoryId(category: MenuItem['categorie']): string {
  return typeof category === 'string' ? category : category?._id ?? '';
}

export function getCategoryName(category: MenuItem['categorie'], fallback = 'Autre'): string {
  return typeof category === 'string' ? fallback : category?.nom ?? fallback;
}

export function getOrderLineName(line: OrderLine): string {
  return line.nom ?? line.nomPlat ?? 'Plat';
}

export function getOrderTotal(order: Pick<Order, 'total' | 'prixTotal'>): number {
  return order.total ?? order.prixTotal ?? 0;
}

export function getOrderTimestamp(order: Pick<Order, 'createdAt' | 'commandeRecueA'>): string | undefined {
  return order.createdAt ?? order.commandeRecueA;
}

export function normalizeAddition(addition: Addition) {
  return {
    ...addition,
    lignes: addition.lignes ?? [],
    total: addition.total ?? 0,
  };
}

export function sortByName<T extends Category>(items: T[]): T[] {
  return [...items].sort((left, right) => left.nom.localeCompare(right.nom, 'fr'));
}
