import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService, OrderService } from '../../core/services';
import { LoginHistoryService } from '../../core/services/login-history.service';
import { Order, User } from '../../core/models';
import { Observable } from 'rxjs';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-user-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './user-dashboard.component.html',
  styleUrls: ['./user-dashboard.component.scss']
})
export class UserDashboardComponent implements OnInit {
  authService = inject(AuthService);
  orderService = inject(OrderService);
  loginHistoryService = inject(LoginHistoryService);
  route = inject(ActivatedRoute);

  user: User | null = null;
  orders: Order[] = [];
  loginHistory: any[] = [];
  activeTab: 'overview' | 'orders' | 'history' = 'overview';
  
  isLoading = true;

  ngOnInit() {
    this.user = this.authService.getCurrentUser();
    
    // Check for tab query param
    this.route.queryParams.subscribe(params => {
      if (params['tab']) {
        this.activeTab = params['tab'];
      }
    });

    this.loadData();
  }

  loadData() {
    this.isLoading = true;
    
    // Load Orders
    this.orderService.getMyOrders().subscribe({
      next: (myOrders) => {
        this.orders = myOrders; 
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error loading orders', err);
        this.isLoading = false;
      }
    });

    // Load Login History
    this.loginHistoryService.getMyHistory().subscribe({
      next: (res) => {
        this.loginHistory = res.data;
      },
      error: (err) => console.error('Error loading login history', err)
    });
  }

  setActiveTab(tab: 'overview' | 'orders' | 'history') {
    this.activeTab = tab;
  }

  logout() {
    this.authService.logout();
    window.location.reload();
  }
}
