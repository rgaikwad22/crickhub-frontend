import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Ground, GroundService } from '../core/services/ground.service';
import { AuthService } from '../core/services/auth.service';

@Component({
  selector: 'app-ground-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <a routerLink="/grounds" style="font-size:13px;color:var(--muted-on-dark);">&larr; Back to grounds</a>

    <div *ngIf="!ground" class="card" style="margin-top:10px;"><p style="color:var(--muted);margin:0;">Loading...</p></div>
    <div *ngIf="error" class="error-text">{{ error }}</div>

    <ng-container *ngIf="ground as g">
      <div class="card" style="margin-top:10px;" *ngIf="!editing">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <h2 style="margin:0;">{{ g.name }}</h2>
          <div *ngIf="isCreator" style="display:flex;gap:6px;">
            <button (click)="editing = true" style="font-size:12px;">Edit</button>
            <button (click)="remove()" style="font-size:12px;color:var(--red);">Delete</button>
          </div>
        </div>
        <p style="font-size:13px;color:var(--muted);margin:10px 0 4px;" *ngIf="g.address">{{ g.address }}</p>
        <p style="font-size:13px;color:var(--muted);margin:0 0 4px;" *ngIf="g.city">{{ g.city }}</p>
        <p style="font-size:13px;color:var(--muted);margin:0;" *ngIf="g.contactPhone">{{ g.contactPhone }}</p>
        <p style="font-size:11px;color:var(--muted);margin-top:12px;">Added by {{ g.createdByName }}</p>
      </div>

      <div class="card" *ngIf="editing">
        <h2 style="margin-top:0;">Edit ground</h2>
        <div class="field">
          <label>Ground name</label>
          <input type="text" [(ngModel)]="editName" />
        </div>
        <div class="field">
          <label>Address</label>
          <input type="text" [(ngModel)]="editAddress" />
        </div>
        <div class="field">
          <label>City</label>
          <input type="text" [(ngModel)]="editCity" />
        </div>
        <div class="field">
          <label>Contact phone</label>
          <input type="text" [(ngModel)]="editContactPhone" />
        </div>
        <div style="display:flex;gap:8px;">
          <button (click)="save()" [disabled]="saving" style="flex:1;background:var(--accent);color:#fff;border-color:var(--accent);">
            {{ saving ? 'Saving...' : 'Save changes' }}
          </button>
          <button (click)="editing = false" style="flex:1;">Cancel</button>
        </div>
      </div>
    </ng-container>
  `
})
export class GroundDetailComponent implements OnInit {
  ground: Ground | null = null;
  error = '';
  editing = false;
  saving = false;

  editName = '';
  editAddress = '';
  editCity = '';
  editContactPhone = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private groundService: GroundService,
    private auth: AuthService
  ) {}

  get isCreator(): boolean {
    const uid = this.auth.currentUser()?.id;
    return !!this.ground && this.ground.createdById === uid;
  }

  ngOnInit(): void {
    this.load();
  }

  private load(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.groundService.get(id).subscribe({
      next: (res) => {
        this.ground = res.ground;
        this.editName = res.ground.name;
        this.editAddress = res.ground.address ?? '';
        this.editCity = res.ground.city ?? '';
        this.editContactPhone = res.ground.contactPhone ?? '';
      },
      error: (err) => (this.error = err?.error?.error || 'Could not load ground.')
    });
  }

  save(): void {
    if (!this.ground) return;
    this.saving = true;
    this.groundService
      .update(this.ground.id, {
        name: this.editName,
        address: this.editAddress,
        city: this.editCity,
        contactPhone: this.editContactPhone
      })
      .subscribe({
        next: (res) => {
          this.saving = false;
          this.ground = res.ground;
          this.editing = false;
        },
        error: (err) => {
          this.saving = false;
          this.error = err?.error?.error || 'Could not update ground.';
        }
      });
  }

  remove(): void {
    if (!this.ground) return;
    this.groundService.delete(this.ground.id).subscribe({
      next: () => this.router.navigate(['/grounds']),
      error: (err) => (this.error = err?.error?.error || 'Could not delete ground.')
    });
  }
}