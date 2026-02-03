import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap, map } from 'rxjs';
import { Cart, CartItem, CartAddItemDto, Product } from '../models';
import { AuthService } from './auth.service';
import { environment } from '../../../environments/environment';

@Injectable({
    providedIn: 'root'
})
export class CartService {
    private apiUrl = `${environment.apiUrl}/Cart`;
    private cartKey = 'pharmacy_cart';

    private cartItemsSubject = new BehaviorSubject<CartItem[]>(this.getStoredCart());
    cartItems$ = this.cartItemsSubject.asObservable();

    cartCount$ = this.cartItems$.pipe(
        map(items => items.reduce((sum, item) => sum + item.quantity, 0))
    );

    cartTotal$ = this.cartItems$.pipe(
        map(items => items.reduce((sum, item) => sum + (item.unitPrice || 0) * item.quantity, 0))
    );

    constructor(
        private http: HttpClient,
        private authService: AuthService
    ) { }

    // Get cart from API for logged-in users
    getUserCart(userId: string): Observable<Cart> {
        return this.http.get<Cart>(`${this.apiUrl}/User/${userId}`, {
            headers: this.authService.getAuthHeaders()
        }).pipe(
            tap(cart => {
                if (cart?.cartItems) {
                    this.cartItemsSubject.next(cart.cartItems);
                    this.saveCartToStorage(cart.cartItems);
                }
            })
        );
    }

    // Add item to cart
    addToCart(product: Product, quantity: number = 1): void {
        const currentItems = this.cartItemsSubject.value;
        const existingIndex = currentItems.findIndex(item => item.productId === product.id);

        if (existingIndex > -1) {
            // Update quantity if item exists
            currentItems[existingIndex].quantity += quantity;
        } else {
            // Add new item
            const newItem: CartItem = {
                id: this.generateTempId(),
                cartId: '',
                productId: product.id,
                product: product,
                quantity: quantity,
                unitPrice: product.sellingPrice
            };
            currentItems.push(newItem);
        }

        this.cartItemsSubject.next([...currentItems]);
        this.saveCartToStorage(currentItems);

        // If logged in, sync with server
        const user = this.authService.getCurrentUser();
        if (user) {
            this.syncCartItem(user.id, product.id, quantity);
        }
    }

    // Add item via API
    addItemToApi(dto: CartAddItemDto): Observable<CartItem> {
        return this.http.post<CartItem>(`${this.apiUrl}/AddItem`, dto, {
            headers: this.authService.getAuthHeaders()
        });
    }

    // Remove item from cart
    removeFromCart(productId: string): void {
        const currentItems = this.cartItemsSubject.value;
        const updatedItems = currentItems.filter(item => item.productId !== productId);
        this.cartItemsSubject.next(updatedItems);
        this.saveCartToStorage(updatedItems);
    }

    // Remove item via API
    removeItemFromApi(itemId: string): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/RemoveItem/${itemId}`, {
            headers: this.authService.getAuthHeaders()
        });
    }

    // Update item quantity
    updateQuantity(productId: string, quantity: number): void {
        const currentItems = this.cartItemsSubject.value;
        const itemIndex = currentItems.findIndex(item => item.productId === productId);

        if (itemIndex > -1) {
            if (quantity <= 0) {
                this.removeFromCart(productId);
            } else {
                currentItems[itemIndex].quantity = quantity;
                this.cartItemsSubject.next([...currentItems]);
                this.saveCartToStorage(currentItems);
            }
        }
    }

    // Clear cart
    clearCart(): void {
        this.cartItemsSubject.next([]);
        sessionStorage.removeItem(this.cartKey);
    }

    // Get current cart items
    getCartItems(): CartItem[] {
        return this.cartItemsSubject.value;
    }

    // Calculate subtotal
    getSubtotal(): number {
        return this.cartItemsSubject.value.reduce(
            (sum, item) => sum + (item.unitPrice || 0) * item.quantity, 0
        );
    }

    private syncCartItem(userId: string, productId: string, quantity: number): void {
        const dto: CartAddItemDto = { userId, productId, quantity };
        this.addItemToApi(dto).subscribe({
            error: (err) => console.error('Failed to sync cart with server:', err)
        });
    }

    private getStoredCart(): CartItem[] {
        const cartStr = sessionStorage.getItem(this.cartKey);
        return cartStr ? JSON.parse(cartStr) : [];
    }

    private saveCartToStorage(items: CartItem[]): void {
        sessionStorage.setItem(this.cartKey, JSON.stringify(items));
    }

    private generateTempId(): string {
        return 'temp_' + Math.random().toString(36).substr(2, 9);
    }
}
