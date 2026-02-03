import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-admin-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <aside class="sidebar">
      <div class="logo">
        <span class="icon">⚕️</span>
        <h2>MediCare <span class="badge">Admin</span></h2>
      </div>

      <nav class="nav-links">
        <a routerLink="/admin/dashboard" routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}">
          <span class="icon">📊</span> Dashboard
        </a>
        <a routerLink="/admin/products" routerLinkActive="active">
          <span class="icon">💊</span> Products
        </a>
        <a routerLink="/admin/categories" routerLinkActive="active">
          <span class="icon">📑</span> Categories
        </a>
        <a routerLink="/admin/orders" routerLinkActive="active">
          <span class="icon">📦</span> Orders
        </a>
        <a routerLink="/admin/stock" routerLinkActive="active">
          <span class="icon">🏭</span> Stock
        </a>
        <a routerLink="/admin/users" routerLinkActive="active">
          <span class="icon">👥</span> Users
        </a>
        <a routerLink="/admin/suppliers" routerLinkActive="active">
          <span class="icon">🚚</span> Suppliers
        </a>

        <div class="divider"></div>
        <a routerLink="/" class="text-danger">
          <span class="icon">🚪</span> Exit Admin
        </a>
      </nav>
    </aside>
  `,
  styles: [`
    .sidebar {
      width: 260px;
      height: 100vh;
      background: white;
      border-right: 1px solid #e5e7eb;
      display: flex;
      flex-direction: column;
      position: sticky;
      top: 0;
    }

    .logo {
      padding: 1.5rem;
      display: flex;
      align-items: center;
      gap: 0.75rem;
      border-bottom: 1px solid #f3f4f6;

      .icon { font-size: 1.5rem; }
      h2 { 
        margin: 0; 
        font-size: 1.25rem; 
        font-weight: 700; 
        color: #111827;
        display: flex; 
        align-items: center; 
        gap: 8px;
      }
      .badge {
        background: #e0e7ff;
        color: #4338ca;
        font-size: 0.75rem;
        padding: 2px 6px;
        border-radius: 4px;
        text-transform: uppercase;
      }
    }

    .nav-links {
      padding: 1rem;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;

      a {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        padding: 0.75rem 1rem;
        text-decoration: none;
        color: #4b5563;
        font-weight: 500;
        border-radius: 8px;
        transition: all 0.2s;

        &:hover {
          background: #f9fafb;
          color: #111827;
        }

        &.active {
          background: #eff6ff;
          color: #2563eb;
        }

        &.text-danger {
          color: #dc2626;
          &:hover { background: #fef2f2; }
        }

        .icon { font-size: 1.25rem; }
      }
    }

    .divider {
      margin: 0.5rem 0;
      border-top: 1px solid #f3f4f6;
    }
  `]
})
export class AdminSidebarComponent {}
