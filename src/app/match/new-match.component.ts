import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatchService } from '../core/services/match.service';

@Component({
  selector: 'app-new-match',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="card">
      <h2 style="margin-top:0;">New match setup</h2>
      <div *ngIf="error" class="error-text">{{ error }}</div>

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
        <div class="field">
          <label>Team A name</label>
          <input type="text" [(ngModel)]="teamA" placeholder="Thane Titans" />
        </div>
        <div class="field">
          <label>Team B name</label>
          <input type="text" [(ngModel)]="teamB" placeholder="Mumbai Strikers" />
        </div>
      </div>

      <div class="field">
        <label>Team A players (comma separated)</label>
        <textarea rows="2" [(ngModel)]="playersA" placeholder="Rohit, Virat, Suryakumar, Hardik, Rahul, Pant, Jadeja, Bumrah"></textarea>
      </div>
      <div class="field">
        <label>Team B players (comma separated)</label>
        <textarea rows="2" [(ngModel)]="playersB" placeholder="Kohli, Gill, Iyer, Rinku, Axar, Kishan, Shami, Siraj"></textarea>
      </div>
      <div class="field" style="max-width:140px;">
        <label>Overs per innings</label>
        <input type="number" min="1" max="20" [(ngModel)]="overs" />
      </div>

      <button (click)="create()" [disabled]="loading" style="background:var(--accent);color:#fff;border-color:var(--accent);width:100%;">
        {{ loading ? 'Creating match...' : 'Continue to toss' }}
      </button>
    </div>
  `
})
export class NewMatchComponent {
  teamA = '';
  teamB = '';
  playersA = '';
  playersB = '';
  overs = 5;
  loading = false;
  error = '';

  constructor(private matchService: MatchService, private router: Router) {}

  create(): void {
    this.error = '';
    this.loading = true;
    const payload = {
      teamA: this.teamA,
      teamB: this.teamB,
      playersA: this.playersA.split(',').map((s) => s.trim()).filter(Boolean),
      playersB: this.playersB.split(',').map((s) => s.trim()).filter(Boolean),
      overs: this.overs
    };
    this.matchService.create(payload).subscribe({
      next: (res) => {
        this.loading = false;
        this.router.navigate(['/matches', res.match.id]);
      },
      error: (err) => {
        this.loading = false;
        this.error = err?.error?.error || 'Could not create match.';
      }
    });
  }
}
