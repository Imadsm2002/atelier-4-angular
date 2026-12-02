import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ProductService } from '../services/product.service';
import { NewProduct } from '../models/product.model';

// Exercice 1 : formulaire d'ajout de produit (Reactive Forms)
@Component({
  selector: 'app-new-product',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './new-product.component.html',
  styleUrl: './new-product.component.css'
})
export class NewProductComponent {
  private fb = inject(FormBuilder);

  productForm = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    price: [0, [Validators.required, Validators.min(0.01)]],
    selected: [false]
  });
  saving = false;
  errorMessage = '';

  constructor(private productService: ProductService,
              private router: Router) {}

  /** Vrai si le champ est invalide et que l'utilisateur l'a déjà touché. */
  isInvalid(field: 'name' | 'price'): boolean {
    const control = this.productForm.controls[field];
    return control.invalid && (control.touched || control.dirty);
  }

  handleSaveProduct() {
    if (this.productForm.invalid) {
      this.productForm.markAllAsTouched();
      return;
    }
    const value = this.productForm.getRawValue();
    const product: NewProduct = { ...value, name: value.name.trim() };
    this.saving = true;
    this.errorMessage = '';
    this.productService.saveProduct(product).subscribe({
      next: () => {
        this.saving = false;
        this.router.navigateByUrl('/products');
      },
      error: (err) => {
        console.error("Erreur lors de l'enregistrement :", err);
        this.saving = false;
        this.errorMessage = "L'enregistrement du produit a échoué. Vérifiez que le backend est démarré.";
      }
    });
  }
}
