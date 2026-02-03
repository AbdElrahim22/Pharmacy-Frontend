import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { HeaderComponent } from '../../shared/components/header/header.component';
import { FooterComponent } from '../../shared/components/footer/footer.component';
import { CartService, AuthService } from '../../core/services';
import { CartItem } from '../../core/models';
import { environment } from '../../../environments/environment';

@Component({
    selector: 'app-cart',
    standalone: true,
    imports: [CommonModule, RouterModule, HeaderComponent, FooterComponent],
    templateUrl: './cart.component.html',
    styleUrl: './cart.component.scss'
})
export class CartComponent {
    private cartService = inject(CartService);
    private authService = inject(AuthService);

    cartItems$ = this.cartService.cartItems$;
    cartTotal$ = this.cartService.cartTotal$;
    isAuthenticated$ = this.authService.isAuthenticated$;

    getSubtotal(): number {
        return this.cartService.getSubtotal();
    }

    getTotal(): number {
        // Total is now equal to subtotal (no shipping or tax)
        return this.getSubtotal();
    }

    updateQuantity(item: CartItem, change: number) {
        const newQuantity = item.quantity + change;
        this.cartService.updateQuantity(item.productId, newQuantity);
    }

    removeItem(item: CartItem) {
        this.cartService.removeFromCart(item.productId);
    }

    clearCart() {
        this.cartService.clearCart();
    }

    getProductImage(item: CartItem): string {
        if (item.product?.images && item.product.images.length > 0) {
            return this.processImageUrl(item.product.images[0].imageUrl);
        }
        return 'assets/images/placeholder-product.png';
    }

    private processImageUrl(img: string): string {
        if (!img) return 'assets/images/placeholder-product.png';

        // Fix slashes
        img = img.replace(/\\/g, '/');

        // If it's a full URL, return it
        if (img.startsWith('http')) return img;

        // Legacy fix: remove starting slash or /images/ prefix
        if (img.startsWith('/')) img = img.substring(1);
        if (img.toLowerCase().startsWith('images/')) img = img.substring(7);

        // Ensure productimages/ prefix
        if (!img.toLowerCase().startsWith('productimages/')) {
            img = `productimages/${img}`;
        }

        // Remove any double slashes
        if (img.startsWith('/')) img = img.substring(1);

        return `${environment.imageBaseUrl}/${img}`;
    }
}
