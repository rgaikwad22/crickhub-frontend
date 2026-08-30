import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { io, Socket } from 'socket.io-client';
import { AuthService } from './auth.service';

export interface BatsmanStat {
  runs: number;
  balls: number;
  fours: number;
  sixes: number;
  out: boolean;
  howOut: string;
}

export interface BowlerStat {
  balls: number;
  runs: number;
  wickets: number;
}

export interface Innings {
  battingTeam: string;
  bowlingTeam: string;
  battingPlayers: string[];
  bowlingPlayers: string[];
  batsmen: Record<string, BatsmanStat>;
  bowlers: Record<string, BowlerStat>;
  strikerIdx: number;
  nonStrikerIdx: number;
  nextBatsmanIdx: number;
  currentBowler: string | null;
  prevBowler: string | null;
  needBowlerSelection: boolean;
  needOpeningBattersSelection: boolean;
  needBatsmanSelection: boolean;
  pendingBatsmanSlot: 'striker' | 'nonStriker' | null;
  score: number;
  wickets: number;
  legalBalls: number;
  thisOver: { label: string; kind: string }[];
  target: number | null;
  allOut: boolean;
  resultText: string;
  undoStack: unknown[];
}

export interface InningsSummary {
  team: string;
  score: number;
  wickets: number;
  overs: string;
  batsmen: Record<string, BatsmanStat>;
  bowlers: Record<string, BowlerStat>;
  bowlingTeam: string;
}

export interface MatchState {
  teamA: string;
  teamB: string;
  playersA: string[];
  playersB: string[];
  overs: number;
  screen: 'toss' | 'scoring' | 'inningsBreak' | 'result';
  innings: 1 | 2;
  battingFirst: 'A' | 'B' | null;
  inn: Innings | null;
  inn1Summary: InningsSummary | null;
}

export interface MatchRecord {
  id: number;
  teamA: string;
  teamB: string;
  teamAId: number | null;
  teamBId: number | null;
  groundId: number | null;
  groundName: string | null;
  overs: number;
  screen: string;
  createdAt: string;
  updatedAt: string;
  state: MatchState;
  canScore: boolean;
}

const API = 'http://localhost:4000/api/matches';

@Injectable({ providedIn: 'root' })
export class MatchService {
  private currentMatchSubject = new BehaviorSubject<MatchRecord | null>(null);
  private socket: Socket | null = null;
  current$ = this.currentMatchSubject.asObservable();

  constructor(private http: HttpClient, private auth: AuthService) {}

  get current(): MatchRecord | null {
    return this.currentMatchSubject.value;
  }

  list(): Observable<{ matches: MatchRecord[] }> {
    return this.http.get<{ matches: MatchRecord[] }>(API);
  }

  create(payload: {
    teamA?: string;
    teamB?: string;
    playersA?: string[];
    playersB?: string[];
    teamAId?: number;
    teamBId?: number;
    groundId?: number;
    overs: number;
  }) {
    return this.http.post<{ match: MatchRecord }>(API, payload).pipe(
      tap((res) => this.currentMatchSubject.next(res.match))
    );
  }

  load(id: number) {
    return this.http.get<{ match: MatchRecord }>(`${API}/${id}`).pipe(
      tap((res) => this.currentMatchSubject.next(res.match))
    );
  }

  toss(battingFirst: 'A' | 'B') {
    return this.act(`toss`, { battingFirst });
  }

  selectOpeners(striker: string, nonStriker: string) {
    return this.act('select-openers', { striker, nonStriker });
  }

  selectNextBatsman(name: string) {
    return this.act('select-next-batsman', { name });
  }

  selectBowler(name: string) {
    return this.act(`select-bowler`, { name });
  }

  scoreRun(runs: number) {
    return this.act(`ball`, { type: 'run', runs });
  }

  scoreWide() {
    return this.act(`ball`, { type: 'wide' });
  }

  scoreNoBall() {
    return this.act(`ball`, { type: 'noball' });
  }

  scoreBye() {
    return this.act(`ball`, { type: 'bye' });
  }

  scoreLegBye() {
    return this.act(`ball`, { type: 'legbye' });
  }

  scoreWicket(dismissal: string) {
    return this.act(`ball`, { type: 'wicket', dismissal });
  }

  undo() {
    return this.act(`undo`, {});
  }

  startSecondInnings() {
    return this.act(`second-innings`, {});
  }

  watch(id: number): void {
    const token = this.auth.token;
    if (!token) return;

    this.stopWatching();
    this.socket = io('http://localhost:4000', { auth: { token } });
    this.socket.on('connect', () => this.socket?.emit('match:join', id));
    this.socket.on('match:update', (event: { id: number }) => {
      if (event.id === id) this.load(id).subscribe();
    });
  }

  stopWatching(): void {
    this.socket?.disconnect();
    this.socket = null;
  }

  private act(path: string, body: Record<string, unknown>) {
    const id = this.current?.id;
    if (!id) throw new Error('No active match.');
    return this.http.post<{ match: MatchRecord }>(`${API}/${id}/${path}`, body).pipe(
      tap((res) => this.currentMatchSubject.next(res.match))
    );
  }
}
