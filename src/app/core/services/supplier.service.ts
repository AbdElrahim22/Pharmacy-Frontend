import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, shareReplay, BehaviorSubject, switchMap, tap, catchError, of } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthService } from './auth.service';
import { Supplier } from '../models';

@Injectable({
  providedIn: 'root'
})
export class SupplierService {
  private apiUrl = `${environment.apiUrl}/Supplier`;
  private refresh$ = new BehaviorSubject<void>(undefined);

  // Reactive data stream
  suppliers$ = this.refresh$.pipe(
    switchMap(() => this.http.get<Supplier[]>(this.apiUrl, {
      headers: this.authService.getAuthHeaders()
    }).pipe(
        catchError(err => {
            console.error('Error fetching suppliers:', err);
            return of([]);
        })
    )),
    shareReplay(1)
  );

  constructor(private http: HttpClient, private authService: AuthService) {}

  refreshData() {
    this.refresh$.next();
  }

  getAllSuppliers(): Observable<Supplier[]> {
    return this.suppliers$;
  }

  getSupplierById(id: string): Observable<Supplier> {
    return this.http.get<Supplier>(`${this.apiUrl}/${id}`, {
      headers: this.authService.getAuthHeaders()
    });
  }

  createSupplier(supplier: any): Observable<Supplier> {
    return this.http.post<Supplier>(this.apiUrl, supplier, {
      headers: this.authService.getAuthHeaders()
    }).pipe(
      tap(() => this.refreshData())
    );
  }

  updateSupplier(id: string, supplier: any): Observable<Supplier> {
    return this.http.put<Supplier>(`${this.apiUrl}/${id}`, supplier, {
      headers: this.authService.getAuthHeaders()
    }).pipe(
      tap(() => this.refreshData())
    );
  }

  deleteSupplier(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`, {
      headers: this.authService.getAuthHeaders()
    }).pipe(
      tap(() => this.refreshData())
    );
  }
}
