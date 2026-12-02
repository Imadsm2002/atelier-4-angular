import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { NewProduct, Product } from '../models/product.model';

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private host: string = 'http://localhost:8083';

  constructor(private http: HttpClient) {}

  public getAllProducts(): Observable<Product[]> {
    return this.http.get<Product[]>(`${this.host}/products`);
  }

  public deleteProduct(p: Product): Observable<void> {
    return this.http.delete<void>(`${this.host}/products/${p.id}`);
  }

  // Exercice 1 : création d'un produit (POST)
  public saveProduct(p: NewProduct): Observable<Product> {
    return this.http.post<Product>(`${this.host}/products`, p);
  }

  // Exercice 2 : bascule de l'état "selected" (PATCH, mise à jour partielle)
  public toggleSelected(p: Product): Observable<Product> {
    return this.http.patch<Product>(`${this.host}/products/${p.id}`, { selected: !p.selected });
  }
}
