import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Tournament, TournamentService } from '../core/services/tournament.service';

@Component({ selector: 'app-tournaments-list', standalone: true, imports: [CommonModule, RouterLink], template: `
  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;"><h2 style="margin:0;">Tournaments</h2><a routerLink="/tournaments/new"><button style="background:var(--accent);color:#fff;border-color:var(--accent);">+ New tournament</button></a></div>
  <div *ngIf="tournaments.length === 0" class="card"><p style="color:var(--muted);margin:0;">No tournaments yet. Create one with at least two teams.</p></div>
  <a *ngFor="let t of tournaments" [routerLink]="['/tournaments', t.id]" class="card" style="display:block;color:var(--ink);text-decoration:none;"><div style="display:flex;justify-content:space-between;"><strong>{{ t.name }}</strong><span style="font-size:12px;color:var(--muted);">{{ t.format === 'LEAGUE' ? 'League' : 'Knockout' }}</span></div><div style="font-size:12px;color:var(--muted);margin-top:5px;">{{ t.teams.length }} teams · {{ t.status.toLowerCase() }}</div></a>
` })
export class TournamentsListComponent implements OnInit { tournaments: Tournament[] = []; constructor(private tournamentsService: TournamentService) {} ngOnInit() { this.tournamentsService.list().subscribe((r) => this.tournaments = r.tournaments); } }
