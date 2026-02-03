import { Component, Input, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Product } from '../../../core/models';
import { CartService } from '../../../core/services';
import { environment } from '../../../../environments/environment';

@Component({
    selector: 'app-product-card',
    standalone: true,
    imports: [CommonModule, RouterModule],
    templateUrl: './product-card.component.html',
    styleUrl: './product-card.component.scss'
})
export class ProductCardComponent {
    @Input() product!: Product;
    // @Input() quantity: number = 0; // Removed input, calculate internally
    @Output() addedToCart = new EventEmitter<Product>();

    get quantity(): number {
        return this.product?.stocks?.reduce((sum, s) => sum + (s.quantity || 0), 0) || 0;
    }

    private cartService = inject(CartService);
    isWishlisted = false;

    addToCart(event: Event) {
        event.preventDefault();
        event.stopPropagation();
        this.cartService.addToCart(this.product, 1);
        this.addedToCart.emit(this.product);
    }

    toggleWishlist(event: Event) {
        event.preventDefault();
        event.stopPropagation();
        this.isWishlisted = !this.isWishlisted;
    }



    getProductImage(): string {
        // Debugging logs
        // console.log(`Product: ${this.product.name}, Images:`, this.product.images);

        if (this.product.images && this.product.images.length > 0) {
            let img = this.product.images[0].imageUrl;
            if (!img) return 'assets/images/placeholder-product.png';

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
        return 'assets/images/placeholder-product.png';
    }

    getCategoryName(): string {
        return this.product.category?.name || 'General';
    }
}
