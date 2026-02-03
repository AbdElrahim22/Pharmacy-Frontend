import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, shareReplay, BehaviorSubject, switchMap, tap, catchError, of } from 'rxjs';
import { Category } from '../models';
import { AuthService } from './auth.service';
import { environment } from '../../../environments/environment';

@Injectable({
    providedIn: 'root'
})
export class CategoryService {
    private apiUrl = `${environment.apiUrl}/Category`;
    private refresh$ = new BehaviorSubject<void>(undefined);

    // Reactive data stream
    categories$ = this.refresh$.pipe(
        switchMap(() => this.http.get<Category[]>(this.apiUrl).pipe(
            catchError(err => {
                console.error('Error fetching categories:', err);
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

    getAllCategories(): Observable<Category[]> {
        return this.categories$;
    }

    getCategoryById(id: string): Observable<Category> {
        return this.http.get<Category>(`${this.apiUrl}/${id}`);
    }

    createCategory(category: Category): Observable<Category> {
        return this.http.post<Category>(this.apiUrl, category, {
            headers: this.authService.getAuthHeaders()
        }).pipe(
            tap(() => this.refreshData())
        );
    }

    updateCategory(id: string, category: Category): Observable<Category> {
        return this.http.put<Category>(`${this.apiUrl}/${id}`, category, {
            headers: this.authService.getAuthHeaders()
        }).pipe(
            tap(() => this.refreshData())
        );
    }

    deleteCategory(id: string): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`, {
            headers: this.authService.getAuthHeaders()
        }).pipe(
            tap(() => this.refreshData())
        );
    }
}
