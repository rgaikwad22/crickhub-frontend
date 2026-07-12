import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { MatchRecord, MatchService } from '../core/services/match.service';
import { AuthService } from '../core/services/auth.service';

@Component({
  selector: 'app-matches-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
      <h2 style="margin:0;">Your matches</h2>
      <button (click)="logout()" style="background:transparent;color:var(--chalk);border-color:#3E5548;">Log out</button>
    </div>

    <a routerLink="/matches/new">
      <button style="background:var(--accent);color:#fff;border-color:var(--accent);width:100%;margin-bottom:16px;">
        + New match
      </button>
    </a>

    <div class="card" *ngIf="matches.length === 0">
      <p style="color:var(--muted);margin:0;">No matches yet. Start your first one above.</p>
    </div>

    <div class="card" *ngFor="let m of matches" (click)="open(m)" style="cursor:pointer;">
      <div style="display:flex;justify-content:space-between;align-items:baseline;">
        <div style="font-weight:600;">{{ m.teamA }} vs {{ m.teamB }}</div>
        <div style="font-size:12px;color:var(--muted);text-transform:capitalize;">{{ m.screen }}</div>
      </div>
      <div style="font-size:12px;color:var(--muted);margin-top:4px;">
  {{ m.overs }} overs<span *ngIf="m.groundName"> &middot; {{ m.groundName }}</span> &middot; updated {{ m.updatedAt | date:'medium' }}
</div>
    </div>
  `
})
export class MatchesListComponent implements OnInit {
  matches: MatchRecord[] = [];

  constructor(private matchService: MatchService, private auth: AuthService, private router: Router) {}

  ngOnInit(): void {
    this.matchService.list().subscribe((res) => (this.matches = res.matches));
  }

  open(m: MatchRecord): void {
    this.router.navigate(['/matches', m.id]);
  }

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
