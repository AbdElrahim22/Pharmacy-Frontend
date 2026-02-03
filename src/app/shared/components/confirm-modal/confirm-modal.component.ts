import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UiService } from '../../../core/services/ui.service';

@Component({
  selector: 'app-confirm-modal',
  standalone: true,
  imports: [CommonModule],
  template: `
    <!-- Confirmation Modal: Always in DOM, toggled by CSS -->
    <div class="modal-overlay" [class.visible]="!!ui.confirm()" (click)="ui.resolveConfirm(false)">
      <div class="modal-container" (click)="$event.stopPropagation()">
        @if (ui.confirm(); as config) {
          <div class="modal-header">
            <h3>{{ config.title }}</h3>
            <button class="close-btn" (click)="ui.resolveConfirm(false)">×</button>
          </div>
          <div class="modal-body">
            <p>{{ config.message }}</p>
          </div>
          <div class="modal-footer">
            <button class="btn-secondary" (click)="ui.resolveConfirm(false)">{{ config.cancelText }}</button>
            <button class="btn-primary" [class.btn-danger]="config.isDanger" (click)="ui.resolveConfirm(true)">{{ config.confirmText }}</button>
          </div>
        }
      </div>
    </div>

    <!-- Notification Toast -->
    @if (ui.notification(); as note) {
      <div class="notification-toast" [class]="note.type">
        <div class="toast-content">
          @if (note.title) { <strong>{{ note.title }}</strong> }
          <span>{{ note.message }}</span>
        </div>
        <button class="toast-close" (click)="ui.closeNotification()">×</button>
      </div>
    }
  `,
  styles: [`
    .modal-overlay {
      position: fixed !important;
      inset: 0 !important;
      background: rgba(0,0,0,0.6) !important;
      display: flex !important;
      align-items: center !important;
      justify-content: center !important;
      z-index: 2147483647 !important;
      backdrop-filter: blur(2px) !important;
      opacity: 0;
      visibility: hidden;
      transition: opacity 0.2s ease, visibility 0.2s;
    }
    .modal-overlay.visible {
      opacity: 1;
      visibility: visible;
    }
    .modal-container {
      background: white;
      width: 90%;
      max-width: 450px;
      border-radius: 12px;
      box-shadow: 0 20px 25px -5px rgba(0,0,0,0.1);
      overflow: hidden;
    }
    .modal-header {
      padding: 1.25rem;
      border-bottom: 1px solid #e5e7eb;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .modal-header h3 { margin: 0; font-size: 1.125rem; }
    .modal-body { padding: 1.25rem; color: #4b5563; }
    .modal-footer {
      padding: 1rem 1.25rem;
      background: #f9fafb;
      display: flex;
      justify-content: flex-end;
      gap: 0.75rem;
    }
    .btn-primary {
      background: #2563eb;
      color: white;
      border: none;
      padding: 0.5rem 1rem;
      border-radius: 6px;
      cursor: pointer;
    }
    .btn-danger {
      background: #dc2626 !important;
    }
    .btn-danger:hover {
      background: #b91c1c !important;
    }
    .btn-secondary {
      background: white;
      border: 1px solid #e5e7eb;
      padding: 0.5rem 1rem;
      border-radius: 6px;
      cursor: pointer;
    }
    .close-btn { background: none; border: none; font-size: 1.5rem; cursor: pointer; }

    .notification-toast {
      position: fixed;
      bottom: 2rem;
      right: 2rem;
      background: white;
      padding: 1rem 1.5rem;
      border-radius: 12px;
      box-shadow: 0 10px 15px -3px rgba(0,0,0,0.1);
      display: flex;
      align-items: center;
      gap: 1rem;
      z-index: 10000;
      min-width: 300px;
      border-left: 4px solid #2563eb;
      animation: slideIn 0.3s ease-out;
    }
    .notification-toast.success { border-left-color: #10b981; }
    .notification-toast.error { border-left-color: #ef4444; }
    .notification-toast.warning { border-left-color: #f59e0b; }
    
    .toast-content { flex: 1; display: flex; flex-direction: column; }
    .toast-close { background: none; border: none; font-size: 1.25rem; cursor: pointer; color: #9ca3af; }

    @keyframes slideIn {
      from { transform: translateX(100%); opacity: 0; }
      to { transform: translateX(0); opacity: 1; }
    }
  `]
})
export class ConfirmModalComponent {
  ui = inject(UiService);
}
