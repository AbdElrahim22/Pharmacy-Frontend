import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, shareReplay, BehaviorSubject, switchMap, tap, catchError, of } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthService } from './auth.service';
import { Stock, ExpiredStock, DamagedStock, ReturnedStock } from '../models';

@Injectable({
  providedIn: 'root'
})
export class StockService {
  private apiUrl = `${environment.apiUrl}/Stock`;
  private refresh$ = new BehaviorSubject<void>(undefined);

  stock$ = this.refresh$.pipe(
    switchMap(() => this.http.get<Stock[]>(this.apiUrl, {
      headers: this.auth.getAuthHeaders()
    }).pipe(
        catchError(err => {
            console.error('StockService: Error fetching stock', err);
            console.error('StockService: URL was', this.apiUrl);
            return of([]);
        })
    )),
    shareReplay(1)
  );

  constructor(private http: HttpClient, private auth: AuthService) {}

  refreshData() {
    this.refresh$.next();
  }

  getAllStock(): Observable<Stock[]> {
    return this.stock$;
  }

  addStock(stock: Partial<Stock>): Observable<Stock> {
    return this.http.post<Stock>(this.apiUrl, stock, {
      headers: this.auth.getAuthHeaders()
    }).pipe(tap(() => this.refreshData()));
  }

  addExpired(expired: Partial<ExpiredStock>): Observable<ExpiredStock> {
    return this.http.post<ExpiredStock>(`${this.apiUrl}/Expired`, expired, {
      headers: this.auth.getAuthHeaders()
    }).pipe(tap(() => this.refreshData()));
  }

  addDamaged(damaged: Partial<DamagedStock>): Observable<DamagedStock> {
    return this.http.post<DamagedStock>(`${this.apiUrl}/Damaged`, damaged, {
      headers: this.auth.getAuthHeaders()
    }).pipe(tap(() => this.refreshData()));
  }

  addReturned(returned: Partial<ReturnedStock>): Observable<ReturnedStock> {
    return this.http.post<ReturnedStock>(`${this.apiUrl}/Returned`, returned, {
      headers: this.auth.getAuthHeaders()
    }).pipe(tap(() => this.refreshData()));
  }

  updateStock(id: string, stock: Partial<Stock>): Observable<Stock> {
    return this.http.put<Stock>(`${this.apiUrl}/${id}`, stock, {
        headers: this.auth.getAuthHeaders()
    }).pipe(tap(() => this.refreshData()));
  }
}
