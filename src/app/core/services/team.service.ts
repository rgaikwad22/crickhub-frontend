import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface TeamMember {
  id: number;
  role: 'ADMIN' | 'CAPTAIN' | 'PLAYER';
  status: 'INVITED' | 'ACTIVE';
  jerseyNo: number | null;
  userId: number | null;
  name: string;
  email: string;
  avatarUrl: string | null;
  linked: boolean;
}

export interface Team {
  id: number;
  name: string;
  logoUrl: string | null;
  adminId: number;
  createdAt: string;
  updatedAt: string;
  members: TeamMember[];
}

const API = 'http://localhost:4000/api/teams';

@Injectable({ providedIn: 'root' })
export class TeamService {
  constructor(private http: HttpClient) {}

  list(): Observable<{ teams: Team[] }> {
    return this.http.get<{ teams: Team[] }>(API);
  }

  create(payload: { name: string; logoUrl?: string }): Observable<{ team: Team }> {
    return this.http.post<{ team: Team }>(API, payload);
  }

  get(id: number): Observable<{ team: Team }> {
    return this.http.get<{ team: Team }>(`${API}/${id}`);
  }

  update(id: number, payload: { name?: string; logoUrl?: string }): Observable<{ team: Team }> {
    return this.http.put<{ team: Team }>(`${API}/${id}`, payload);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${API}/${id}`);
  }

  addMember(teamId: number, payload: { name: string; email?: string; role?: string; jerseyNo?: number }): Observable<{ member: TeamMember }> {
    return this.http.post<{ member: TeamMember }>(`${API}/${teamId}/members`, payload);
  }

  updateMember(teamId: number, memberId: number, payload: { role?: string; jerseyNo?: number }): Observable<{ member: TeamMember }> {
    return this.http.put<{ member: TeamMember }>(`${API}/${teamId}/members/${memberId}`, payload);
  }

  removeMember(teamId: number, memberId: number): Observable<void> {
    return this.http.delete<void>(`${API}/${teamId}/members/${memberId}`);
  }
}
