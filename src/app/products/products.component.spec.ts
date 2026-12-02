import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { ProductsComponent } from './products.component';

describe('ProductsComponent', () => {
  let component: ProductsComponent;
  let fixture: ComponentFixture<ProductsComponent>;
  let httpMock: HttpTestingController;
  const url = 'http://localhost:8083/products';
  const data = [
    { id: 1, name: 'Ordinateur Portable', price: 1300, selected: true },
    { id: 2, name: 'Imprimante Multifonction', price: 300, selected: false },
    { id: 3, name: 'Smartphone 5G', price: 800, selected: true }
  ];

  const rows = () => (fixture.nativeElement as HTMLElement).querySelectorAll('tbody tr');

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductsComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])]
    }).compileComponents();

    fixture = TestBed.createComponent(ProductsComponent);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
    fixture.detectChanges(); // ngOnInit => GET /products
  });

  afterEach(() => httpMock.verify());

  it('shows the loading message, then the products returned by the API', () => {
    expect(fixture.nativeElement.textContent).toContain('Chargement du catalogue en cours');
    httpMock.expectOne(url).flush(data);
    fixture.detectChanges();
    expect(rows().length).toBe(3);
  });

  it('shows an error message when the backend is unreachable', () => {
    httpMock.expectOne(url).flush('down', { status: 0, statusText: 'Unknown Error' });
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.alert-danger')).toBeTruthy();
    expect(fixture.nativeElement.textContent).not.toContain('Chargement du catalogue en cours');
  });

  it('filters products by name (case-insensitive)', () => {
    httpMock.expectOne(url).flush(data);
    component.keyword = 'SMART';
    fixture.detectChanges();
    expect(rows().length).toBe(1);
    expect(rows()[0].textContent).toContain('Smartphone 5G');

    component.keyword = 'zzz';
    fixture.detectChanges();
    expect(rows()[0].textContent).toContain('Aucun produit ne correspond');
  });

  it('toggles the selected flag with a PATCH and updates the row', () => {
    httpMock.expectOne(url).flush(data);
    fixture.detectChanges();

    (rows()[1].querySelector('.badge-toggle') as HTMLButtonElement).click();
    const req = httpMock.expectOne(`${url}/2`);
    expect(req.request.method).toBe('PATCH');
    req.flush({ ...data[1], selected: true });
    fixture.detectChanges();

    expect(component.products![1].selected).toBeTrue();
    expect(rows()[1].textContent).toContain('Sélectionné');
  });

  it('deletes a product after confirmation and reloads the list', () => {
    httpMock.expectOne(url).flush(data);
    spyOn(window, 'confirm').and.returnValue(true);

    component.handleDelete(data[0]);
    httpMock.expectOne(`${url}/1`).flush(null);
    httpMock.expectOne(url).flush(data.slice(1));
    fixture.detectChanges();

    expect(rows().length).toBe(2);
  });

  it('does not delete when the confirmation is cancelled', () => {
    httpMock.expectOne(url).flush(data);
    const confirmSpy = spyOn(window, 'confirm').and.returnValue(false);
    component.handleDelete(data[0]);
    expect(confirmSpy).toHaveBeenCalled();
    httpMock.expectNone(`${url}/1`);
  });
});
