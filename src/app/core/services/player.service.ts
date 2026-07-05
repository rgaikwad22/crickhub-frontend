import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface PlayerProfile {
  battingStyle: 'RIGHT_HANDED' | 'LEFT_HANDED';
  bowlingStyle: 'NONE' | 'RIGHT_ARM_FAST' | 'RIGHT_ARM_MEDIUM' | 'RIGHT_ARM_SPIN' | 'LEFT_ARM_FAST' | 'LEFT_ARM_MEDIUM' | 'LEFT_ARM_SPIN';
  playingRole: 'BATTER' | 'BOWLER' | 'ALL_ROUNDER' | 'WICKET_KEEPER';
  dateOfBirth: string | null;
}

export interface PlayerStats {
  matches: number;
  runs: number;
  ballsFaced: number;
  fours: number;
  sixes: number;
  highestScore: number;
  battingAverage: number | null;
  strikeRate: number | null;
  wickets: number;
  runsConceded: number;
  ballsBowled: number;
  economy: number | null;
  bestBowling: string | null;
}

export interface PlayerDetail {
  user: { id: number; name: string; role: string; avatarUrl: string | null };
  profile: PlayerProfile | null;
  stats: PlayerStats;
}

const API = 'http://localhost:4000/api/players';

@Injectable({ providedIn: 'root' })
export class PlayerService {
  constructor(private http: HttpClient) {}

  getMe(): Observable<PlayerDetail> {
    return this.http.get<PlayerDetail>(`${API}/me`);
  }

  getPlayer(userId: number): Observable<PlayerDetail> {
    return this.http.get<PlayerDetail>(`${API}/${userId}`);
  }

  updateMe(data: { battingStyle?: string; bowlingStyle?: string; playingRole?: string; dateOfBirth?: string | null }): Observable<{ profile: PlayerProfile }> {
    return this.http.put<{ profile: PlayerProfile }>(`${API}/me`, data);
  }
}