import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, shareReplay, BehaviorSubject, switchMap, tap, catchError, of } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthService } from './auth.service';
import { Purchase, PurchaseDetail, PurchasePayment } from '../models';

@Injectable({
  providedIn: 'root'
})
export class PurchaseService {
  private apiUrl = `${environment.apiUrl}/Purchase`;
  private refresh$ = new BehaviorSubject<void>(undefined);

  purchases$ = this.refresh$.pipe(
    switchMap(() => this.http.get<Purchase[]>(this.apiUrl, {
      headers: this.auth.getAuthHeaders()
    }).pipe(
        catchError(err => {
            console.error('Error fetching purchases:', err);
            return of([]);
        })
    )),
    shareReplay(1)
  );

  constructor(private http: HttpClient, private auth: AuthService) {}

  refreshData() {
    this.refresh$.next();
  }

  getAllPurchases(): Observable<Purchase[]> {
    return this.purchases$;
  }

  createPurchase(purchase: Partial<Purchase>): Observable<Purchase> {
    return this.http.post<Purchase>(this.apiUrl, purchase, {
      headers: this.auth.getAuthHeaders()
    }).pipe(tap(() => this.refreshData()));
  }

  addDetail(detail: Partial<PurchaseDetail>): Observable<PurchaseDetail> {
    return this.http.post<PurchaseDetail>(`${this.apiUrl}/AddDetail`, detail, {
      headers: this.auth.getAuthHeaders()
    }).pipe(tap(() => this.refreshData()));
  }

  addPayment(payment: Partial<PurchasePayment>): Observable<PurchasePayment> {
    return this.http.post<PurchasePayment>(`${this.apiUrl}/AddPayment`, payment, {
      headers: this.auth.getAuthHeaders()
    }).pipe(tap(() => this.refreshData()));
  }
}
