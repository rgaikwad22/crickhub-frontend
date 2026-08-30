import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from './core/services/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="app-shell">
      <!-- Desktop sidebar -->
      <nav class="sidebar">
        <div class="sidebar-brand">
          <div class="brand-badge">CH</div>
          <div>
            <div class="brand-name">CrickHub</div>
            <div class="brand-tag">Score every ball</div>
          </div>
        </div>

        <ng-container *ngIf="auth.currentUser() as u">
          <div class="sidebar-nav">
            <a routerLink="/dashboard" routerLinkActive="active">Dashboard</a>
            <a routerLink="/teams" routerLinkActive="active">Teams</a>
            <a routerLink="/matches" routerLinkActive="active">Matches</a>
            <a routerLink="/grounds" routerLinkActive="active">Grounds</a>
            <a routerLink="/tournaments" routerLinkActive="active">Tournaments</a>
            <a routerLink="/profile" routerLinkActive="active">Profile</a>
          </div>
          <div class="sidebar-footer">
            <div style="font-size:12px;color:var(--muted-on-dark);margin-bottom:8px;">{{ u.name }}</div>
            <button (click)="logout()" style="width:100%;background:transparent;color:var(--chalk);border-color:var(--ghost-border);">Log out</button>
          </div>
        </ng-container>
      </nav>

      <div class="main-area">
        <!-- Mobile top bar: brand on the left, hamburger on the right -->
        <div class="mobile-topbar">
          <div style="display:flex;align-items:center;gap:10px;">
            <div class="brand-badge">CH</div>
            <div>
              <div class="brand-name" style="font-size:20px;">CrickHub</div>
              <div class="brand-tag">Score every ball</div>
            </div>
          </div>

          <button
            *ngIf="auth.currentUser()"
            class="hamburger-btn"
            (click)="menuOpen.set(!menuOpen())"
            [attr.aria-expanded]="menuOpen()"
            aria-label="Open menu">
            <span></span><span></span><span></span>
          </button>
        </div>

        <div class="wrap">
          <router-outlet></router-outlet>
        </div>
      </div>

      <!-- Mobile right-side drawer -->
      <div class="mobile-drawer-backdrop" *ngIf="menuOpen()" (click)="menuOpen.set(false)"></div>
      <nav class="mobile-drawer" *ngIf="menuOpen()">
        <div class="sidebar-brand">
          <div class="brand-badge">CH</div>
          <div>
            <div class="brand-name">CrickHub</div>
            <div class="brand-tag">Score every ball</div>
          </div>
        </div>

        <div class="sidebar-nav" *ngIf="auth.currentUser() as u">
          <a routerLink="/dashboard" routerLinkActive="active" (click)="menuOpen.set(false)">Dashboard</a>
          <a routerLink="/teams" routerLinkActive="active" (click)="menuOpen.set(false)">Teams</a>
          <a routerLink="/matches" routerLinkActive="active" (click)="menuOpen.set(false)">Matches</a>
          <a routerLink="/grounds" routerLinkActive="active" (click)="menuOpen.set(false)">Grounds</a>
          <a routerLink="/tournaments" routerLinkActive="active" (click)="menuOpen.set(false)">Tournaments</a>
          <a routerLink="/profile" routerLinkActive="active" (click)="menuOpen.set(false)">Profile</a>
        </div>

        <div class="sidebar-footer" *ngIf="auth.currentUser() as u">
          <div style="font-size:12px;color:var(--muted-on-dark);margin-bottom:8px;">{{ u.name }}</div>
          <button (click)="logout()" style="width:100%;background:transparent;color:var(--chalk);border-color:var(--ghost-border);">Log out</button>
        </div>
      </nav>
    </div>
  `
})
export class AppComponent {
  menuOpen = signal(false);

  constructor(public auth: AuthService, private router: Router) {}

  logout(): void {
    this.menuOpen.set(false);
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
