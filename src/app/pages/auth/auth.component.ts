import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { HeaderComponent } from '../../shared/components/header/header.component';
import { AuthService } from '../../core/services';
import { LoginDto, RegisterDto } from '../../core/models';

@Component({
    selector: 'app-auth',
    standalone: true,
    imports: [CommonModule, RouterModule, FormsModule, HeaderComponent],
    templateUrl: './auth.component.html',
    styleUrl: './auth.component.scss'
})
export class AuthComponent {
    private authService = inject(AuthService);
    private router = inject(Router);
    private route = inject(ActivatedRoute);

    isLoginMode = true;
    isLoading = false;
    errorMessage = '';
    successMessage = '';

    // Login form
    loginData: LoginDto = {
        email: '',
        password: ''
    };

    // Register form
    registerData: RegisterDto = {
        email: '',
        password: '',
        fullName: ''
    };
    confirmPassword = '';

    ngOnInit() {
        // Check route to determine mode
        this.route.url.subscribe(url => {
            this.isLoginMode = !url.some(segment => segment.path === 'register');
        });
    }

    toggleMode() {
        this.isLoginMode = !this.isLoginMode;
        this.errorMessage = '';
        this.successMessage = '';
    }

    onLogin() {
        if (!this.loginData.email || !this.loginData.password) {
            this.errorMessage = 'Please fill in all fields';
            return;
        }

        this.isLoading = true;
        this.errorMessage = '';

        this.authService.login(this.loginData).subscribe({
            next: () => {
                this.isLoading = false;
                // Redirect to home or previous page
                this.router.navigate(['/']);
            },
            error: (err) => {
                this.isLoading = false;
                this.errorMessage = err.error?.message || 'Invalid email or password';
            }
        });
    }

    onRegister() {
        // Validation
        if (!this.registerData.email || !this.registerData.password || !this.registerData.fullName) {
            this.errorMessage = 'Please fill in all fields';
            return;
        }

        if (this.registerData.password !== this.confirmPassword) {
            this.errorMessage = 'Passwords do not match';
            return;
        }

        if (this.registerData.password.length < 6) {
            this.errorMessage = 'Password must be at least 6 characters';
            return;
        }

        this.isLoading = true;
        this.errorMessage = '';

        this.authService.register(this.registerData).subscribe({
            next: () => {
                this.isLoading = false;
                this.successMessage = 'Account created successfully! Please login.';
                this.isLoginMode = true;
                // Clear register form
                this.registerData = { email: '', password: '', fullName: '' };
                this.confirmPassword = '';
            },
            error: (err) => {
                this.isLoading = false;
                this.errorMessage = err.error?.Errors?.[0] || err.error?.message || 'Registration failed';
            }
        });
    }
}
