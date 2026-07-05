import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface DashboardData {
  summary: { teamsCount: number; teamsLeading: number; matchesCount: number };
  recentMatches: { id: number; teamA: string; teamB: string; screen: string; overs: number; updatedAt: string }[];
  myTeams: { id: number; name: string; logoUrl: string | null; memberCount: number }[];
}

const API = 'http://localhost:4000/api/dashboard';

@Injectable({ providedIn: 'root' })
export class DashboardService {
  constructor(private http: HttpClient) {}

  get(): Observable<DashboardData> {
    return this.http.get<DashboardData>(API);
  }
}
