import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../core/services/auth.service';
import { PlayerDetail, PlayerService } from '../core/services/player.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <a routerLink="/dashboard" style="font-size:13px;color:var(--muted-on-dark);">&larr; Back to dashboard</a>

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

      <button (click)="saveAccount()" [disabled]="savingAccount" style="background:var(--accent);color:#fff;border-color:var(--accent);width:100%;">
        {{ savingAccount ? 'Saving...' : 'Save account details' }}
      </button>
    </div>

    <div class="card">
      <h2 style="margin-top:0;">Cricket profile</h2>
      <div class="field">
        <label>Playing role</label>
        <select [(ngModel)]="playingRole">
          <option value="BATTER">Batter</option>
          <option value="BOWLER">Bowler</option>
          <option value="ALL_ROUNDER">All-rounder</option>
          <option value="WICKET_KEEPER">Wicket-keeper</option>
        </select>
      </div>
      <div class="field">
        <label>Batting style</label>
        <select [(ngModel)]="battingStyle">
          <option value="RIGHT_HANDED">Right-handed</option>
          <option value="LEFT_HANDED">Left-handed</option>
        </select>
      </div>
      <div class="field">
        <label>Bowling style</label>
        <select [(ngModel)]="bowlingStyle">
          <option value="NONE">Doesn't bowl</option>
          <option value="RIGHT_ARM_FAST">Right-arm fast</option>
          <option value="RIGHT_ARM_MEDIUM">Right-arm medium</option>
          <option value="RIGHT_ARM_SPIN">Right-arm spin</option>
          <option value="LEFT_ARM_FAST">Left-arm fast</option>
          <option value="LEFT_ARM_MEDIUM">Left-arm medium</option>
          <option value="LEFT_ARM_SPIN">Left-arm spin</option>
        </select>
      </div>
      <div class="field">
        <label>Date of birth</label>
        <input type="date" [(ngModel)]="dateOfBirth" />
      </div>

      <button (click)="saveCricketProfile()" [disabled]="savingProfile" style="background:var(--accent);color:#fff;border-color:var(--accent);width:100%;">
        {{ savingProfile ? 'Saving...' : 'Save cricket profile' }}
      </button>
    </div>

    <div class="card" *ngIf="stats">
      <div style="font-size:13px;font-weight:700;text-transform:uppercase;color:var(--muted);margin-bottom:10px;">
        Your stats
      </div>
      <p style="font-size:12px;color:var(--muted);margin-top:-4px;margin-bottom:12px;">
        Based on matches you've scored yourself where a batter/bowler name matches your account name.
        Once matches are linked to real team rosters, this will reflect your full career instead.
      </p>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;">
        <div style="background:var(--pitch);border-radius:8px;padding:10px;text-align:center;">
          <div style="font-family:'Oswald',sans-serif;font-size:20px;font-weight:600;">{{ stats.matches }}</div>
          <div style="font-size:11px;color:var(--muted);">Matches</div>
        </div>
        <div style="background:var(--pitch);border-radius:8px;padding:10px;text-align:center;">
          <div style="font-family:'Oswald',sans-serif;font-size:20px;font-weight:600;">{{ stats.runs }}</div>
          <div style="font-size:11px;color:var(--muted);">Runs</div>
        </div>
        <div style="background:var(--pitch);border-radius:8px;padding:10px;text-align:center;">
          <div style="font-family:'Oswald',sans-serif;font-size:20px;font-weight:600;">{{ stats.wickets }}</div>
          <div style="font-size:11px;color:var(--muted);">Wickets</div>
        </div>
      </div>
      <table style="width:100%;border-collapse:collapse;margin-top:14px;">
        <tr><td style="padding:4px 0;color:var(--muted);">Highest score</td><td style="text-align:right;font-weight:600;">{{ stats.highestScore }}</td></tr>
        <tr><td style="padding:4px 0;color:var(--muted);">Batting average</td><td style="text-align:right;font-weight:600;">{{ stats.battingAverage ?? '-' }}</td></tr>
        <tr><td style="padding:4px 0;color:var(--muted);">Strike rate</td><td style="text-align:right;font-weight:600;">{{ stats.strikeRate ?? '-' }}</td></tr>
        <tr><td style="padding:4px 0;color:var(--muted);">Best bowling</td><td style="text-align:right;font-weight:600;">{{ stats.bestBowling ?? '-' }}</td></tr>
        <tr><td style="padding:4px 0;color:var(--muted);">Economy</td><td style="text-align:right;font-weight:600;">{{ stats.economy ?? '-' }}</td></tr>
      </table>
    </div>
  `
})
export class ProfileComponent implements OnInit {
  name = '';
  email = '';
  roleLabel = '';
  phone = '';
  bio = '';
  savingAccount = false;
  saved = false;
  error = '';

  playingRole: string = 'BATTER';
  battingStyle: string = 'RIGHT_HANDED';
  bowlingStyle: string = 'NONE';
  dateOfBirth = '';
  savingProfile = false;

  stats: PlayerDetail['stats'] | null = null;

  constructor(private auth: AuthService, private playerService: PlayerService) {}

  ngOnInit(): void {
    const u = this.auth.currentUser();
    if (u) {
      this.name = u.name;
      this.email = u.email;
      this.roleLabel = u.role.replace('_', ' ');
      this.phone = u.phone ?? '';
      this.bio = u.bio ?? '';
    }

    this.playerService.getMe().subscribe((res) => {
      this.stats = res.stats;
      if (res.profile) {
        this.playingRole = res.profile.playingRole;
        this.battingStyle = res.profile.battingStyle;
        this.bowlingStyle = res.profile.bowlingStyle;
        this.dateOfBirth = res.profile.dateOfBirth ? res.profile.dateOfBirth.slice(0, 10) : '';
      }
    });
  }

  saveAccount(): void {
    this.error = '';
    this.saved = false;
    this.savingAccount = true;
    this.auth.updateProfile({ name: this.name, phone: this.phone, bio: this.bio }).subscribe({
      next: () => {
        this.savingAccount = false;
        this.saved = true;
      },
      error: (err) => {
        this.savingAccount = false;
        this.error = err?.error?.error || 'Could not update profile.';
      }
    });
  }

  saveCricketProfile(): void {
    this.error = '';
    this.saved = false;
    this.savingProfile = true;
    this.playerService
      .updateMe({
        playingRole: this.playingRole,
        battingStyle: this.battingStyle,
        bowlingStyle: this.bowlingStyle,
        dateOfBirth: this.dateOfBirth || null
      })
      .subscribe({
        next: () => {
          this.savingProfile = false;
          this.saved = true;
        },
        error: (err) => {
          this.savingProfile = false;
          this.error = err?.error?.error || 'Could not update cricket profile.';
        }
      });
  }
}