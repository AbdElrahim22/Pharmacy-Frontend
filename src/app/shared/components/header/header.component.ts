import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService, CartService, UiService } from '../../../core/services';

@Component({
    selector: 'app-header',
    standalone: true,
    imports: [CommonModule, RouterModule],
    templateUrl: './header.component.html',
    styleUrl: './header.component.scss'
})
export class HeaderComponent {
    private authService = inject(AuthService);
    private cartService = inject(CartService);
    private ui = inject(UiService);

    isAuthenticated$ = this.authService.isAuthenticated$;
    currentUser$ = this.authService.currentUser$;
    cartCount$ = this.cartService.cartCount$;

    showLoginModal = false;
    showMobileMenu = false;

    get isAdmin(): boolean {
        return this.authService.isAdmin();
    }

    openLoginModal() {
        this.showLoginModal = true;
        document.body.style.overflow = 'hidden';
    }

    closeLoginModal() {
        this.showLoginModal = false;
        document.body.style.overflow = 'auto';
    }

    logout() {
        this.ui.showConfirm('Logout', 'Are you sure you want to logout?', (result) => {
            if (result) {
                this.authService.logout();
            }
        });
    }

    toggleMobileMenu() {
        this.showMobileMenu = !this.showMobileMenu;
    }
}
