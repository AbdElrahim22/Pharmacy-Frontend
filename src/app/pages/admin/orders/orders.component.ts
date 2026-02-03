import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { OrderService, UiService } from '../../../core/services';
import { Order, OrderStatus } from '../../../core/models';
import { take } from 'rxjs';

@Component({
    selector: 'app-admin-orders',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './orders.component.html',
    styleUrls: ['./orders.component.scss']
})
export class OrdersComponent implements OnInit {
    private orderService = inject(OrderService);
    private ui = inject(UiService);

    // Reactive stream
    orders$ = this.orderService.orders$;
    isSaving = signal(false);

    // Status options for the dropdown
    statusOptions = Object.values(OrderStatus);

    ngOnInit() {
        // Reactive stream handles initial load
    }

    updateStatus(order: Order, newStatus: any) {
        if (!order.id || this.isSaving()) return;

        this.isSaving.set(true);
        // Pass the status string directly (matches backend OrderStatus enum)
        this.orderService.updateOrderStatus(order.id, newStatus as string)
            .pipe(take(1))
            .subscribe({
                next: () => this.ui.showNotification('Order status updated', 'success'),
                error: (err: any) => {
                    this.ui.showNotification('Failed to update status: ' + (err.error?.message || err.message), 'error');
                },
                complete: () => this.isSaving.set(false)
            });
    }


    getStatusClass(status: OrderStatus): string {
        switch (status) {
            case OrderStatus.Paid:
            case OrderStatus.Delivered:
                return 'status-success';
            case OrderStatus.Pending:
            case OrderStatus.Processing:
            case OrderStatus.Shipped:
                return 'status-warning';
            case OrderStatus.Cancelled:
                return 'status-danger';
            case OrderStatus.Refunded:
                return 'status-neutral';
            default: return 'status-neutral';
        }
    }

    deleteAllOrders() {
        this.ui.showConfirm(
            'Delete All Orders',
            'Are you sure you want to delete ALL orders? This action cannot be undone!',
            (confirmed: boolean) => {
                if (confirmed) {
                    this.isSaving.set(true);
                    this.orderService.deleteAllOrders()
                        .pipe(take(1))
                        .subscribe({
                            next: (response) => {
                                this.ui.showNotification(
                                    response.message || 'All orders deleted successfully',
                                    'success'
                                );
                            },
                            error: (err: any) => {
                                this.ui.showNotification(
                                    'Failed to delete orders: ' + (err.error?.message || err.message),
                                    'error'
                                );
                            },
                            complete: () => this.isSaving.set(false)
                        });
                }
            },
            'Delete All',
            'Cancel',
            true
        );
    }
}
