import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { DashboardData, DashboardService } from '../core/services/dashboard.service';
import { AuthService } from '../core/services/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
      <h2 style="margin:0;">Welcome{{ name ? ', ' + name : '' }}</h2>
      <div style="display:flex;gap:8px;">
        <a routerLink="/profile"><button style="background:transparent;color:var(--chalk);border-color:#3E5548;">Profile</button></a>
        <button (click)="logout()" style="background:transparent;color:var(--chalk);border-color:#3E5548;">Log out</button>
      </div>
    </div>

    <div *ngIf="!data" class="card"><p style="color:var(--muted);margin:0;">Loading...</p></div>

    <ng-container *ngIf="data as d">
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-bottom:14px;">
        <div class="card" style="text-align:center;margin-bottom:0;">
          <div style="font-family:'Oswald',sans-serif;font-size:26px;font-weight:600;">{{ d.summary.teamsCount }}</div>
          <div style="font-size:11px;color:var(--muted);">Teams</div>
        </div>
        <div class="card" style="text-align:center;margin-bottom:0;">
          <div style="font-family:'Oswald',sans-serif;font-size:26px;font-weight:600;">{{ d.summary.teamsLeading }}</div>
          <div style="font-size:11px;color:var(--muted);">Leading</div>
        </div>
        <div class="card" style="text-align:center;margin-bottom:0;">
          <div style="font-family:'Oswald',sans-serif;font-size:26px;font-weight:600;">{{ d.summary.matchesCount }}</div>
          <div style="font-size:11px;color:var(--muted);">Matches</div>
        </div>
      </div>

      <div style="display:flex;gap:8px;margin-bottom:14px;">
        <a routerLink="/teams/new" style="flex:1;"><button style="width:100%;background:var(--accent);color:#fff;border-color:var(--accent);">+ New team</button></a>
        <a routerLink="/matches/new" style="flex:1;"><button style="width:100%;">+ New match</button></a>
      </div>

      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <div style="font-size:13px;font-weight:700;text-transform:uppercase;color:var(--muted);">Your teams</div>
          <a routerLink="/teams" style="font-size:12px;color:var(--accent);">View all</a>
        </div>
        <p *ngIf="d.myTeams.length === 0" style="color:var(--muted);font-size:13px;margin:0;">No teams yet.</p>
        <div *ngFor="let t of d.myTeams" style="display:flex;justify-content:space-between;padding:8px 0;border-top:1px solid #EDE7D6;">
          <a [routerLink]="['/teams', t.id]" style="color:var(--ink);font-weight:600;text-decoration:none;">{{ t.name }}</a>
          <span style="font-size:12px;color:var(--muted);">{{ t.memberCount }} players</span>
        </div>
      </div>

      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <div style="font-size:13px;font-weight:700;text-transform:uppercase;color:var(--muted);">Recent matches</div>
          <a routerLink="/matches" style="font-size:12px;color:var(--accent);">View all</a>
        </div>
        <p *ngIf="d.recentMatches.length === 0" style="color:var(--muted);font-size:13px;margin:0;">No matches yet.</p>
        <a *ngFor="let m of d.recentMatches" [routerLink]="['/matches', m.id]" style="display:flex;justify-content:space-between;padding:8px 0;border-top:1px solid #EDE7D6;color:var(--ink);text-decoration:none;">
          <span style="font-weight:600;">{{ m.teamA }} vs {{ m.teamB }}</span>
          <span style="font-size:12px;color:var(--muted);text-transform:capitalize;">{{ m.screen }}</span>
        </a>
      </div>
    </ng-container>
  `
})
export class DashboardComponent implements OnInit {
  data: DashboardData | null = null;
  name = '';

  constructor(private dashboardService: DashboardService, private auth: AuthService, private router: Router) {}

  ngOnInit(): void {
    this.name = this.auth.currentUser()?.name ?? '';
    this.dashboardService.get().subscribe((res) => (this.data = res));
  }

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
