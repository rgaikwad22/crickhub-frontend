import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Team, TeamService } from '../core/services/team.service';

@Component({
  selector: 'app-teams-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <a routerLink="/dashboard" style="font-size:13px;color:#B9C4BC;">&larr; Back to dashboard</a>
    <div style="display:flex;justify-content:space-between;align-items:center;margin:10px 0 14px;">
      <h2 style="margin:0;">Your teams</h2>
    </div>

    <a routerLink="/teams/new">
      <button style="background:var(--accent);color:#fff;border-color:var(--accent);width:100%;margin-bottom:16px;">+ New team</button>
    </a>

    <div class="card" *ngIf="teams.length === 0">
      <p style="color:var(--muted);margin:0;">No teams yet. Create one above.</p>
    </div>

    <a *ngFor="let t of teams" [routerLink]="['/teams', t.id]" style="text-decoration:none;color:inherit;">
      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:baseline;">
          <div style="font-weight:600;">{{ t.name }}</div>
          <div style="font-size:12px;color:var(--muted);">{{ t.members.length }} players</div>
        </div>
      </div>
    </a>
  `
})
export class TeamsListComponent implements OnInit {
  teams: Team[] = [];

  constructor(private teamService: TeamService) {}

  ngOnInit(): void {
    this.teamService.list().subscribe((res) => (this.teams = res.teams));
  }
}
