import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs/operators';
import { HeaderComponent } from '../../shared/components/header/header.component';
import { FooterComponent } from '../../shared/components/footer/footer.component';
import { ProductCardComponent } from '../../shared/components/product-card/product-card.component';
import { CategoryCardComponent } from '../../shared/components/category-card/category-card.component';
import { ProductService, CategoryService, CartService, StockService } from '../../core/services';
import { Product, Category } from '../../core/models';
import { forkJoin, take } from 'rxjs';

@Component({
    selector: 'app-home',
    standalone: true,
    imports: [
        CommonModule,
        RouterModule,
        FormsModule,
        HeaderComponent,
        FooterComponent,
        ProductCardComponent,
        CategoryCardComponent
    ],
    templateUrl: './home.component.html',
    styleUrl: './home.component.scss'
})
export class HomeComponent implements OnInit {
    private productService = inject(ProductService);
    private categoryService = inject(CategoryService);
    private stockService = inject(StockService); // Inject StockService

    // Signals
    products = signal<(Product & { totalQuantity?: number })[]>([]);
    categories = signal<Category[]>([]);
    isLoading = signal(true);
    searchQuery = signal('');

    // Computed
    featuredProducts = computed(() => this.products().slice(0, 8));
    
    // Enrich categories
    displayCategories = computed(() => {
        const allProds = this.products();
        return this.categories().map(cat => ({
            ...cat,
            products: allProds.filter(p => p.categoryId === cat.id)
        })).slice(0, 6);
    });

    ngOnInit() {
        this.loadData();
    }

    loadData() {
        this.isLoading.set(true);
        
        forkJoin({
            prods: this.productService.getAllProducts().pipe(take(1)),
            cats: this.categoryService.getAllCategories().pipe(take(1)),
            stocks: this.stockService.getAllStock().pipe(take(1)) // Fetch stock
        }).pipe(
            finalize(() => this.isLoading.set(false))
        ).subscribe({
            next: (res) => {
                // Map quantity
                const mappedProducts = res.prods.map(p => {
                    const qty = res.stocks
                        .filter(s => s.productId === p.id)
                        .reduce((sum, s) => sum + (s.quantity || 0), 0);
                    return { ...p, totalQuantity: qty };
                });

                this.products.set(mappedProducts);
                this.categories.set(res.cats);
            },
            error: (err) => console.error('Home: Error loading data', err)
        });
    }

    onSearch() {
        if (this.searchQuery().trim()) {
            window.location.href = `/products?search=${encodeURIComponent(this.searchQuery())}`;
        }
    }

    onProductAddedToCart(product: Product) {
        // Optional: show toast
    }
}
