import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../core/services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="card">
      <h2 style="margin-top:0;">Create your account</h2>
      <div *ngIf="error" class="error-text">{{ error }}</div>
      <form (ngSubmit)="submit()">
        <div class="field">
          <label>Name</label>
          <input type="text" name="name" [(ngModel)]="name" required />
        </div>
        <div class="field">
          <label>Email</label>
          <input type="email" name="email" [(ngModel)]="email" required />
        </div>
        <div class="field">
          <label>Password</label>
          <input type="password" name="password" [(ngModel)]="password" minlength="6" required />
        </div>
        <div class="field">
          <label>I am joining as a...</label>
          <select name="role" [(ngModel)]="role">
            <option value="VIEWER">Viewer (watch scores &amp; scorecards)</option>
            <option value="PLAYER">Player</option>
            <option value="TEAM_ADMIN">Team admin</option>
            <option value="SCORER">Scorer</option>
            <option value="ORGANIZER">Tournament organizer</option>
          </select>
        </div>
        <button type="submit" [disabled]="loading" style="background:var(--accent);color:#fff;border-color:var(--accent);width:100%;">
          {{ loading ? 'Creating account...' : 'Create account' }}
        </button>
      </form>
      <p style="font-size:13px;color:var(--muted);margin-top:14px;">
        Already have an account? <a routerLink="/login" style="color:var(--accent);">Log in</a>
      </p>
    </div>
  `
})
export class RegisterComponent {
  name = '';
  email = '';
  password = '';
  role = 'VIEWER';
  loading = false;
  error = '';

  constructor(private auth: AuthService, private router: Router) {}

  submit(): void {
    this.error = '';
    this.loading = true;
    this.auth.register(this.name, this.email, this.password, this.role).subscribe({
      next: () => {
        this.loading = false;
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.loading = false;
        this.error = err?.error?.error || 'Could not create account.';
      }
    });
  }
}
