import { create } from 'zustand';

export interface CartItem {
  platId: string;
  nom: string;
  prix: number;
  quantite: number;
  notes: string;
}

interface CartState {
  tableNumber: number | null;
  items: CartItem[];
  setTableNumber: (tableNumber: number | null) => void;
  addItem: (platId: string, nom: string, prix: number) => void;
  removeItem: (platId: string) => void;
  updateQuantity: (platId: string, quantite: number) => void;
  updateNotes: (platId: string, notes: string) => void;
  clearCart: () => void;
}

export const useCartStore = create<CartState>((set) => ({
  tableNumber: null,
  items: [],
  setTableNumber: (tableNumber) => set({ tableNumber }),
  addItem: (platId, nom, prix) => set((state) => {
    const existingIndex = state.items.findIndex((item) => item.platId === platId);
    if (existingIndex > -1) {
      const updated = [...state.items];
      updated[existingIndex].quantite += 1;
      return { items: updated };
    }
    return {
      items: [...state.items, { platId, nom, prix, quantite: 1, notes: '' }]
    };
  }),
  removeItem: (platId) => set((state) => ({
    items: state.items.filter((item) => item.platId !== platId)
  })),
  updateQuantity: (platId, quantite) => set((state) => {
    if (quantite <= 0) {
      return { items: state.items.filter((item) => item.platId !== platId) };
    }
    return {
      items: state.items.map((item) =>
        item.platId === platId ? { ...item, quantite } : item
      )
    };
  }),
  updateNotes: (platId, notes) => set((state) => ({
    items: state.items.map((item) =>
      item.platId === platId ? { ...item, notes } : item
    )
  })),
  clearCart: () => set({ tableNumber: null, items: [] }),
}));
