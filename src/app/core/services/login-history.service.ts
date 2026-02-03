import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthService } from './auth.service';
import { LoginHistory, PaginatedResponse } from '../models';

@Injectable({
  providedIn: 'root'
})
export class LoginHistoryService {
  private apiUrl = `${environment.apiUrl}/LoginHistory`;

  constructor(private http: HttpClient, private auth: AuthService) {}

  getMyHistory(page: number = 1, pageSize: number = 20): Observable<PaginatedResponse<LoginHistory>> {
    return this.http.get<PaginatedResponse<LoginHistory>>(`${this.apiUrl}/my-history?page=${page}&pageSize=${pageSize}`, {
      headers: this.auth.getAuthHeaders()
    });
  }

  getAllHistory(page: number = 1, pageSize: number = 50): Observable<PaginatedResponse<LoginHistory>> {
    return this.http.get<PaginatedResponse<LoginHistory>>(`${this.apiUrl}/all?page=${page}&pageSize=${pageSize}`, {
      headers: this.auth.getAuthHeaders()
    });
  }

  getFailedAttempts(page: number = 1, pageSize: number = 50): Observable<PaginatedResponse<LoginHistory>> {
    return this.http.get<PaginatedResponse<LoginHistory>>(`${this.apiUrl}/failed-attempts?page=${page}&pageSize=${pageSize}`, {
      headers: this.auth.getAuthHeaders()
    });
  }

  getUserHistory(userId: string, page: number = 1, pageSize: number = 20): Observable<PaginatedResponse<LoginHistory>> {
    return this.http.get<PaginatedResponse<LoginHistory>>(`${this.apiUrl}/user/${userId}?page=${page}&pageSize=${pageSize}`, {
      headers: this.auth.getAuthHeaders()
    });
  }
}
