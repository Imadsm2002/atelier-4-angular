import { Component, OnInit } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ProductService } from '../services/product.service';
import { Product } from '../models/product.model';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [CurrencyPipe, FormsModule, RouterLink],
  templateUrl: './products.component.html',
  styleUrl: './products.component.css'
})
export class ProductsComponent implements OnInit {
  products: Product[] | null = null;
  keyword: string = '';
  errorMessage: string = '';

  constructor(private productService: ProductService) {}

  ngOnInit(): void {
    this.getProducts();
  }

  // Exercice 3 : filtre dynamique, recalculé à chaque frappe dans la barre de recherche
  get filteredProducts(): Product[] {
    const kw = this.keyword.trim().toLowerCase();
    if (!this.products) return [];
    if (!kw) return this.products;
    return this.products.filter(p => p.name.toLowerCase().includes(kw));
  }

  getProducts() {
    this.errorMessage = '';
    this.productService.getAllProducts().subscribe({
      next: (data) => {
        this.products = data;
      },
      error: (err) => {
        console.error('Erreur lors du chargement des produits :', err);
        this.errorMessage = 'Impossible de charger les produits. Vérifiez que le backend Spring Boot tourne sur le port 8083.';
      }
    });
  }

  handleDelete(p: Product) {
    let conf = confirm('Voulez-vous vraiment supprimer ' + p.name + ' ?');
    if (conf) {
      this.productService.deleteProduct(p).subscribe({
        next: () => {
          this.getProducts(); // Rechargement de la liste après suppression HTTP
        },
        error: (err) => {
          console.error('Erreur de suppression :', err);
          this.errorMessage = 'La suppression du produit « ' + p.name + ' » a échoué.';
        }
      });
    }
  }

  // Exercice 2 : clic sur le badge => PATCH /products/{id} puis mise à jour de la ligne
  handleToggleSelected(p: Product) {
    this.productService.toggleSelected(p).subscribe({
      next: (updated) => {
        this.products = this.products!.map(x => (x.id === updated.id ? updated : x));
      },
      error: (err) => {
        console.error('Erreur de mise à jour :', err);
        this.errorMessage = 'Impossible de modifier le statut du produit « ' + p.name + ' ».';
      }
    });
  }
}
