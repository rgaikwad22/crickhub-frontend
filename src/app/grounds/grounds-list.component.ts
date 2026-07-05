import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Ground, GroundService } from '../core/services/ground.service';

@Component({
  selector: 'app-grounds-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <a routerLink="/dashboard" style="font-size:13px;color:var(--muted-on-dark);">&larr; Back to dashboard</a>
    <div style="display:flex;justify-content:space-between;align-items:center;margin:10px 0 14px;">
      <h2 style="margin:0;">Grounds</h2>
    </div>

    <a routerLink="/grounds/new">
      <button style="background:var(--accent);color:#fff;border-color:var(--accent);width:100%;margin-bottom:16px;">+ Add a ground</button>
    </a>

    <div class="field">
      <input type="text" [(ngModel)]="search" (ngModelChange)="onSearch()" placeholder="Search by name or city" />
    </div>

    <div class="card" *ngIf="grounds.length === 0">
      <p style="color:var(--muted);margin:0;">No grounds found.</p>
    </div>

    <a *ngFor="let g of grounds" [routerLink]="['/grounds', g.id]" style="text-decoration:none;color:inherit;">
      <div class="card">
        <div style="font-weight:600;">{{ g.name }}</div>
        <div style="font-size:12px;color:var(--muted);margin-top:2px;">{{ addressLine(g) }}</div>
      </div>
    </a>
  `
})
export class GroundsListComponent implements OnInit {
  grounds: Ground[] = [];
  search = '';
  private searchTimer: ReturnType<typeof setTimeout> | undefined;

  constructor(private groundService: GroundService) {}

  ngOnInit(): void {
    this.load();
  }

  onSearch(): void {
    if (this.searchTimer) clearTimeout(this.searchTimer);
    this.searchTimer = setTimeout(() => this.load(), 300);
  }

  addressLine(g: Ground): string {
    return [g.address, g.city].filter((x) => !!x).join(', ') || 'No address on file';
  }

  private load(): void {
    this.groundService.list(this.search || undefined).subscribe((res) => (this.grounds = res.grounds));
  }
}