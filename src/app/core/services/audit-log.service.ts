import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, shareReplay, BehaviorSubject, switchMap, catchError, of, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthService } from './auth.service';
import { AuditLog } from '../models';

@Injectable({
  providedIn: 'root'
})
export class AuditLogService {
  private apiUrl = `${environment.apiUrl}/AuditLog`;
  private refresh$ = new BehaviorSubject<void>(undefined);

  logs$ = this.refresh$.pipe(
    switchMap(() => this.http.get<AuditLog[]>(`${this.apiUrl}?top=100`, {
      headers: this.auth.getAuthHeaders()
    }).pipe(
        catchError(err => {
            console.error('Error fetching logs:', err);
            return of([]);
        })
    )),
    shareReplay(1)
  );

  constructor(private http: HttpClient, private auth: AuthService) {}

  refreshData() {
    this.refresh$.next();
  }

  getLogs(top: number = 100): Observable<AuditLog[]> {
    return this.logs$;
  }

  logAction(action: string, description: string): Observable<any> {
    return this.http.post(this.apiUrl, { actionType: action, description }, {
        headers: this.auth.getAuthHeaders()
    }).pipe(tap(() => this.refreshData()));
  }
}
