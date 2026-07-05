import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { TeamService } from '../core/services/team.service';

@Component({
  selector: 'app-new-team',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="card">
      <h2 style="margin-top:0;">Create a team</h2>
      <div *ngIf="error" class="error-text">{{ error }}</div>
      <div class="field">
        <label>Team name</label>
        <input type="text" [(ngModel)]="name" placeholder="Thane Titans" />
      </div>
      <div class="field">
        <label>Logo URL (optional)</label>
        <input type="text" [(ngModel)]="logoUrl" placeholder="https://..." />
      </div>
      <button (click)="create()" [disabled]="loading" style="background:var(--accent);color:#fff;border-color:var(--accent);width:100%;">
        {{ loading ? 'Creating...' : 'Create team' }}
      </button>
    </div>
  `
})
export class NewTeamComponent {
  name = '';
  logoUrl = '';
  loading = false;
  error = '';

  constructor(private teamService: TeamService, private router: Router) {}

  create(): void {
    if (!this.name.trim()) {
      this.error = 'Team name is required.';
      return;
    }
    this.error = '';
    this.loading = true;
    this.teamService.create({ name: this.name, logoUrl: this.logoUrl || undefined }).subscribe({
      next: (res) => {
        this.loading = false;
        this.router.navigate(['/teams', res.team.id]);
      },
      error: (err) => {
        this.loading = false;
        this.error = err?.error?.error || 'Could not create team.';
      }
    });
  }
}
