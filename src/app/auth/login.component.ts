import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="card">
      <h2 style="margin-top:0;">Log in</h2>
      <div *ngIf="error" class="error-text">{{ error }}</div>
      <form (ngSubmit)="submit()">
        <div class="field">
          <label>Email</label>
          <input type="email" name="email" [(ngModel)]="email" required />
        </div>
        <div class="field">
          <label>Password</label>
          <input type="password" name="password" [(ngModel)]="password" required />
        </div>
        <button type="submit" [disabled]="loading" style="background:var(--accent);color:#fff;border-color:var(--accent);width:100%;">
          {{ loading ? 'Logging in...' : 'Log in' }}
        </button>
      </form>
      <p style="font-size:13px;color:var(--muted);margin-top:14px;">
        No account yet? <a routerLink="/register" style="color:var(--accent);">Create one</a>
      </p>
    </div>
  `
})
export class LoginComponent {
  email = '';
  password = '';
  loading = false;
  error = '';

  constructor(private auth: AuthService, private router: Router) {}

  submit(): void {
    this.error = '';
    this.loading = true;
    this.auth.login(this.email, this.password).subscribe({
      next: () => {
        this.loading = false;
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.loading = false;
        this.error = err?.error?.error || 'Could not log in.';
      }
    });
  }
}
