import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { HeaderComponent } from '../../shared/components/header/header.component';
import { FooterComponent } from '../../shared/components/footer/footer.component';
import { ProductCardComponent } from '../../shared/components/product-card/product-card.component';
import { ProductService, CartService } from '../../core/services';
import { Product } from '../../core/models';
import { environment } from '../../../environments/environment';

@Component({
    selector: 'app-product-details',
    standalone: true,
    imports: [
        CommonModule,
        RouterModule,
        HeaderComponent,
        FooterComponent,
        ProductCardComponent
    ],
    templateUrl: './product-details.component.html',
    styleUrl: './product-details.component.scss'
})
export class ProductDetailsComponent implements OnInit {
    private route = inject(ActivatedRoute);
    private productService = inject(ProductService);
    private cartService = inject(CartService);
    private cdr = inject(ChangeDetectorRef); // Inject CDR

    product: Product | null = null;
    relatedProducts: Product[] = [];
    isLoading = true;
    quantity = 1;
    totalStock = 0; // Real DB stock
    selectedImage = '';
    showToast = false;
    toastMessage = '';

    ngOnInit() {
        this.route.params.subscribe(params => {
            const productId = params['id'];
            console.log('ProductDetails: Route params received', params);
            if (productId) {
                this.loadProduct(productId);
            } else {
                console.error('ProductDetails: No ID found in route');
                this.isLoading = false;
            }
        });
    }

    loadProduct(id: string) {
        console.log('ProductDetails: Loading product...', id);
        this.isLoading = true;

        this.productService.getProductById(id).subscribe({
            next: (product) => {
                console.log('ProductDetails: Product loaded', product);
                this.product = product;
                // Calculate stock from DB
                this.totalStock = product.stocks?.reduce((sum, s) => sum + (s.quantity || 0), 0) || 0;

                this.selectedImage = this.getProductImage();
                this.loadRelatedProducts();
                this.isLoading = false;
                this.cdr.detectChanges(); // Force UI update
            },
            error: (err) => {
                console.error('ProductDetails: Error loading product:', err);
                this.isLoading = false;
                this.showToastMessage('Failed to load product details');
                this.cdr.detectChanges(); // Force UI update
            }
        });
    }

    loadRelatedProducts() {
        if (this.product?.categoryId) {
            this.productService.getAllProducts().subscribe({
                next: (products) => {
                    this.relatedProducts = products
                        .filter(p => p.categoryId === this.product?.categoryId && p.id !== this.product?.id)
                        .slice(0, 4);
                }
            });
        }
    }



    getProductImage(): string {
        if (this.product?.images && this.product.images.length > 0) {
            return this.processImageUrl(this.product.images[0].imageUrl);
        }
        return 'assets/images/placeholder-product.png';
    }

    selectImage(imageUrl: string) {
        this.selectedImage = this.processImageUrl(imageUrl);
    }

    private processImageUrl(img: string): string {
        if (!img) return 'assets/images/placeholder-product.png';

        // Fix slashes
        img = img.replace(/\\/g, '/');

        if (img.startsWith('http')) return img;

        // Legacy fix: remove starting slash or /images/ prefix
        if (img.startsWith('/')) img = img.substring(1);
        if (img.toLowerCase().startsWith('images/')) img = img.substring(7);

        if (!img.toLowerCase().startsWith('productimages/')) {
            img = `productimages/${img}`;
        }

        if (img.startsWith('/')) img = img.substring(1);

        return `${environment.imageBaseUrl}/${img}`;
    }

    updateQuantity(change: number) {
        const newQuantity = this.quantity + change;
        if (newQuantity >= 1 && newQuantity <= 99) {
            this.quantity = newQuantity;
        }
    }

    addToCart() {
        if (this.product) {
            this.cartService.addToCart(this.product, this.quantity);
            this.showToastMessage(`${this.product.name} added to cart!`);
        }
    }

    showToastMessage(message: string) {
        this.toastMessage = message;
        this.showToast = true;
        setTimeout(() => {
            this.showToast = false;
        }, 3000);
    }
}
