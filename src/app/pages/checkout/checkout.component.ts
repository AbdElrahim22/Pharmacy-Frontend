import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { HeaderComponent } from '../../shared/components/header/header.component';
import { FooterComponent } from '../../shared/components/footer/footer.component';
import { OrderSuccessModalComponent } from '../../shared/components/order-success-modal/order-success-modal.component';
import { CartService, OrderService, AuthService, ProductService, StockService } from '../../core/services';
import { Order, OrderStatus } from '../../core/models';

@Component({
    selector: 'app-checkout',
    standalone: true,
    imports: [CommonModule, RouterModule, FormsModule, HeaderComponent, FooterComponent, OrderSuccessModalComponent],
    templateUrl: './checkout.component.html',
    styleUrl: './checkout.component.scss'
})
export class CheckoutComponent implements OnInit {
    private cartService = inject(CartService);
    private orderService = inject(OrderService);
    private authService = inject(AuthService);
    private productService = inject(ProductService);
    private stockService = inject(StockService);
    private router = inject(Router);

    cartItems$ = this.cartService.cartItems$;

    // Shipping form
    shippingAddress = {
        fullName: '',
        phone: '',
        address: '',
        city: '',
        postalCode: ''
    };

    // Payment method
    paymentMethod = 'cod'; // cash on delivery

    isLoading = false;
    errorMessage = '';

    // Modal state
    showSuccessModal = false;
    createdOrderNumber = '';

    ngOnInit() {
        // Check if user is authenticated
        const user = this.authService.getCurrentUser();
        if (!user) {
            this.router.navigate(['/auth/login']);
            return;
        }

        // Check if cart is empty
        if (this.cartService.getCartItems().length === 0) {
            this.router.navigate(['/cart']);
        }

        // Pre-fill name if available
        if (user.fullName) {
            this.shippingAddress.fullName = user.fullName;
        }
    }

    getSubtotal(): number {
        return this.cartService.getSubtotal();
    }

    getTotal(): number {
        // Total is now equal to subtotal (no shipping or tax)
        return this.getSubtotal();
    }

    placeOrder() {
        // Validation
        if (!this.shippingAddress.fullName || !this.shippingAddress.phone ||
            !this.shippingAddress.address || !this.shippingAddress.city) {
            this.errorMessage = 'Please fill in all required fields';
            return;
        }

        this.isLoading = true;
        this.errorMessage = '';

        const user = this.authService.getCurrentUser();
        const cartItems = this.cartService.getCartItems();

        const order: Partial<Order> = {
            id: '00000000-0000-0000-0000-000000000000',
            userId: user?.id,
            status: OrderStatus.Pending,
            subTotal: this.getSubtotal(),
            shipping: 0, // No shipping charges
            tax: 0, // No tax charges
            total: this.getTotal(),
            shippingAddress: `${this.shippingAddress.fullName}, ${this.shippingAddress.phone}, ${this.shippingAddress.address}, ${this.shippingAddress.city} ${this.shippingAddress.postalCode}`,
            items: cartItems.map(item => ({
                id: '00000000-0000-0000-0000-000000000000',
                orderId: '00000000-0000-0000-0000-000000000000',
                productId: item.productId,
                quantity: item.quantity,
                unitPrice: item.unitPrice || 0
            }))
        };

        this.orderService.createOrder(order).subscribe({
            next: (createdOrder) => {
                this.isLoading = false;
                // Clear cart
                this.cartService.clearCart();
                // Refresh products to update stock quantities
                this.productService.refreshData();
                // Refresh stock data to update stock table
                this.stockService.refreshData();
                // Show success modal
                this.createdOrderNumber = createdOrder.id || '';
                this.showSuccessModal = true;
            },
            error: (err) => {
                this.isLoading = false;
                this.errorMessage = err.error?.message || 'Failed to place order. Please try again.';
                console.error('Order error:', err);
            }
        });
    }
}
