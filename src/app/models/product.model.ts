export interface Product {
  id: number;
  name: string;
  price: number;
  selected: boolean;
}

/** Données envoyées au backend lors de la création (l'id est généré côté serveur). */
export type NewProduct = Omit<Product, 'id'>;
