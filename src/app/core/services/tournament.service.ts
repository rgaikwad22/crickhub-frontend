import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

export interface Tournament { id: number; name: string; format: 'LEAGUE' | 'KNOCKOUT'; status: string; startDate: string | null; description: string | null; overs: number; teams: { id: number; name: string; logoUrl: string | null }[]; fixtures: { id: number; teamA: string; teamB: string; scheduledAt: string | null; status: string; matchId: number | null }[]; }
const API = 'http://localhost:4000/api/tournaments';

@Injectable({ providedIn: 'root' })
export class TournamentService {
  constructor(private http: HttpClient) {}
  list() { return this.http.get<{ tournaments: Tournament[] }>(API); }
  get(id: number) { return this.http.get<{ tournament: Tournament }>(`${API}/${id}`); }
  create(data: { name: string; format: string; startDate?: string | null; description?: string; overs: number; teamIds: number[] }) { return this.http.post<{ tournament: Tournament }>(API, data); }
  generateFixtures(id: number) { return this.http.post<{ tournament: Tournament }>(`${API}/${id}/generate-fixtures`, {}); }
  schedule(id: number, fixtureId: number, scheduledAt: string) { return this.http.put(`${API}/${id}/fixtures/${fixtureId}`, { scheduledAt }); }
  start(id: number, fixtureId: number) { return this.http.post<{ matchId: number }>(`${API}/${id}/fixtures/${fixtureId}/start`, {}); }
}
