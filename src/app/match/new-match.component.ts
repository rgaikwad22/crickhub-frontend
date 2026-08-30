import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatchService } from '../core/services/match.service';
import { Team, TeamService } from '../core/services/team.service';
import { Ground, GroundService } from '../core/services/ground.service';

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
          <label>Team A</label>
          <select [(ngModel)]="teamAId">
            <option [ngValue]="null">Enter manually</option>
            <option *ngFor="let t of teams" [ngValue]="t.id">{{ t.name }}</option>
          </select>
        </div>
        <div class="field">
          <label>Team B</label>
          <select [(ngModel)]="teamBId">
            <option [ngValue]="null">Enter manually</option>
            <option *ngFor="let t of teams" [ngValue]="t.id">{{ t.name }}</option>
          </select>
        </div>
      </div>

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;" *ngIf="!teamAId || !teamBId">
        <div class="field" *ngIf="!teamAId">
          <label>Team A name</label>
          <input type="text" [(ngModel)]="teamAName" placeholder="Thane Titans" />
        </div>
        <div class="field" *ngIf="!teamBId">
          <label>Team B name</label>
          <input type="text" [(ngModel)]="teamBName" placeholder="Mumbai Strikers" />
        </div>
      </div>

      <div class="field" *ngIf="!teamAId">
        <label>Team A players (comma separated)</label>
        <textarea rows="2" [(ngModel)]="playersA" placeholder="Rohit, Virat, Suryakumar, Hardik, Rahul, Pant, Jadeja, Bumrah"></textarea>
      </div>
      <div class="field" *ngIf="teamAId" style="background:var(--pitch);border-radius:8px;padding:10px 12px;">
        <div style="font-size:12px;color:var(--muted);margin-bottom:4px;">Players from roster</div>
        <div style="font-size:13px;">{{ rosterLine(teamAId) }}</div>
        <div *ngIf="activeMemberCount(teamAId) < 2" class="error-text" style="margin-top:5px;">Add at least one more active player before using this team in a match.</div>
      </div>

      <div class="field" *ngIf="!teamBId">
        <label>Team B players (comma separated)</label>
        <textarea rows="2" [(ngModel)]="playersB" placeholder="Kohli, Gill, Iyer, Rinku, Axar, Kishan, Shami, Siraj"></textarea>
      </div>
      <div class="field" *ngIf="teamBId" style="background:var(--pitch);border-radius:8px;padding:10px 12px;">
        <div style="font-size:12px;color:var(--muted);margin-bottom:4px;">Players from roster</div>
        <div style="font-size:13px;">{{ rosterLine(teamBId) }}</div>
        <div *ngIf="activeMemberCount(teamBId) < 2" class="error-text" style="margin-top:5px;">Add at least one more active player before using this team in a match.</div>
      </div>

      <div class="field">
        <label>Ground (optional)</label>
        <select [(ngModel)]="groundId">
          <option [ngValue]="null">No ground selected</option>
          <option *ngFor="let g of grounds" [ngValue]="g.id">{{ g.name }}{{ g.city ? ' - ' + g.city : '' }}</option>
        </select>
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
export class NewMatchComponent implements OnInit {
  teams: Team[] = [];
  grounds: Ground[] = [];

  teamAId: number | null = null;
  teamBId: number | null = null;
  teamAName = '';
  teamBName = '';
  playersA = '';
  playersB = '';
  groundId: number | null = null;
  overs = 5;
  loading = false;
  error = '';

  constructor(
    private matchService: MatchService,
    private teamService: TeamService,
    private groundService: GroundService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.teamService.list().subscribe((res) => (this.teams = res.teams));
    this.groundService.list().subscribe((res) => (this.grounds = res.grounds));
  }

  rosterLine(teamId: number): string {
    const team = this.teams.find((t) => t.id === teamId);
    if (!team) return '';
    const names = team.members.filter((m) => m.status === 'ACTIVE').map((m) => m.name);
    return names.length ? names.join(', ') : 'No active players on this team yet.';
  }

  activeMemberCount(teamId: number): number {
    return this.teams.find((team) => team.id === teamId)?.members.filter((member) => member.status === 'ACTIVE').length ?? 0;
  }

  create(): void {
    if (this.teamAId && this.teamBId && this.teamAId === this.teamBId) {
      this.error = 'Team A and Team B must be different teams.';
      return;
    }
    this.error = '';
    this.loading = true;

    const payload: {
      teamA?: string;
      teamB?: string;
      playersA?: string[];
      playersB?: string[];
      teamAId?: number;
      teamBId?: number;
      groundId?: number;
      overs: number;
    } = { overs: this.overs };

    if (this.teamAId) {
      payload.teamAId = this.teamAId;
    } else {
      payload.teamA = this.teamAName;
      payload.playersA = this.playersA.split(',').map((s) => s.trim()).filter(Boolean);
    }

    if (this.teamBId) {
      payload.teamBId = this.teamBId;
    } else {
      payload.teamB = this.teamBName;
      payload.playersB = this.playersB.split(',').map((s) => s.trim()).filter(Boolean);
    }

    if (this.groundId) payload.groundId = this.groundId;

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
