import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class ReportService {
  private http = inject(HttpClient);
  private auth = inject(AuthService);
  private apiUrl = `${environment.apiUrl}/Report`;

  constructor() { }

  generateDailyReport(date?: Date): Observable<any> {
    const dateStr = date ? date.toISOString() : new Date().toISOString();
    return this.http.post(`${this.apiUrl}/generate-daily?date=${dateStr}`, {}, {
      headers: this.auth.getAuthHeaders()
    });
  }

  getReports(type: string = 'Daily', top: number = 30): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}?type=${type}&top=${top}`, {
      headers: this.auth.getAuthHeaders()
    });
  }

  downloadCSV(data: any[], filename: string) {
    if (!data || data.length === 0) {
      console.warn('No data to export');
      return;
    }

    const separator = ',';
    const keys = Object.keys(data[0]);
    const csvContent =
      keys.join(separator) +
      '\n' +
      data.map(row => {
        return keys.map(k => {
          let cell = row[k] === null || row[k] === undefined ? '' : row[k];
          cell = cell instanceof Date ? cell.toISOString() : cell.toString();
          if (cell.search(/("|,|\n)/g) >= 0) {
            cell = `"${cell.replace(/"/g, '""')}"`;
          }
          return cell;
        }).join(separator);
      }).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', filename);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  }

  filterByDate(data: any[], dateField: string, range: 'daily' | 'weekly' | 'monthly' | 'all'): any[] {
    // If 'all' is selected, return all data without filtering
    if (range === 'all') {
      return data;
    }

    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    let startDate: Date;

    switch (range) {
      case 'daily':
        startDate = startOfDay;
        break;
      case 'weekly':
        const day = startOfDay.getDay();
        const diff = startOfDay.getDate() - day + (day === 0 ? -6 : 1);
        startDate = new Date(startOfDay.setDate(diff));
        break;
      case 'monthly':
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        break;
    }

    return data.filter(item => {
      const itemDate = new Date(item[dateField]);
      return itemDate >= startDate;
    });
  }
}
