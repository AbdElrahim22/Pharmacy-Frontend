import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, shareReplay, BehaviorSubject, switchMap, tap, catchError, of, timeout } from 'rxjs';
import { Product } from '../models';
import { AuthService } from './auth.service';
import { environment } from '../../../environments/environment';

@Injectable({
    providedIn: 'root'
})
export class ProductService {
    private apiUrl = `${environment.apiUrl}/Product`;
    private refresh$ = new BehaviorSubject<void>(undefined);

    // Reactive data stream
    products$ = this.refresh$.pipe(
        switchMap(() => {
            console.log(`[ProductService] Fetching from: ${this.apiUrl}`);
            return this.http.get<Product[]>(this.apiUrl).pipe(
                tap(data => console.log(`[ProductService] Received ${data.length} products. First item:`, data[0])),
                catchError(err => {
                    console.error('Error fetching products:', err);
                    return of([]);
                })
            );
        }),
        shareReplay(1)
    );

    constructor(
        private http: HttpClient,
        private authService: AuthService
    ) { }

    refreshData() {
        this.refresh$.next();
    }

    getAllProducts(): Observable<Product[]> {
        return this.products$;
    }

    getProductById(id: string): Observable<Product> {
        return this.http.get<Product>(`${this.apiUrl}/${id}`).pipe(
            timeout(5000)
        );
    }

    createProduct(product: any): Observable<Product> {
        return this.http.post<Product>(this.apiUrl, product, {
            headers: this.authService.getAuthHeaders()
        }).pipe(
            tap(() => this.refreshData())
        );
    }

    updateProduct(id: string, product: any): Observable<Product> {
        return this.http.put<Product>(`${this.apiUrl}/${id}`, product, {
            headers: this.authService.getAuthHeaders()
        }).pipe(
            tap(() => this.refreshData())
        );
    }

    deleteProduct(id: string): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`, {
            headers: this.authService.getAuthHeaders()
        }).pipe(
            tap(() => this.refreshData())
        );
    }

    searchProducts(query: string): Observable<Product[]> {
        return this.http.get<Product[]>(this.apiUrl);
        // Filter client-side for now, or add search endpoint to backend
    }

    getProductsByCategory(categoryId: string): Observable<Product[]> {
        return this.http.get<Product[]>(this.apiUrl);
        // Filter by category - can be enhanced with backend filtering
    }

    importCsv(file: File): Observable<any> {
        const formData = new FormData();
        formData.append('file', file);
        return this.http.post(`${environment.apiUrl}/Seed/import-csv`, formData, {
            headers: this.authService.getAuthHeaders()
        }).pipe(
            tap(() => this.refreshData())
        );
    }
}
