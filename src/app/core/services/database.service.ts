import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';
import { environment } from '../../../environments/environment';

@Injectable({
    providedIn: 'root'
})
export class DatabaseService {
    private apiUrl = `${environment.apiUrl}/Database`;

    constructor(
        private http: HttpClient,
        private authService: AuthService
    ) { }

    clearAllData(): Observable<any> {
        return this.http.delete<any>(`${this.apiUrl}/clear-all`, {
            headers: this.authService.getAuthHeaders()
        });
    }
}
