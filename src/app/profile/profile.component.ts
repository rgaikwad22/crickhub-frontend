import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../core/services/auth.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <a routerLink="/dashboard" style="font-size:13px;color:#B9C4BC;">&larr; Back to dashboard</a>
    <div class="card" style="margin-top:10px;">
      <h2 style="margin-top:0;">Your profile</h2>
      <div *ngIf="error" class="error-text">{{ error }}</div>
      <div *ngIf="saved" style="font-size:13px;color:var(--green);margin-bottom:10px;">Profile updated.</div>

      <div class="field">
        <label>Name</label>
        <input type="text" [(ngModel)]="name" />
      </div>
      <div class="field">
        <label>Email</label>
        <input type="text" [value]="email" disabled style="opacity:0.6;" />
      </div>
      <div class="field">
        <label>Role</label>
        <input type="text" [value]="roleLabel" disabled style="opacity:0.6;" />
      </div>
      <div class="field">
        <label>Phone</label>
        <input type="text" [(ngModel)]="phone" placeholder="+91 9xxxxxxxxx" />
      </div>
      <div class="field">
        <label>Bio</label>
        <textarea rows="3" [(ngModel)]="bio" maxlength="280" placeholder="A line about your cricket journey"></textarea>
      </div>

      <button (click)="save()" [disabled]="loading" style="background:var(--accent);color:#fff;border-color:var(--accent);width:100%;">
        {{ loading ? 'Saving...' : 'Save changes' }}
      </button>
    </div>
  `
})
export class ProfileComponent implements OnInit {
  name = '';
  email = '';
  roleLabel = '';
  phone = '';
  bio = '';
  loading = false;
  saved = false;
  error = '';

  constructor(private auth: AuthService) {}

  ngOnInit(): void {
    const u = this.auth.currentUser();
    if (u) {
      this.name = u.name;
      this.email = u.email;
      this.roleLabel = u.role.replace('_', ' ');
      this.phone = u.phone ?? '';
      this.bio = u.bio ?? '';
    }
  }

  save(): void {
    this.error = '';
    this.saved = false;
    this.loading = true;
    this.auth.updateProfile({ name: this.name, phone: this.phone, bio: this.bio }).subscribe({
      next: () => {
        this.loading = false;
        this.saved = true;
      },
      error: (err) => {
        this.loading = false;
        this.error = err?.error?.error || 'Could not update profile.';
      }
    });
  }
}
