import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { PlayerDetail, PlayerService } from '../core/services/player.service';

@Component({
  selector: 'app-player-view',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <a routerLink="/teams" style="font-size:13px;color:var(--muted-on-dark);">&larr; Back to teams</a>

    <div *ngIf="!player" class="card" style="margin-top:10px;"><p style="color:var(--muted);margin:0;">Loading...</p></div>

    <ng-container *ngIf="player as p">
      <div class="card" style="margin-top:10px;">
        <h2 style="margin:0;">{{ p.user.name }}</h2>
        <div style="font-size:12px;color:var(--muted);text-transform:capitalize;margin-top:2px;">{{ p.user.role.toLowerCase().replace('_', ' ') }}</div>

        <div *ngIf="p.profile" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;">
          <span style="background:var(--pitch);border-radius:999px;padding:4px 10px;font-size:12px;">{{ roleLabel(p.profile.playingRole) }}</span>
          <span style="background:var(--pitch);border-radius:999px;padding:4px 10px;font-size:12px;">{{ p.profile.battingStyle === 'LEFT_HANDED' ? 'Left-handed bat' : 'Right-handed bat' }}</span>
          <span *ngIf="p.profile.bowlingStyle !== 'NONE'" style="background:var(--pitch);border-radius:999px;padding:4px 10px;font-size:12px;">{{ bowlingLabel(p.profile.bowlingStyle) }}</span>
        </div>
        <p *ngIf="!p.profile" style="font-size:12px;color:var(--muted);margin-top:10px;">This player hasn't filled in a cricket profile yet.</p>
      </div>

      <div class="card">
        <div style="font-size:13px;font-weight:700;text-transform:uppercase;color:var(--muted);margin-bottom:10px;">Stats</div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;">
          <div style="background:var(--pitch);border-radius:8px;padding:10px;text-align:center;">
            <div style="font-family:'Oswald',sans-serif;font-size:20px;font-weight:600;">{{ p.stats.matches }}</div>
            <div style="font-size:11px;color:var(--muted);">Matches</div>
          </div>
          <div style="background:var(--pitch);border-radius:8px;padding:10px;text-align:center;">
            <div style="font-family:'Oswald',sans-serif;font-size:20px;font-weight:600;">{{ p.stats.runs }}</div>
            <div style="font-size:11px;color:var(--muted);">Runs</div>
          </div>
          <div style="background:var(--pitch);border-radius:8px;padding:10px;text-align:center;">
            <div style="font-family:'Oswald',sans-serif;font-size:20px;font-weight:600;">{{ p.stats.wickets }}</div>
            <div style="font-size:11px;color:var(--muted);">Wickets</div>
          </div>
        </div>
        <table style="width:100%;border-collapse:collapse;margin-top:14px;">
          <tr><td style="padding:4px 0;color:var(--muted);">Highest score</td><td style="text-align:right;font-weight:600;">{{ p.stats.highestScore }}</td></tr>
          <tr><td style="padding:4px 0;color:var(--muted);">Batting average</td><td style="text-align:right;font-weight:600;">{{ p.stats.battingAverage ?? '-' }}</td></tr>
          <tr><td style="padding:4px 0;color:var(--muted);">Strike rate</td><td style="text-align:right;font-weight:600;">{{ p.stats.strikeRate ?? '-' }}</td></tr>
          <tr><td style="padding:4px 0;color:var(--muted);">Best bowling</td><td style="text-align:right;font-weight:600;">{{ p.stats.bestBowling ?? '-' }}</td></tr>
          <tr><td style="padding:4px 0;color:var(--muted);">Economy</td><td style="text-align:right;font-weight:600;">{{ p.stats.economy ?? '-' }}</td></tr>
        </table>
      </div>
    </ng-container>
  `
})
export class PlayerViewComponent implements OnInit {
  player: PlayerDetail | null = null;

  constructor(private route: ActivatedRoute, private playerService: PlayerService) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.playerService.getPlayer(id).subscribe((res) => (this.player = res));
  }

  roleLabel(role: string): string {
    const map: Record<string, string> = {
      BATTER: 'Batter',
      BOWLER: 'Bowler',
      ALL_ROUNDER: 'All-rounder',
      WICKET_KEEPER: 'Wicket-keeper'
    };
    return map[role] ?? role;
  }

  bowlingLabel(style: string): string {
    const map: Record<string, string> = {
      RIGHT_ARM_FAST: 'Right-arm fast',
      RIGHT_ARM_MEDIUM: 'Right-arm medium',
      RIGHT_ARM_SPIN: 'Right-arm spin',
      LEFT_ARM_FAST: 'Left-arm fast',
      LEFT_ARM_MEDIUM: 'Left-arm medium',
      LEFT_ARM_SPIN: 'Left-arm spin'
    };
    return map[style] ?? style;
  }
}