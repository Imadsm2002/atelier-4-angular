import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ProductService } from './product.service';

describe('ProductService', () => {
  let service: ProductService;
  let httpMock: HttpTestingController;
  const laptop = { id: 1, name: 'Ordinateur Portable', price: 1300, selected: true };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(ProductService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('GET /products', () => {
    service.getAllProducts().subscribe(data => expect(data).toEqual([laptop]));
    const req = httpMock.expectOne('http://localhost:8083/products');
    expect(req.request.method).toBe('GET');
    req.flush([laptop]);
  });

  it('DELETE /products/{id}', () => {
    service.deleteProduct(laptop).subscribe();
    const req = httpMock.expectOne('http://localhost:8083/products/1');
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });

  it('POST /products', () => {
    const newProduct = { name: 'Clavier', price: 49.9, selected: false };
    service.saveProduct(newProduct).subscribe();
    const req = httpMock.expectOne('http://localhost:8083/products');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(newProduct);
    req.flush({ id: 4, ...newProduct });
  });

  it('PATCH /products/{id} sends the inverted selected flag', () => {
    service.toggleSelected(laptop).subscribe();
    const req = httpMock.expectOne('http://localhost:8083/products/1');
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ selected: false });
    req.flush({ ...laptop, selected: false });
  });
});
