import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { SupplierService, UiService } from '../../../core/services';
import { Supplier } from '../../../core/models';
import { Observable, take } from 'rxjs';

@Component({
  selector: 'app-admin-suppliers',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './suppliers.component.html',
  styleUrls: ['./suppliers.component.scss']
})
export class AdminSuppliersComponent implements OnInit {
  private supplierService = inject(SupplierService);
  private fb = inject(FormBuilder);
  private ui = inject(UiService);

  // Reactive streams
  suppliers$: Observable<Supplier[]> = this.supplierService.suppliers$;
  showModal = signal(false);
  isEditing = signal(false);
  isSaving = signal(false);
  editSupplierId = signal<string | null>(null);

  supplierForm: FormGroup;

  constructor() {
    this.supplierForm = this.fb.group({
      name: ['', Validators.required],
      contactPerson: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      phoneNumber: ['', Validators.required],
      address: ['', Validators.required]
    });
  }

  ngOnInit() {
    // Reactive stream handles initial load
  }

  openAddModal() {
    this.isEditing.set(false);
    this.editSupplierId.set(null);
    this.supplierForm.reset();
    this.showModal.set(true);
  }

  openEditModal(supplier: Supplier) {
    this.isEditing.set(true);
    this.editSupplierId.set(supplier.id);
    this.supplierForm.patchValue(supplier);
    this.showModal.set(true);
  }

  closeModal() {
    this.showModal.set(false);
  }

  saveSupplier() {
    if (this.supplierForm.invalid || this.isSaving()) return;

    this.isSaving.set(true);
    const supplierData = { ...this.supplierForm.value };

    const obs = this.isEditing() && this.editSupplierId()
      ? this.supplierService.updateSupplier(this.editSupplierId()!, { ...supplierData, id: this.editSupplierId() })
      : this.supplierService.createSupplier(supplierData);

    obs.pipe(take(1)).subscribe({
      next: () => {
        this.ui.showNotification(
          `Supplier ${this.isEditing() ? 'updated' : 'created'} successfully`, 
          'success'
        );
        this.closeModal();
      },
      error: (err: any) => {
        this.ui.showNotification(
          `Failed to ${this.isEditing() ? 'update' : 'create'} supplier: ` + 
          (err.error?.message || err.message), 
          'error'
        );
      },
      complete: () => this.isSaving.set(false)
    });
  }

  deleteSupplier(sup: Supplier) {
    if (!sup.id || this.isSaving()) return;

    this.ui.showConfirm(
      'Delete Supplier', 
      `Delete supplier "${sup.name}"?`, 
      (result: boolean) => {
      console.log('SupplierComponent: Confirm result:', result);
      if (result) {
        this.isSaving.set(true);
        this.supplierService.deleteSupplier(sup.id).pipe(take(1)).subscribe({
          next: () => {
             console.log('SupplierComponent: Delete success');
             this.ui.showNotification('Supplier deleted successfully', 'success');
          },
          error: (err: any) => {
            console.error('SupplierComponent: Delete failed', err);
            this.ui.showNotification(
              'Failed to delete supplier: ' + (err.error?.message || err.message), 
              'error'
            );
            this.isSaving.set(false);
          },
          complete: () => this.isSaving.set(false)
        });
      }
    }, 'Delete', 'Cancel', true);
  }
}
