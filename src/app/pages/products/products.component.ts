import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { HeaderComponent } from '../../shared/components/header/header.component';
import { FooterComponent } from '../../shared/components/footer/footer.component';
import { ProductCardComponent } from '../../shared/components/product-card/product-card.component';
import { ProductService, CategoryService } from '../../core/services';
import { Product, Category } from '../../core/models';

@Component({
    selector: 'app-products',
    standalone: true,
    imports: [
        CommonModule,
        RouterModule,
        FormsModule,
        HeaderComponent,
        FooterComponent,
        ProductCardComponent
    ],
    templateUrl: './products.component.html',
    styleUrl: './products.component.scss'
})
export class ProductsComponent implements OnInit {
    private productService = inject(ProductService);
    private categoryService = inject(CategoryService);
    private route = inject(ActivatedRoute);
    private cdr = inject(ChangeDetectorRef);

    products: Product[] = [];
    filteredProducts: Product[] = [];
    categories: Category[] = [];

    selectedCategory: string = '';
    searchQuery: string = '';
    sortBy: string = 'name';
    availabilityFilter: 'all' | 'in-stock' | 'low-stock' | 'out-of-stock' = 'all';
    isLoading = true;

    showToast = false;
    toastMessage = '';

    ngOnInit() {
        // Get query params
        this.route.queryParams.subscribe(params => {
            this.selectedCategory = params['category'] || '';
            this.searchQuery = params['search'] || '';
            this.loadData();
        });
    }

    loadData() {
        this.isLoading = true;

        // Load categories
        this.categoryService.getAllCategories().subscribe({
            next: (data) => this.categories = data,
            error: (err) => console.error('Error loading categories:', err)
        });

        // Load products
        this.productService.getAllProducts().subscribe({
            next: (data) => {
                this.products = data;
                this.applyFilters();
                this.isLoading = false;
                this.cdr.detectChanges(); // Force update
            },
            error: (err) => {
                console.error('Error loading products:', err);
                this.isLoading = false;
                this.cdr.detectChanges(); // Force update
            }
        });
    }

    applyFilters() {
        console.log('Applying filters. Total products:', this.products.length);
        let result = [...this.products];

        // Filter by category
        if (this.selectedCategory) {
            result = result.filter(p => p.categoryId === this.selectedCategory);
        }

        // Filter by search
        if (this.searchQuery) {
            const query = this.searchQuery.toLowerCase();
            result = result.filter(p =>
                p.name?.toLowerCase().includes(query) ||
                p.description?.toLowerCase().includes(query) ||
                p.brand?.toLowerCase().includes(query)
            );
        }

        // Filter by availability (Real logic from DB)
        if (this.availabilityFilter !== 'all') {
            result = result.filter(p => {
                const totalStock = p.stocks?.reduce((sum, s) => sum + (s.quantity || 0), 0) || 0;

                if (this.availabilityFilter === 'in-stock') {
                    return totalStock > 0;
                } else if (this.availabilityFilter === 'low-stock') {
                    return totalStock > 0 && totalStock < 10; // Example threshold
                } else if (this.availabilityFilter === 'out-of-stock') {
                    return totalStock <= 0;
                }
                return true;
            });
        }

        // Sort
        result.sort((a, b) => {
            switch (this.sortBy) {
                case 'price-low':
                    return (a.sellingPrice || 0) - (b.sellingPrice || 0);
                case 'price-high':
                    return (b.sellingPrice || 0) - (a.sellingPrice || 0);
                case 'name':
                default:
                    return (a.name || '').localeCompare(b.name || '');
            }
        });

        this.filteredProducts = result;
        console.log('Filtered products:', this.filteredProducts.length);
    }

    onCategoryChange(categoryId: string) {
        this.selectedCategory = categoryId;
        this.applyFilters();
    }

    onAvailabilityChange(filter: 'all' | 'in-stock' | 'low-stock' | 'out-of-stock') {
        this.availabilityFilter = filter;
        this.applyFilters();
    }

    onSearch() {
        this.applyFilters();
    }

    onSortChange() {
        this.applyFilters();
    }

    clearFilters() {
        this.selectedCategory = '';
        this.searchQuery = '';
        this.sortBy = 'name';
        this.applyFilters();
    }

    onProductAddedToCart(product: Product) {
        this.showToastMessage(`${product.name} added to cart!`);
    }

    showToastMessage(message: string) {
        this.toastMessage = message;
        this.showToast = true;
        setTimeout(() => {
            this.showToast = false;
        }, 3000);
    }
}
