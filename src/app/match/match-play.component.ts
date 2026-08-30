import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { MatchRecord, MatchService } from '../core/services/match.service';

@Component({
  selector: 'app-match-play',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './match-play.component.html'
})
export class MatchPlayComponent implements OnInit, OnDestroy {
  match: MatchRecord | null = null;
  error = '';
  showWicketPanel = false;
  resultView: 'first' | 'second' = 'second';
  dismissalTypes = ['Bowled', 'Caught', 'LBW', 'Stumped', 'Run out'];
  runValues = [0, 1, 2, 3, 4, 6];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private matchService: MatchService
  ) {}

  ngOnInit(): void {
    this.matchService.current$.subscribe((m) => (this.match = m));
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.matchService.watch(id);
    this.matchService.load(id).subscribe({
      error: () => (this.error = 'Could not load that match.')
    });
  }

  ngOnDestroy(): void {
    this.matchService.stopWatching();
  }

  get state() {
    return this.match?.state ?? null;
  }

  get groundName(): string | null {
    return this.match?.groundName ?? null;
  }

  get inn() {
    return this.state?.inn ?? null;
  }

  get striker(): string {
    if (!this.inn) return '';
    return this.inn.battingPlayers[this.inn.strikerIdx];
  }

  get nonStriker(): string {
    if (!this.inn) return '';
    return this.inn.battingPlayers[this.inn.nonStrikerIdx];
  }

  get crr(): string {
    if (!this.inn || !this.inn.legalBalls) return '0.00';
    return (this.inn.score / (this.inn.legalBalls / 6)).toFixed(2);
  }

  get oversStr(): string {
    if (!this.inn) return '0.0';
    return `${Math.floor(this.inn.legalBalls / 6)}.${this.inn.legalBalls % 6}`;
  }

  get ballsLeft(): number {
    if (!this.inn || !this.state) return 0;
    return this.state.overs * 6 - this.inn.legalBalls;
  }

  get runsNeeded(): number {
    if (!this.inn || this.inn.target === null) return 0;
    return this.inn.target - this.inn.score;
  }

  get rrr(): string {
    if (this.ballsLeft <= 0) return '0.00';
    return (Math.max(this.runsNeeded, 0) / (this.ballsLeft / 6)).toFixed(2);
  }

  get bowlerLine(): string {
    if (!this.inn || !this.inn.currentBowler) return '';
    const bw = this.inn.bowlers[this.inn.currentBowler];
    return `${Math.floor(bw.balls / 6)}.${bw.balls % 6}-${bw.runs}-${bw.wickets}`;
  }

  get availableBowlers(): string[] {
    if (!this.inn) return [];
    return this.inn.bowlingPlayers.filter((p) => p !== this.inn!.prevBowler);
  }

  get availableBatters(): string[] {
    if (!this.inn) return [];
    return this.inn.battingPlayers.filter((player, index) =>
      !this.inn!.batsmen[player].out && index !== this.inn!.strikerIdx && index !== this.inn!.nonStrikerIdx
    );
  }

  get battingRows() {
    if (!this.inn) return [];
    return this.buildBattingRows(this.inn.battingPlayers, this.inn.batsmen, this.inn.strikerIdx, this.inn.nonStrikerIdx);
  }

  get bowlingRows() {
    if (!this.inn) return [];
    return this.buildBowlingRows(this.inn.bowlers);
  }

  get firstInningsBattingRows() {
    const s = this.state?.inn1Summary;
    if (!s) return [];
    return this.buildBattingRows(Object.keys(s.batsmen), s.batsmen, -1, -1);
  }

  get firstInningsBowlingRows() {
    const s = this.state?.inn1Summary;
    if (!s) return [];
    return this.buildBowlingRows(s.bowlers);
  }

  private buildBattingRows(
    players: string[],
    batsmen: Record<string, { runs: number; balls: number; fours: number; sixes: number; out: boolean; howOut: string }>,
    strikerIdx: number,
    nonStrikerIdx: number
  ) {
    return players
      .map((p) => {
        const b = batsmen[p];
        const isBattingNow = strikerIdx >= 0 && (players[strikerIdx] === p || players[nonStrikerIdx] === p);
        if (b.balls === 0 && !b.out && !isBattingNow) return null;
        const sr = b.balls ? ((b.runs / b.balls) * 100).toFixed(1) : '0.0';
        const status = b.out ? b.howOut : isBattingNow ? 'batting' : 'not out';
        const onStrike = !b.out && strikerIdx >= 0 && players[strikerIdx] === p;
        return { name: p, onStrike, status, runs: b.runs, balls: b.balls, fours: b.fours, sixes: b.sixes, sr };
      })
      .filter((r): r is NonNullable<typeof r> => r !== null);
  }

  private buildBowlingRows(bowlers: Record<string, { balls: number; runs: number; wickets: number }>) {
    return Object.keys(bowlers)
      .filter((n) => bowlers[n].balls > 0)
      .map((n) => {
        const bw = bowlers[n];
        const overs = `${Math.floor(bw.balls / 6)}.${bw.balls % 6}`;
        const econ = bw.balls ? (bw.runs / (bw.balls / 6)).toFixed(1) : '0.0';
        return { name: n, overs, runs: bw.runs, wickets: bw.wickets, econ };
      });
  }

  chooseBattingFirst(team: 'A' | 'B'): void {
    this.matchService.toss(team).subscribe({ error: (err) => (this.error = err?.error?.error || 'Could not start match.') });
  }

  selectBowler(name: string): void {
    if (!name) return;
    this.matchService.selectBowler(name).subscribe({ error: (err) => (this.error = err?.error?.error || 'Could not select bowler.') });
  }

  selectOpeners(striker: string, nonStriker: string): void {
    this.matchService.selectOpeners(striker, nonStriker).subscribe({
      error: (err) => (this.error = err?.error?.error || 'Could not select opening batters.')
    });
  }

  selectNextBatsman(name: string): void {
    if (!name) return;
    this.matchService.selectNextBatsman(name).subscribe({
      error: (err) => (this.error = err?.error?.error || 'Could not select the incoming batter.')
    });
  }

  scoreRun(runs: number): void {
    this.matchService.scoreRun(runs).subscribe({ error: (err) => (this.error = err?.error?.error || 'Could not score ball.') });
  }

  scoreWide(): void {
    this.matchService.scoreWide().subscribe({ error: (err) => (this.error = err?.error?.error || 'Could not score ball.') });
  }

  scoreNoBall(): void {
    this.matchService.scoreNoBall().subscribe({ error: (err) => (this.error = err?.error?.error || 'Could not score ball.') });
  }

  scoreBye(): void {
    this.matchService.scoreBye().subscribe({ error: (err) => (this.error = err?.error?.error || 'Could not score ball.') });
  }

  scoreLegBye(): void {
    this.matchService.scoreLegBye().subscribe({ error: (err) => (this.error = err?.error?.error || 'Could not score ball.') });
  }

  openWicketPanel(): void {
    this.showWicketPanel = true;
  }

  closeWicketPanel(): void {
    this.showWicketPanel = false;
  }

  confirmWicket(type: string): void {
    this.showWicketPanel = false;
    this.matchService.scoreWicket(type).subscribe({ error: (err) => (this.error = err?.error?.error || 'Could not score wicket.') });
  }

  undo(): void {
    this.matchService.undo().subscribe({ error: (err) => (this.error = err?.error?.error || 'Nothing to undo.') });
  }

  startSecondInnings(): void {
    this.matchService.startSecondInnings().subscribe({ error: (err) => (this.error = err?.error?.error || 'Could not start second innings.') });
  }

  backToMatches(): void {
    this.router.navigate(['/matches']);
  }
}
