import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { GroundService } from '../core/services/ground.service';

@Component({
  selector: 'app-new-ground',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="card">
      <h2 style="margin-top:0;">Add a ground</h2>
      <div *ngIf="error" class="error-text">{{ error }}</div>
      <div class="field">
        <label>Ground name</label>
        <input type="text" [(ngModel)]="name" placeholder="Shivaji Park" />
      </div>
      <div class="field">
        <label>Address</label>
        <input type="text" [(ngModel)]="address" placeholder="Street, locality" />
      </div>
      <div class="field">
        <label>City</label>
        <input type="text" [(ngModel)]="city" placeholder="Thane" />
      </div>
      <div class="field">
        <label>Contact phone (optional)</label>
        <input type="text" [(ngModel)]="contactPhone" placeholder="+91 9xxxxxxxxx" />
      </div>
      <button (click)="create()" [disabled]="loading" style="background:var(--accent);color:#fff;border-color:var(--accent);width:100%;">
        {{ loading ? 'Adding...' : 'Add ground' }}
      </button>
    </div>
  `
})
export class NewGroundComponent {
  name = '';
  address = '';
  city = '';
  contactPhone = '';
  loading = false;
  error = '';

  constructor(private groundService: GroundService, private router: Router) {}

  create(): void {
    if (!this.name.trim()) {
      this.error = 'Ground name is required.';
      return;
    }
    this.error = '';
    this.loading = true;
    this.groundService
      .create({
        name: this.name,
        address: this.address || undefined,
        city: this.city || undefined,
        contactPhone: this.contactPhone || undefined
      })
      .subscribe({
        next: (res) => {
          this.loading = false;
          this.router.navigate(['/grounds', res.ground.id]);
        },
        error: (err) => {
          this.loading = false;
          this.error = err?.error?.error || 'Could not add ground.';
        }
      });
  }
}