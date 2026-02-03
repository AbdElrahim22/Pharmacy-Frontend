import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, shareReplay, BehaviorSubject, switchMap, tap, catchError, of } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthService } from './auth.service';
import { Payment } from '../models';

@Injectable({
  providedIn: 'root'
})
export class PaymentService {
  private apiUrl = `${environment.apiUrl}/Payment`;
  private refresh$ = new BehaviorSubject<void>(undefined);

  payments$ = this.refresh$.pipe(
    switchMap(() => this.http.get<Payment[]>(this.apiUrl, {
      headers: this.auth.getAuthHeaders()
    }).pipe(
        catchError(err => {
            console.error('Error fetching payments:', err);
            return of([]);
        })
    )),
    shareReplay(1)
  );

  constructor(private http: HttpClient, private auth: AuthService) {}

  refreshData() {
    this.refresh$.next();
  }

  getAllPayments(): Observable<Payment[]> {
    return this.payments$;
  }

  getPaymentById(id: string): Observable<Payment> {
    return this.http.get<Payment>(`${this.apiUrl}/${id}`, {
      headers: this.auth.getAuthHeaders()
    });
  }

  createPayment(payment: Partial<Payment>): Observable<Payment> {
    return this.http.post<Payment>(this.apiUrl, payment, {
      headers: this.auth.getAuthHeaders()
    }).pipe(
      tap(() => this.refreshData())
    );
  }
}
