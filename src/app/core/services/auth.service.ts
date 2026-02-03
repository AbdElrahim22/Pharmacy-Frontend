import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, BehaviorSubject, tap, shareReplay, switchMap, catchError, of } from 'rxjs';
import { LoginDto, RegisterDto, AuthResponse, User, UserRole } from '../models';
import { environment } from '../../../environments/environment';

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    private apiUrl = `${environment.apiUrl}/Auth`;
    private tokenKey = 'pharmacy_token';
    private userKey = 'pharmacy_user';

    private refresh$ = new BehaviorSubject<void>(undefined);
    users$ = this.refresh$.pipe(
        switchMap(() => this.http.get<User[]>(`${this.apiUrl}/users`, {
            headers: this.getAuthHeaders()
        }).pipe(
            catchError(err => {
                console.error('Error fetching users:', err);
                return of([]);
            })
        )),
        shareReplay(1)
    );

    private isAuthenticatedSubject = new BehaviorSubject<boolean>(this.hasToken());
    private currentUserSubject = new BehaviorSubject<User | null>(this.getStoredUser());

    isAuthenticated$ = this.isAuthenticatedSubject.asObservable();
    currentUser$ = this.currentUserSubject.asObservable();

    constructor(private http: HttpClient) { }

    refreshData() {
        this.refresh$.next();
    }

    login(credentials: LoginDto): Observable<AuthResponse> {
        return this.http.post<AuthResponse>(`${this.apiUrl}/login`, credentials).pipe(
            tap(response => {
                this.setToken(response.token);
                this.decodeAndStoreUser(response.token);
                this.isAuthenticatedSubject.next(true);
            })
        );
    }

    register(userData: RegisterDto): Observable<any> {
        return this.http.post(`${this.apiUrl}/register`, userData);
    }

    getAllUsers(): Observable<User[]> {
        return this.users$;
    }

    logout(): void {
        sessionStorage.removeItem(this.tokenKey);
        sessionStorage.removeItem(this.userKey);
        this.isAuthenticatedSubject.next(false);
        this.currentUserSubject.next(null);
    }

    getToken(): string | null {
        return sessionStorage.getItem(this.tokenKey);
    }

    private setToken(token: string): void {
        sessionStorage.setItem(this.tokenKey, token);
    }

    private hasToken(): boolean {
        return !!this.getToken();
    }

    private getStoredUser(): User | null {
        const userStr = sessionStorage.getItem(this.userKey);
        return userStr ? JSON.parse(userStr) : null;
    }

    private decodeAndStoreUser(token: string): void {
        try {
            const payload = JSON.parse(atob(token.split('.')[1]));
            const user: User = {
                id: payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'],
                email: payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress'],
                fullName: payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'],
                role: payload['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] === 'Admin'
                    ? UserRole.Admin : UserRole.Customer
            };
            sessionStorage.setItem(this.userKey, JSON.stringify(user));
            this.currentUserSubject.next(user);
        } catch (e) {
            console.error('Error decoding token:', e);
        }
    }

    getAuthHeaders(): HttpHeaders {
        const token = this.getToken();
        return new HttpHeaders({
            'Authorization': `Bearer ${token}`
        });
    }

    isAdmin(): boolean {
        const user = this.currentUserSubject.value;
        return user?.role === UserRole.Admin;
    }

    getCurrentUser(): User | null {
        return this.currentUserSubject.value;
    }
}
