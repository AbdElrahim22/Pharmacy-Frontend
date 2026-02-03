import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-order-success-modal',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './order-success-modal.component.html',
  styleUrl: './order-success-modal.component.scss'
})
export class OrderSuccessModalComponent {
  @Input() orderId: string = '';
  @Input() isVisible: boolean = false;
  @Output() close = new EventEmitter<void>();

  onClose() {
    this.close.emit();
  }
}
