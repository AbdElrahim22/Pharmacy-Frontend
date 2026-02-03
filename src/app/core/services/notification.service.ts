import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private apiUrl = `${environment.apiUrl}/Notification`;

  constructor(private http: HttpClient, private auth: AuthService) {}

  getNotifications(onlyUnread: boolean = true): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}?onlyUnread=${onlyUnread}`, {
      headers: this.auth.getAuthHeaders()
    });
  }

  markAsRead(id: string): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/${id}/mark-read`, {}, {
      headers: this.auth.getAuthHeaders()
    });
  }

  createNotification(notification: any): Observable<any> {
    return this.http.post<any>(this.apiUrl, notification, {
      headers: this.auth.getAuthHeaders()
    });
  }
}
