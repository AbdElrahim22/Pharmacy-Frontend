import { Routes } from '@angular/router';
import { adminGuard } from './core/guards/admin.guard';

export const routes: Routes = [
    {
        path: '',
        loadComponent: () => import('./pages/home/home.component').then(m => m.HomeComponent)
    },
    {
        path: 'products',
        loadComponent: () => import('./pages/products/products.component').then(m => m.ProductsComponent)
    },
    {
        path: 'products/:id',
        loadComponent: () => import('./pages/product-details/product-details.component').then(m => m.ProductDetailsComponent)
    },
    {
        path: 'cart',
        loadComponent: () => import('./pages/cart/cart.component').then(m => m.CartComponent)
    },
    {
        path: 'checkout',
        loadComponent: () => import('./pages/checkout/checkout.component').then(m => m.CheckoutComponent)
    },
    {
        path: 'auth/login',
        loadComponent: () => import('./pages/auth/auth.component').then(m => m.AuthComponent)
    },
    {
        path: 'auth/register',
        loadComponent: () => import('./pages/auth/auth.component').then(m => m.AuthComponent)
    },
    // Admin Routes
    {
        path: 'admin',
        canActivate: [adminGuard],
        loadComponent: () => import('./layout/admin-layout/admin-layout.component').then(m => m.AdminLayoutComponent),
        children: [
            {
                path: 'dashboard',
                loadComponent: () => import('./pages/admin/dashboard/dashboard.component').then(m => m.DashboardComponent)
            },
            {
                path: 'products',
                loadComponent: () => import('./pages/admin/products/products.component').then(m => m.AdminProductsComponent)
            },
            {
                path: 'categories',
                loadComponent: () => import('./pages/admin/categories/categories.component').then(m => m.AdminCategoriesComponent)
            },
            {
                path: 'users',
                loadComponent: () => import('./pages/admin/users/users.component').then(m => m.AdminUsersComponent)
            },
            {
                path: 'orders',
                loadComponent: () => import('./pages/admin/orders/orders.component').then(m => m.OrdersComponent)
            },
            {
                path: 'suppliers',
                loadComponent: () => import('./pages/admin/suppliers/suppliers.component').then(m => m.AdminSuppliersComponent)
            },
            {
                path: 'stock',
                loadComponent: () => import('./pages/admin/stocks/stocks.component').then(m => m.StocksComponent)
            },


            {
                path: '',
                redirectTo: 'dashboard',
                pathMatch: 'full'
            }
        ]
    },
    {
        path: 'user/dashboard',
        loadComponent: () => import('./pages/user-dashboard/user-dashboard.component').then(m => m.UserDashboardComponent)
    },
    {
        path: '**',
        redirectTo: ''
    }
];
