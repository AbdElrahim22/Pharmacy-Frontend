import { Injectable, signal } from '@angular/core';

export interface NotificationOptions {
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title?: string;
}

export interface ConfirmOptions {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  isDanger?: boolean;
  callback: (result: boolean) => void;
}

@Injectable({
  providedIn: 'root'
})
export class UiService {
  notification = signal<NotificationOptions | null>(null);
  confirm = signal<ConfirmOptions | null>(null);

  showNotification(message: string, type: 'success' | 'error' | 'info' | 'warning' = 'info', title?: string) {
    this.notification.set({ message, type, title });
    setTimeout(() => this.notification.set(null), 5000);
  }

  showConfirm(title: string, message: string, callback: (result: boolean) => void, confirmText = 'Confirm', cancelText = 'Cancel', isDanger = false) {
    this.confirm.set({ title, message, callback, confirmText, cancelText, isDanger });
  }

  closeNotification() {
    this.notification.set(null);
  }

  resolveConfirm(result: boolean) {
    console.log('UiService: resolving confirm with:', result);
    const current = this.confirm();
    if (current) {
      console.log('UiService: executing callback');
      current.callback(result);
    } else {
        console.warn('UiService: No active confirm to resolve');
    }
    this.confirm.set(null);
  }
}
