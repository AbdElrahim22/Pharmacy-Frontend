import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Category } from '../../../core/models';

@Component({
    selector: 'app-category-card',
    standalone: true,
    imports: [CommonModule, RouterModule],
    templateUrl: './category-card.component.html',
    styleUrl: './category-card.component.scss'
})
export class CategoryCardComponent {
    @Input() category!: Category;
    @Input() icon: string = '💊';
    @Input() colorClass: string = 'vitamins';

    // Default icons based on category names
    getCategoryIcon(): string {
        const name = this.category?.name?.toLowerCase() || '';

        if (name.includes('vitamin') || name.includes('vitmain')) return '💊';
        if (name.includes('skin') || name.includes('beauty')) return '✨';
        if (name.includes('pain')) return '💉';
        if (name.includes('first aid')) return '🩹';
        if (name.includes('supplement')) return '🧬';
        if (name.includes('personal')) return '🧴';
        if (name.includes('baby')) return '👶';
        if (name.includes('heart') || name.includes('cardio')) return '❤️';
        if (name.includes('diabetes')) return '🩸';
        if (name.includes('eye')) return '👁️';

        return this.icon;
    }

    getColorClass(): string {
        const name = this.category?.name?.toLowerCase() || '';

        if (name.includes('vitamin') || name.includes('vitmain')) return 'vitamins';
        if (name.includes('skin') || name.includes('beauty')) return 'skincare';
        if (name.includes('pain')) return 'painrelief';
        if (name.includes('first aid')) return 'firstaid';
        if (name.includes('supplement')) return 'supplements';
        if (name.includes('personal')) return 'personal';

        return this.colorClass;
    }
}
