import { Component, inject, signal, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { Observable, take, combineLatest, map, catchError, of, shareReplay, BehaviorSubject, startWith, switchMap } from 'rxjs';
import { StockService, ProductService, UiService } from '../../../core/services';
import { Stock } from '../../../core/models';


@Component({
  selector: 'app-admin-stocks',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './stocks.component.html',
  styleUrls: ['./stocks.component.scss']
})
export class StocksComponent {
  private stockService = inject(StockService);
  private productService = inject(ProductService);
  private fb = inject(FormBuilder);
  private ui = inject(UiService);
  private cdr = inject(ChangeDetectorRef);
  private route = inject(ActivatedRoute);

  private showAllTrigger$ = new BehaviorSubject<boolean>(false);
  showAllProducts = signal(false);

  // ViewModel Pattern - Table Data
  vm$ = combineLatest([
    this.stockService.getAllStock(),
    this.productService.getAllProducts(),
    this.showAllTrigger$,
    this.route.queryParams.pipe(startWith({}))
  ]).pipe(
    map(([stocks, products, showAll, queryParams]: [Stock[], any[], boolean, any]) => {
      let displayStocks = [...stocks];

      // Apply filter from query params
      const filter = queryParams['filter'];
      if (filter) {
        const today = new Date();
        const thirtyDaysFromNow = new Date();
        thirtyDaysFromNow.setDate(today.getDate() + 30);

        if (filter === 'lowStock') {
          displayStocks = displayStocks.filter(s => s.quantity && s.quantity > 0 && s.quantity < 10);
        } else if (filter === 'outOfStock') {
          displayStocks = displayStocks.filter(s => s.quantity === 0);
        } else if (filter === 'expiringSoon') {
          displayStocks = displayStocks.filter(s => {
            if (!s.expiryDate) return false;
            const expiryDate = new Date(s.expiryDate);
            return expiryDate > today && expiryDate <= thirtyDaysFromNow;
          });
        }
      }

      if (showAll && !filter) { // Only show all if no filter is applied
        // Find products that have NO stock records
        const productsWithNoStock = products.filter(p => !stocks.some(s => s.productId === p.id));

        // Create "Virtual" stock rows for them
        const virtualStocks = productsWithNoStock.map(p => ({
          id: `new-${p.id}`,
          productId: p.id,
          quantity: 0,
          batchNumber: 'No Active Batch',
          expiryDate: null,
          isDamaged: false,
          isExpired: false,
          isReturned: false,
          isVirtual: true
        }));

        displayStocks = [...displayStocks, ...virtualStocks as any];
      }

      return { stocks: displayStocks, products, filter };
    }),
    catchError(err => {
      this.ui.showNotification('Failed to load inventory', 'error');
      console.error(err);
      return of({ stocks: [], products: [], filter: null });
    }),
    shareReplay(1)
  );

  // Separate signal for products to use in Modal without async pipe
  allProducts = signal<any[]>([]);

  isSaving = signal(false);
  showModal = signal(false);
  modalType = signal<'add' | 'expired' | 'damaged' | 'returned'>('add');
  stockForm: FormGroup;

  isEditing = signal(false);
  editId = signal<string | null>(null);

  toggleShowAll() {
    const newVal = !this.showAllProducts();
    this.showAllProducts.set(newVal);
    this.showAllTrigger$.next(newVal);
  }

  constructor() {
    this.stockForm = this.fb.group({
      productId: ['', Validators.required],
      quantity: [1, [Validators.required, Validators.min(0)]],
      batchNumber: [''], // Made optional
      expiryDate: ['', Validators.required],
      reason: ['']
    });

    // Subscribe once to products for the modal dropdown
    this.productService.getAllProducts().pipe(take(1)).subscribe(prods => {
      this.allProducts.set(prods);
    });
  }

  getProductName(id: string, products: any[]) {
    return products.find(p => p.id === id)?.name || 'Unknown Product';
  }

  openModal(type: 'add' | 'expired' | 'damaged' | 'returned', productId?: string) {
    console.log('--- OPEN MODAL ---', type, productId);
    this.modalType.set(type);
    this.isEditing.set(false);
    this.editId.set(null);

    // Reset and potentially pre-fill
    this.stockForm.reset({
      productId: productId || '',
      quantity: 1,
      batchNumber: '',
      expiryDate: ''
    });

    this.stockForm.get('productId')?.enable();

    const reasonControl = this.stockForm.get('reason');
    if (type !== 'add') {
      reasonControl?.setValidators([Validators.required]);
    } else {
      reasonControl?.clearValidators();
    }
    reasonControl?.updateValueAndValidity();

    this.showModal.set(true);
  }

  openEditModal(stock: Stock) {
    if (!stock.id) {
      this.ui.showNotification('Error: Stock ID missing', 'error');
      return;
    }

    this.modalType.set('add');
    this.isEditing.set(true);
    this.editId.set(stock.id);

    let formattedDate = '';
    if (stock.expiryDate) {
      try {
        const d = new Date(stock.expiryDate);
        if (!isNaN(d.getTime())) {
          formattedDate = d.toISOString().split('T')[0];
        }
      } catch (e) { }
    }

    this.stockForm.patchValue({
      productId: stock.productId,
      quantity: stock.quantity,
      batchNumber: stock.batchNumber || '',
      expiryDate: formattedDate,
      reason: ''
    });

    this.stockForm.get('productId')?.disable();
    this.showModal.set(true);
    this.cdr.detectChanges(); // Force update
    this.ui.showNotification('Opening Edit Form...', 'info');
  }

  closeModal() {
    this.showModal.set(false);
    this.isEditing.set(false);
    this.editId.set(null);
  }

  saveStock() {
    if (this.stockForm.invalid || this.isSaving()) {
      this.stockForm.markAllAsTouched();
      return;
    }

    this.isSaving.set(true);
    const val = this.stockForm.getRawValue();

    let obs: Observable<any>;
    if (this.isEditing() && this.editId()) {
      obs = this.stockService.updateStock(this.editId()!, { ...val, id: this.editId()! });
    } else {
      switch (this.modalType()) {
        case 'add': obs = this.stockService.addStock(val); break;
        case 'expired': obs = this.stockService.addExpired(val); break;
        case 'damaged': obs = this.stockService.addDamaged(val); break;
        default: obs = this.stockService.addReturned(val);
      }
    }

    obs.pipe(take(1)).subscribe({
      next: () => {
        this.ui.showNotification('Stock updated successfully', 'success');
        this.closeModal();
      },
      error: (err: any) => {
        this.ui.showNotification('Failed: ' + (err.error?.message || err.message), 'error');
      },
      complete: () => this.isSaving.set(false)
    });
  }
}
