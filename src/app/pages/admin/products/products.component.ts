
import { Component, OnInit, inject, signal, ChangeDetectorRef } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ProductService, CategoryService, UiService, StockService } from '../../../core/services';
import { Product, Category } from '../../../core/models';
import { Observable, take, combineLatest, map, shareReplay } from 'rxjs';
import { environment } from '../../../../environments/environment';

@Component({
    selector: 'app-admin-products',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, CurrencyPipe],
    templateUrl: './products.component.html',
    styleUrls: ['./products.component.scss']
})
export class AdminProductsComponent implements OnInit {
    private productService = inject(ProductService);
    private categoryService = inject(CategoryService);
    private stockService = inject(StockService);
    private fb = inject(FormBuilder);
    private ui = inject(UiService);
    private cdr = inject(ChangeDetectorRef);

    // Reactive data streams
    // ViewModel merging Products and Stock
    vm$: Observable<{ products: (Product & { totalQuantity: number })[], categories: Category[] }> = combineLatest([
        this.productService.products$,
        this.stockService.getAllStock(), // Fetch all stock
        this.categoryService.categories$
    ]).pipe(
        map(([products, stocks, categories]) => {
            const productsWithStock = products.map(p => {
                // Calculate total quantity for this product
                const totalQty = stocks
                    .filter(s => s.productId === p.id)
                    .reduce((sum, s) => sum + (s.quantity || 0), 0);
                return { ...p, totalQuantity: totalQty };
            });
            return { products: productsWithStock, categories };
        }),
        shareReplay(1)
    );


    showModal = signal(false);
    isEditing = signal(false);
    isSaving = signal(false);
    editProductId = signal<string | null>(null);

    productForm: FormGroup;

    constructor() {
        this.productForm = this.fb.group({
            name: ['', Validators.required],
            brand: [''],
            sellingPrice: [0, [Validators.required, Validators.min(0)]],
            initialQuantity: [0, [Validators.min(0)]],
            categoryId: ['', Validators.required],
            description: [''],
            barcode: [''],
            activeIngredient: [''],
            dosageInformation: [''],
            isPrescriptionRequired: [false]
        });
    }

    ngOnInit() {
        // No manual load needed, products$ is already wired up
    }


    getCategoryName(id?: string, categories?: Category[] | null): string {
        if (!id || !categories) return '-';
        const cat = categories.find(c => c.id === id);
        return cat ? cat.name : '-';
    }

    getProductImageUrl(product: any): string {
        if (product.images && product.images.length > 0) {
            let img = product.images[0].imageUrl;
            if (!img) return 'assets/images/placeholder-medicine.png';

            // Fix slashes
            img = img.replace(/\\/g, '/');

            // If it's a full URL, return it
            if (img.startsWith('http')) return img;

            // Legacy fix: strip leading / or /images/
            if (img.startsWith('/')) img = img.substring(1);
            if (img.toLowerCase().startsWith('images/')) img = img.substring(7);

            // Ensure productimages/ prefix
            if (!img.toLowerCase().startsWith('productimages/')) {
                img = `productimages/${img}`;
            }

            return `${environment.imageBaseUrl}/${img}`;
        }
        return 'assets/images/placeholder-medicine.png';
    }



    openAddModal() {
        console.log('AdminProducts: Open Add Modal SIGNAL SET TO TRUE');
        this.isEditing.set(false);
        this.editProductId.set(null);
        this.productForm.reset({
            name: '',
            brand: '',
            sellingPrice: 0,
            initialQuantity: 0,
            categoryId: '',
            description: '',
            barcode: '',
            activeIngredient: '',
            dosageInformation: '',
            isPrescriptionRequired: false
        });
        this.showModal.set(true);
        this.cdr.detectChanges();
    }

    openEditModal(product: any) {
        console.log('AdminProducts: Open Edit Modal for', product.id);
        this.isEditing.set(true);
        this.editProductId.set(product.id);
        this.productForm.patchValue({
            name: product.name,
            brand: product.brand,
            sellingPrice: product.sellingPrice,
            initialQuantity: product.totalQuantity || 0, // Populate current qty
            categoryId: product.categoryId,
            description: product.description,
            barcode: product.barcode,
            activeIngredient: product.activeIngredient,
            dosageInformation: product.dosageInformation,
            isPrescriptionRequired: product.isPrescriptionRequired
        });
        this.productForm.get('initialQuantity')?.disable(); // Disable editing for now
        this.showModal.set(true);
        this.cdr.detectChanges();
    }

    closeModal() {
        console.log('AdminProducts: Closing Modal');
        this.showModal.set(false);
        this.productForm.get('initialQuantity')?.enable(); // Re-enable for Create mode
    }

    saveProduct() {
        if (this.productForm.invalid || this.isSaving()) return;

        this.isSaving.set(true);
        const formValue = this.productForm.value;
        const { initialQuantity, ...productData } = formValue; // Extract quantity

        if (this.isEditing() && this.editProductId()) {
            // Update Logic
            this.productService.updateProduct(this.editProductId()!, { ...productData, id: this.editProductId() })
                .pipe(take(1))
                .subscribe({
                    next: () => {
                        this.ui.showNotification('Product updated successfully', 'success');
                        this.closeModal();
                    },
                    error: (err: any) => this.handleError(err, 'update'),
                    complete: () => this.isSaving.set(false)
                });
        } else {
            // Create Logic
            this.productService.createProduct(productData)
                .pipe(take(1))
                .subscribe({
                    next: (newProduct: Product) => {
                        // If quantity > 0, add stock
                        if (initialQuantity > 0 && newProduct.id) {
                            this.stockService.addStock({
                                productId: newProduct.id,
                                quantity: initialQuantity,
                                isDamaged: false
                            }).pipe(take(1)).subscribe({
                                next: () => {
                                    this.ui.showNotification('Product created with initial stock', 'success');
                                    this.closeModal();
                                    this.isSaving.set(false);
                                },
                                error: (err) => {
                                    // Product created but stock failed
                                    console.error('Stock creation failed', err);
                                    this.ui.showNotification('Product created but failed to set stock', 'warning');
                                    this.closeModal();
                                    this.isSaving.set(false);
                                }
                            });
                        } else {
                            this.ui.showNotification('Product created successfully', 'success');
                            this.closeModal();
                            this.isSaving.set(false);
                        }
                    },
                    error: (err: any) => {
                        this.handleError(err, 'create');
                        this.isSaving.set(false);
                    }
                });
        }
    }

    handleError(err: any, action: string) {
        this.ui.showNotification(
            `Failed to ${action} product: ` + (err.error?.message || err.message),
            'error'
        );
    }

    deleteProduct(product: Product) {
        if (!product.id || this.isSaving()) return;

        this.ui.showConfirm(
            'Delete Product',
            `Are you sure you want to delete ${product.name}?`,
            (result: boolean) => {
                if (result) {
                    this.isSaving.set(true);
                    this.productService.deleteProduct(product.id).pipe(take(1)).subscribe({
                        next: () => this.ui.showNotification('Product deleted successfully', 'success'),
                        error: (err: any) => {
                            this.ui.showNotification(
                                'Failed to delete product: ' + (err.error?.message || err.message),
                                'error'
                            );
                            this.isSaving.set(false);
                        },
                        complete: () => this.isSaving.set(false)
                    });
                }
            }, 'Delete', 'Cancel', true);
    }

    onFileSelected(event: any) {
        const file: File = event.target.files[0];
        if (file) {
            this.isSaving.set(true);
            this.ui.showNotification('Importing data... please wait.', 'info');
            this.productService.importCsv(file).pipe(take(1)).subscribe({
                next: (res) => {
                    this.ui.showNotification(res.message || 'Data imported successfully', 'success');
                    this.isSaving.set(false);
                },
                error: (err) => {
                    this.ui.showNotification('Import failed: ' + (err.error?.message || err.message), 'error');
                    this.isSaving.set(false);
                }
            });
        }
    }
}
