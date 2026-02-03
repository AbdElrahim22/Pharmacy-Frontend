import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, shareReplay, BehaviorSubject, switchMap, tap, catchError, of } from 'rxjs';
import { Order, OrderItem } from '../models';
import { AuthService } from './auth.service';
import { environment } from '../../../environments/environment';

@Injectable({
    providedIn: 'root'
})
export class OrderService {
    private apiUrl = `${environment.apiUrl}/Order`;
    private refresh$ = new BehaviorSubject<void>(undefined);

    // Reactive data stream
    orders$ = this.refresh$.pipe(
        switchMap(() => this.http.get<Order[]>(this.apiUrl, {
            headers: this.authService.getAuthHeaders()
        }).pipe(
            catchError(err => {
                console.error('Error fetching orders:', err);
                return of([]);
            })
        )),
        shareReplay(1)
    );

    constructor(
        private http: HttpClient,
        private authService: AuthService
    ) { }

    refreshData() {
        this.refresh$.next();
    }

    getAllOrders(): Observable<Order[]> {
        return this.orders$;
    }

    getMyOrders(): Observable<Order[]> {
        return this.http.get<Order[]>(`${this.apiUrl}/my-orders`, {
            headers: this.authService.getAuthHeaders()
        });
    }

    getOrderById(id: string): Observable<Order> {
        return this.http.get<Order>(`${this.apiUrl}/${id}`, {
            headers: this.authService.getAuthHeaders()
        });
    }

    createOrder(order: Partial<Order>): Observable<Order> {
        return this.http.post<Order>(this.apiUrl, order, {
            headers: this.authService.getAuthHeaders()
        }).pipe(
            tap(() => this.refreshData())
        );
    }

    deleteOrder(id: string): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`, {
            headers: this.authService.getAuthHeaders()
        }).pipe(
            tap(() => this.refreshData())
        );
    }

    updateOrderStatus(id: string, status: string): Observable<void> {
        // Backend now configured with JsonStringEnumConverter, so we can send strings directly.
        // Sending string as JSON body (e.g. "Paid")
        return this.http.patch<void>(`${this.apiUrl}/${id}/status`, JSON.stringify(status), {
            headers: this.authService.getAuthHeaders().set('Content-Type', 'application/json')
        }).pipe(
            tap(() => this.refreshData())
        );
    }

    deleteAllOrders(): Observable<any> {
        return this.http.delete<any>(`${this.apiUrl}/deleteall`, {
            headers: this.authService.getAuthHeaders()
        }).pipe(
            tap(() => this.refreshData())
        );
    }

}
