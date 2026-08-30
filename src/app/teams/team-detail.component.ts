import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Team, TeamMember, TeamService } from '../core/services/team.service';
import { AuthService } from '../core/services/auth.service';

@Component({
  selector: 'app-team-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <a routerLink="/teams" style="font-size:13px;color:var(--muted-on-dark);">&larr; Back to teams</a>

    <div *ngIf="!team" class="card" style="margin-top:10px;"><p style="color:var(--muted);margin:0;">Loading...</p></div>

    <ng-container *ngIf="team as t">
      <div class="card" style="margin-top:10px;">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <h2 style="margin:0;">{{ t.name }}</h2>
          <button *ngIf="isAdmin" (click)="removeTeam()" style="background:#FCEBEA;color:var(--red);border-color:#EFC3BE;">Delete team</button>
        </div>
        <div style="font-size:13px;color:var(--muted);margin-top:4px;">{{ t.members.length }} players</div>
      </div>

      <div *ngIf="error" class="error-text">{{ error }}</div>

      <div class="card" *ngIf="isAdmin">
        <div style="font-size:13px;font-weight:700;text-transform:uppercase;color:var(--muted);margin-bottom:8px;">Add a player</div>
        <div style="display:flex;gap:8px;">
          <input type="text" [(ngModel)]="newMemberName" placeholder="Player name" style="flex:1;" />
          <input type="email" [(ngModel)]="newMemberEmail" placeholder="Email (optional)" style="flex:1;" />
          <button (click)="addMember()" [disabled]="addingMember" style="background:var(--accent);color:#fff;border-color:var(--accent);">Add</button>
        </div>
        <p style="font-size:12px;color:var(--muted);margin:8px 0 0;">You can add a player without an account. If they later register with this email, their player record links automatically.</p>
      </div>

      <div class="card">
        <div style="font-size:13px;font-weight:700;text-transform:uppercase;color:var(--muted);margin-bottom:8px;">Players</div>
        <div *ngFor="let m of t.members" style="display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-top:1px solid #EDE7D6;">
          <div>
            <a *ngIf="m.userId; else guestName" [routerLink]="['/players', m.userId]" style="font-weight:600;font-size:14px;color:var(--ink);text-decoration:none;">{{ m.name }}</a><ng-template #guestName><span style="font-weight:600;font-size:14px;">{{ m.name }}</span> <span style="font-size:11px;color:var(--muted);">(unlinked)</span></ng-template><span *ngIf="m.jerseyNo" style="color:var(--muted);"> &middot; #{{ m.jerseyNo }}</span>
            <div style="font-size:11px;color:var(--muted);text-transform:capitalize;">{{ m.role.toLowerCase() }}</div>
          </div>
          <div *ngIf="isAdmin && m.role !== 'ADMIN'" style="display:flex;gap:6px;">
            <button *ngIf="m.role !== 'CAPTAIN'" (click)="makeCaptain(m)" style="font-size:12px;">Make captain</button>
            <button *ngIf="m.role === 'CAPTAIN'" (click)="makePlayer(m)" style="font-size:12px;">Remove captain</button>
            <button (click)="removeMember(m)" style="font-size:12px;color:var(--red);">Remove</button>
          </div>
        </div>
      </div>
    </ng-container>
  `
})
export class TeamDetailComponent implements OnInit {
  team: Team | null = null;
  error = '';
  newMemberEmail = '';
  newMemberName = '';
  addingMember = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private teamService: TeamService,
    private auth: AuthService
  ) {}

  get isAdmin(): boolean {
    const uid = this.auth.currentUser()?.id;
    return !!this.team && this.team.adminId === uid;
  }

  ngOnInit(): void {
    this.load();
  }

  private load(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.teamService.get(id).subscribe({
      next: (res) => (this.team = res.team),
      error: (err) => (this.error = err?.error?.error || 'Could not load team.')
    });
  }

  addMember(): void {
    if (!this.team || !this.newMemberName.trim()) return;
    this.addingMember = true;
    this.error = '';
    this.teamService.addMember(this.team.id, { name: this.newMemberName.trim(), email: this.newMemberEmail.trim() || undefined }).subscribe({
      next: () => {
        this.addingMember = false;
        this.newMemberEmail = '';
        this.newMemberName = '';
        this.load();
      },
      error: (err) => {
        this.addingMember = false;
        this.error = err?.error?.error || 'Could not add player.';
      }
    });
  }

  makeCaptain(m: TeamMember): void {
    if (!this.team) return;
    this.teamService.updateMember(this.team.id, m.id, { role: 'CAPTAIN' }).subscribe({
      next: () => this.load(),
      error: (err) => (this.error = err?.error?.error || 'Could not update role.')
    });
  }

  makePlayer(m: TeamMember): void {
    if (!this.team) return;
    this.teamService.updateMember(this.team.id, m.id, { role: 'PLAYER' }).subscribe({
      next: () => this.load(),
      error: (err) => (this.error = err?.error?.error || 'Could not update role.')
    });
  }

  removeMember(m: TeamMember): void {
    if (!this.team) return;
    this.teamService.removeMember(this.team.id, m.id).subscribe({
      next: () => this.load(),
      error: (err) => (this.error = err?.error?.error || 'Could not remove player.')
    });
  }

  removeTeam(): void {
    if (!this.team) return;
    this.teamService.delete(this.team.id).subscribe({
      next: () => this.router.navigate(['/teams']),
      error: (err) => (this.error = err?.error?.error || 'Could not delete team.')
    });
  }
}
