import { Component, OnInit, inject, signal, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CategoryService, UiService } from '../../../core/services';
import { Category } from '../../../core/models';
import { take } from 'rxjs';

@Component({
  selector: 'app-admin-categories',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './categories.component.html',
  styleUrls: ['./categories.component.scss']
})
export class AdminCategoriesComponent implements OnInit {
  private categoryService = inject(CategoryService);
  private fb = inject(FormBuilder);
  private ui = inject(UiService);
  private cdr = inject(ChangeDetectorRef);

  // Reactive stream
  categories$ = this.categoryService.categories$;
  showModal = signal(false);
  isEditing = signal(false);
  isSaving = signal(false);
  editCategoryId = signal<string | null>(null);

  categoryForm: FormGroup;

  constructor() {
    this.categoryForm = this.fb.group({
      name: ['', Validators.required],
      description: [''],
      displayOrder: [0, Validators.required]
    });
  }

  ngOnInit() {
    // Reactive stream handles loading
  }

  openAddModal() {
    console.log('AdminCategories: Open Add Modal SIGNAL SET TO TRUE');
    this.isEditing.set(false);
    this.editCategoryId.set(null);
    this.categoryForm.reset({ name: '', description: '', displayOrder: 0 });
    this.showModal.set(true);
    this.cdr.detectChanges();
  }

  openEditModal(cat: Category) {
    console.log('AdminCategories: Open Edit Modal for', cat.id);
    this.isEditing.set(true);
    this.editCategoryId.set(cat.id);
    this.categoryForm.patchValue({
      name: cat.name,
      description: cat.description,
      displayOrder: cat.displayOrder
    });
    this.showModal.set(true);
    this.cdr.detectChanges();
  }

  closeModal() {
    console.log('AdminCategories: Closing Modal');
    this.showModal.set(false);
  }

  saveCategory() {
    if (this.categoryForm.invalid || this.isSaving()) return;

    this.isSaving.set(true);
    const catData = { ...this.categoryForm.value };

    const obs = this.isEditing() && this.editCategoryId()
      ? this.categoryService.updateCategory(this.editCategoryId()!, { ...catData, id: this.editCategoryId() })
      : this.categoryService.createCategory(catData);

    obs.pipe(take(1)).subscribe({
      next: () => {
        this.ui.showNotification(
          `Category ${this.isEditing() ? 'updated' : 'created'} successfully`, 
          'success'
        );
        this.closeModal();
      },
      error: (err: any) => {
        this.ui.showNotification(
          `Failed to ${this.isEditing() ? 'update' : 'create'} category: ` + 
          (err.error?.message || err.message), 
          'error'
        );
      },
      complete: () => this.isSaving.set(false)
    });
  }

  deleteCategory(category: Category) {
    console.log('CategoryComponent: Request to delete category', category);
    if (this.isSaving()) {
      console.warn('CategoryComponent: Delete ignored, already saving.');
      return;
    }

    this.ui.showConfirm(
      'Delete Category', 
      `Delete category "${category.name}"?`, 
      (result: boolean) => {
      console.log('CategoryComponent: Confirm result:', result);
      if (result) {
        this.isSaving.set(true);
        this.categoryService.deleteCategory(category.id).pipe(take(1)).subscribe({
          next: () => {
             console.log('CategoryComponent: Delete success');
             this.ui.showNotification('Category deleted successfully', 'success');
          },
          error: (err: any) => {
            console.error('CategoryComponent: Delete failed', err);
            this.ui.showNotification(
              'Failed to delete category: ' + (err.error?.message || err.message), 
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
