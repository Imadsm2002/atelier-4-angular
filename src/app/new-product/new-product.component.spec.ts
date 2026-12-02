import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter, Router } from '@angular/router';
import { NewProductComponent } from './new-product.component';

describe('NewProductComponent', () => {
  let component: NewProductComponent;
  let fixture: ComponentFixture<NewProductComponent>;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NewProductComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])]
    }).compileComponents();

    fixture = TestBed.createComponent(NewProductComponent);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
  });

  afterEach(() => httpMock.verify());

  it('does not send anything while the form is invalid', () => {
    component.handleSaveProduct();
    fixture.detectChanges();
    httpMock.expectNone('http://localhost:8083/products');
    expect(fixture.nativeElement.querySelectorAll('.is-invalid').length).toBe(2);
  });

  it('POSTs the product then navigates to /products', () => {
    const navigate = spyOn(TestBed.inject(Router), 'navigateByUrl').and.resolveTo(true);
    component.productForm.setValue({ name: '  Clavier  ', price: 49.9, selected: true });
    component.handleSaveProduct();

    const req = httpMock.expectOne('http://localhost:8083/products');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ name: 'Clavier', price: 49.9, selected: true });
    req.flush({ id: 4, name: 'Clavier', price: 49.9, selected: true });

    expect(navigate).toHaveBeenCalledWith('/products');
  });
});
