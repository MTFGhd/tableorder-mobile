export type UserRole = 'serveur' | 'cuisinier' | 'gerant';

export type OrderStatus = 'en_attente' | 'en_preparation' | 'pret' | 'servie';
export type OrderLineStatus = 'en_attente' | 'en_preparation' | 'pret';

export interface Category {
  _id: string;
  nom: string;
  description?: string;
}

export interface MenuItem {
  _id: string;
  nom: string;
  description?: string;
  prix: number;
  categorie: string | Category;
  disponible: boolean;
  image?: string;
}

export interface OrderLine {
  _id?: string;
  platId: string;
  nom?: string;
  nomPlat?: string;
  prix?: number;
  quantite: number;
  notes?: string;
  statut: OrderLineStatus;
}

export interface Order {
  _id: string;
  numeroTable: number;
  serveurId?: string;
  serveurNom?: string;
  statut: OrderStatus;
  total?: number;
  prixTotal?: number;
  lignes: OrderLine[];
  createdAt?: string;
  commandeRecueA?: string;
}

export interface AdditionLine {
  nom: string;
  quantite: number;
  prixUnitaire: number;
  sousTotal: number;
}

export interface Addition {
  numeroCommande: string;
  numeroTable: number;
  serveur: string;
  date: string;
  lignes: AdditionLine[];
  total: number;
  statut: OrderStatus;
}
