import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';
import { Observable } from 'rxjs';
import { User } from '../../../core/models';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-container">
      <header class="page-header">
        <h1>User Management</h1>
        <p>View all registered users in the system (Modern Control Flow ✨)</p>
      </header>

      <div class="table-card">
        <table class="data-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            @for (user of users$ | async; track user.id) {
              <tr>
                <td>
                  <div class="user-info">
                    <div class="avatar">{{ user.fullName?.charAt(0) || 'U' }}</div>
                    <span>{{ user.fullName || 'N/A' }}</span>
                  </div>
                </td>
                <td>{{ user.email }}</td>
                <td>
                  <span class="badge" [ngClass]="(user.role === 1 || user.role === 'Admin') ? 'admin' : 'customer'">
                    {{ (user.role === 1 || user.role === 'Admin') ? 'Admin' : 'Customer' }}
                  </span>
                </td>
                <td>
                  <button class="btn-icon">View History</button>
                </td>
              </tr>
            } @empty {
               <tr>
                <td colspan="4" style="text-align: center; padding: 2rem; color: #6b7280;">No users found.</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: [`
    .page-container { padding: 0; }
    .page-header { margin-bottom: 2rem; h1 { font-size: 1.75rem; color: #111827; margin: 0; } p { color: #6b7280; margin-top: 5px; } }
    .table-card { background: white; border-radius: 12px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); overflow: hidden; border: 1px solid #e5e7eb; }
    .data-table { width: 100%; border-collapse: collapse; }
    th, td { padding: 1rem 1.5rem; text-align: left; border-bottom: 1px solid #f3f4f6; }
    th { background: #f9fafb; font-size: 0.75rem; text-transform: uppercase; color: #6b7280; font-weight: 600; }
    .user-info { display: flex; align-items: center; gap: 12px; .avatar { width: 32px; height: 32px; background: #e0e7ff; color: #4338ca; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: bold; font-size: 0.8rem; } }
    .badge { padding: 4px 10px; border-radius: 99px; font-size: 0.75rem; font-weight: 600; &.admin { background: #fee2e2; color: #991b1b; } &.customer { background: #dcfce7; color: #166534; } }
    .btn-icon { background: none; border: none; color: #4f46e5; cursor: pointer; font-size: 0.85rem; font-weight: 500; &:hover { text-decoration: underline; } }
  `]
})
export class AdminUsersComponent implements OnInit {
  private authService = inject(AuthService);
  users$!: Observable<User[]>;

  ngOnInit() {
    this.users$ = this.authService.getAllUsers();
  }
}
