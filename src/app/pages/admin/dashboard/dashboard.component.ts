import { Component, OnInit, inject, signal } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { combineLatest, forkJoin, map, startWith, Observable, take } from 'rxjs';
import {
    PaymentService, OrderService, ProductService,
    StockService, PurchaseService, CategoryService,
    AuthService, SupplierService, UiService
} from '../../../core/services';
import { DatabaseService } from '../../../core/services/database.service';
import { AuditLogService } from '../../../core/services/audit-log.service';
import { ReportService } from '../../../core/services/report.service';

interface DashboardState {
    payments: any[];
    orders: any[];
    products: any[];
    stock: any[];
    purchases: any[];
    categories: any[];
    users: any[];
    logs: any[];
    suppliers: any[];
    loading: boolean;
}

@Component({
    selector: 'app-admin-dashboard',
    standalone: true,
    imports: [CommonModule, RouterModule, FormsModule],
    templateUrl: './dashboard.component.html',
    styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {
    private paymentService = inject(PaymentService);
    private orderService = inject(OrderService);
    private productService = inject(ProductService);
    private stockService = inject(StockService);
    private purchaseService = inject(PurchaseService);
    private categoryService = inject(CategoryService);
    private auditLogService = inject(AuditLogService);
    private reportService = inject(ReportService);
    private authService = inject(AuthService);
    private supplierService = inject(SupplierService);
    private ui = inject(UiService);
    private databaseService = inject(DatabaseService);
    private router = inject(Router);

    isLoading = signal(false);
    reportType = signal<'orders' | 'payments'>('orders');
    reportRange = signal<'daily' | 'weekly' | 'monthly' | 'all'>('monthly'); // Changed default from 'daily' to 'monthly' to show last 30 days

    // Cache current data for CSV export
    private currentOrders: any[] = [];
    private currentUsers: any[] = [];

    // Modal state for alert details
    showOutOfStockModal = signal(false);
    showLowStockModal = signal(false);
    showExpiringSoonModal = signal(false);

    // View Model for robust loading
    vm$: Observable<DashboardState> = combineLatest({
        type: toObservable(this.reportType).pipe(startWith(this.reportType())),
        range: toObservable(this.reportRange).pipe(startWith(this.reportRange())),
        payments: this.paymentService.payments$.pipe(startWith([])),
        orders: this.orderService.orders$.pipe(startWith([])),
        products: this.productService.products$.pipe(startWith([])),
        stock: this.stockService.stock$.pipe(startWith([])),
        purchases: this.purchaseService.purchases$.pipe(startWith([])),
        categories: this.categoryService.categories$.pipe(startWith([])),
        users: this.authService.users$.pipe(startWith([])),
        logs: this.auditLogService.logs$.pipe(startWith([])),
        suppliers: this.supplierService.suppliers$.pipe(startWith([]))
    }).pipe(
        map(data => {
            // Apply filtering logic based on range selection
            const filteredOrders = this.reportService.filterByDate(data.orders, 'createdAt', data.range as any);
            const filteredPayments = this.reportService.filterByDate(data.payments, 'paymentDate', data.range as any);
            const filteredLogs = this.reportService.filterByDate(data.logs, 'createdAt', data.range as any);

            // Cache orders and users for CSV export
            this.currentOrders = filteredOrders;
            this.currentUsers = data.users;

            return {
                ...data,
                orders: filteredOrders,
                payments: filteredPayments,
                logs: filteredLogs,
                loading: false
            } as DashboardState;
        }),
        startWith({
            loading: true,
            payments: [], orders: [], products: [],
            stock: [], purchases: [], categories: [],
            users: [], logs: [], suppliers: []
        } as any)
    );

    ngOnInit() {
        // No manual loadDashboardData needed, observables handle it
    }

    // Helper for template logic
    getRangeLabel(): string {
        switch (this.reportRange()) {
            case 'daily': return 'Today';
            case 'weekly': return 'This Week';
            case 'monthly': return 'This Month';
            case 'all': return 'All Time';
            default: return '';
        }
    }

    getTotalEarnings(orders: any[] | null): number {
        // Calculate earnings ONLY from orders that have been PAID
        // Revenue should only include confirmed payments, not pending orders
        const paidOrders = (orders || [])
            .filter((o: any) => {
                // OrderStatus enum: Pending=0, Paid=1, Processing=2, Shipped=3, Delivered=4, Cancelled=5, Refunded=6
                // Check both string and numeric values
                const isPaid = o.status === 'Paid' || o.status === 1 ||
                    o.payment?.paymentStatus === 'Paid' ||
                    o.payment?.paymentStatus === 'paid';
                return isPaid;
            });

        const total = paidOrders.reduce((sum: number, o: any) => sum + (o.total || 0), 0);
        console.log('💰 Dashboard Revenue Calculation:', {
            totalOrders: (orders || []).length,
            paidOrders: paidOrders.length,
            revenue: total,
            paidOrdersDetails: paidOrders.map(o => ({ id: o.id?.substring(0, 8), status: o.status, total: o.total }))
        });
        return total;
    }

    getPaidOrdersCount(orders: any[] | null): number {
        // Count ONLY orders that have been paid
        // This should match the same logic as getTotalEarnings for consistency
        const paidCount = (orders || [])
            .filter((o: any) => {
                // OrderStatus enum: Pending=0, Paid=1, Processing=2, Shipped=3, Delivered=4, Cancelled=5, Refunded=6
                const isPaid = o.status === 'Paid' || o.status === 1 ||
                    o.payment?.paymentStatus === 'Paid' ||
                    o.payment?.paymentStatus === 'paid';
                return isPaid;
            })
            .length;

        console.log('📊 Dashboard Paid Orders Count:', paidCount, 'out of', (orders || []).length, 'total orders');
        return paidCount;
    }

    getPendingOrdersCount(orders: any[] | null): number {
        return (orders || []).filter((o: any) => o.status === 'Pending').length;
    }


    getTotalStockQuantity(stocks: any[] | null): number {
        const total = (stocks || []).reduce((sum: number, s: any) => sum + (s.quantity || 0), 0);
        console.log('Dashboard: Calculated Total Stock Quantity:', total, 'from', (stocks || []).length, 'items');
        return total;
    }

    downloadReport() {
        let dataToExport: any[] = [];
        const filename = `report-${this.reportType()}-${this.reportRange()}-${new Date().toISOString().split('T')[0]}.csv`;

        if (this.reportType() === 'orders') {
            // Use cached orders data
            if (!this.currentOrders || this.currentOrders.length === 0) {
                alert('No orders found for the selected date range.');
                return;
            }

            // Format orders for CSV export
            dataToExport = this.currentOrders.map(order => ({
                'Order ID': '#' + (order.orderNumber || order.id?.substring(0, 8) || 'N/A'),
                'User': this.getUserName(this.currentUsers, order.userId),
                'Date': new Date(order.createdAt).toLocaleString('en-US', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                }),
                'Total': order.total?.toFixed(2) || '0.00',
                'Status': order.status || 'Pending'
            }));

            // Calculate and add total row
            const total = this.currentOrders.reduce((sum, order) => sum + (order.total || 0), 0);
            dataToExport.push({
                'Order ID': '',
                'User': '',
                'Date': 'TOTAL REVENUE:',
                'Total': total.toFixed(2),
                'Status': ''
            });

            console.log('📥 CSV Export - Orders:', this.currentOrders.length, 'Rows to Export:', dataToExport.length, dataToExport);
        } else {
            // For payments, we need to get from observable
            this.vm$.pipe(take(1)).subscribe(vm => {
                dataToExport = vm.payments;
                this.reportService.downloadCSV(dataToExport, filename);
            });
            return;
        }

        this.reportService.downloadCSV(dataToExport, filename);
    }

    getUserName(users: any[] | null, userId: string): string {
        if (!userId) return 'System';
        const user = (users || []).find(u => u.id === userId);
        return user ? (user.fullName || user.email) : userId.substring(0, 8);
    }

    // Helper to get product name from stock item
    getProductName(stock: any[] | null, products: any[] | null, productId: string): string {
        const product = (products || []).find(p => p.id === productId);
        return product ? product.name : 'Unknown Product';
    }

    // Alert computed properties
    getLowStockItems(stock: any[] | null): any[] {
        // Items with stock between 1 and 9 (low but not out)
        const items = (stock || []).filter(s => s.quantity > 0 && s.quantity < 10);
        console.log('🟡 Low Stock Items:', items.length, items);
        return items;
    }

    getOutOfStockItems(stock: any[] | null): any[] {
        // Items with 0 stock
        const items = (stock || []).filter(s => s.quantity === 0);
        console.log('🔴 Out of Stock Items:', items.length, items);
        return items;
    }

    getExpiringSoonItems(stock: any[] | null): any[] {
        // Items expiring within 30 days
        const today = new Date();
        const thirtyDaysFromNow = new Date();
        thirtyDaysFromNow.setDate(today.getDate() + 30);

        const items = (stock || []).filter(s => {
            if (!s.expiryDate) return false;
            const expiryDate = new Date(s.expiryDate);
            return expiryDate > today && expiryDate <= thirtyDaysFromNow;
        });
        console.log('📅 Expiring Soon Items:', items.length, items);
        return items;
    }

    // Navigation methods for alert cards
    openOutOfStockModal() {
        console.log('🔴 Navigating to Out of Stock items');
        this.router.navigate(['/admin/stock'], { queryParams: { filter: 'outOfStock' } });
    }

    closeOutOfStockModal() {
        this.showOutOfStockModal.set(false);
    }

    openLowStockModal() {
        console.log('⚠️ Navigating to Low Stock items');
        this.router.navigate(['/admin/stock'], { queryParams: { filter: 'lowStock' } });
    }

    closeLowStockModal() {
        this.showLowStockModal.set(false);
    }

    openExpiringSoonModal() {
        console.log('📅 Navigating to Expiring Soon items');
        this.router.navigate(['/admin/stock'], { queryParams: { filter: 'expiringSoon' } });
    }

    closeExpiringSoonModal() {
        this.showExpiringSoonModal.set(false);
    }

    // Helper to calculate days until expiry
    getDaysUntilExpiry(expiryDate: string): number {
        if (!expiryDate) return 0;
        const today = new Date();
        const expiry = new Date(expiryDate);
        const diffTime = expiry.getTime() - today.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays;
    }

    // Calculate total of displayed orders
    getOrdersTotal(orders: any[] | null): number {
        if (!orders || orders.length === 0) return 0;
        return orders.reduce((sum, order) => sum + (order.total || 0), 0);
    }

    clearAllData() {
        this.ui.showConfirm(
            'Clear All Database Data',
            '⚠️ WARNING: This will delete ALL data from the database! This action CANNOT be undone! Are you absolutely sure?',
            (result: boolean) => {
                if (result) {
                    this.isLoading.set(true);
                    this.databaseService.clearAllData().subscribe({
                        next: (response) => {
                            this.ui.showNotification(response.message || 'All data cleared successfully!', 'success');
                            this.isLoading.set(false);
                            window.location.reload();
                        },
                        error: (err) => {
                            this.ui.showNotification('Failed to clear data: ' + (err.error?.message || err.message), 'error');
                            this.isLoading.set(false);
                        }
                    });
                }
            },
            'Yes, Delete Everything',
            'Cancel',
            true
        );
    }

    closeDay(orders: any[], payments: any[]) {
        this.ui.showConfirm(
            'Close Pharmacy Day',
            'Are you sure you want to close the business day? This will generate a formal daily report in the database and audit logs.',
            (result: boolean) => {
                if (result) {
                    this.isLoading.set(true);

                    // 1. Generate formal report in DB
                    this.reportService.generateDailyReport().subscribe({
                        next: (report) => {
                            // 2. Also log simple activity for immediate visibility
                            const totalRevenue = report.totalRevenue || 0;
                            const orderCount = report.totalOrders || 0;
                            const summary = `PROFESSIONAL DAY CLOSED | Revenue: EGP ${totalRevenue.toFixed(2)} | Orders: ${orderCount} | New Products: ${report.newProductsCount} | Suppliers: ${report.newSuppliersCount}`;

                            this.auditLogService.logAction('DayClosed', summary).subscribe({
                                next: () => {
                                    this.ui.showNotification('Daily Snapshot stored successfully! Dashboard resetting...', 'success');
                                    this.isLoading.set(false);
                                    window.location.reload();
                                },
                                error: () => {
                                    this.ui.showNotification('Report saved, but log entry failed.', 'warning');
                                    this.isLoading.set(false);
                                    window.location.reload();
                                }
                            });
                        },
                        error: (err) => {
                            console.error('Report Generation Error:', err);
                            this.ui.showNotification('Failed to generate formal report. Check backend logs.', 'error');
                            this.isLoading.set(false);
                        }
                    });
                }
            },
            'Close Day',
            'Cancel',
            true
        );
    }
}
