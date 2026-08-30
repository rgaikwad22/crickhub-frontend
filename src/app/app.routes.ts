import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { LoginComponent } from './auth/login.component';
import { RegisterComponent } from './auth/register.component';
import { DashboardComponent } from './dashboard/dashboard.component';
import { ProfileComponent } from './players/profile.component';
import { PlayerViewComponent } from './players/player-view.component';
import { TeamsListComponent } from './teams/teams-list.component';
import { NewTeamComponent } from './teams/new-team.component';
import { TeamDetailComponent } from './teams/team-detail.component';
import { GroundsListComponent } from './grounds/grounds-list.component';
import { NewGroundComponent } from './grounds/new-ground.component';
import { GroundDetailComponent } from './grounds/ground-detail.component';
import { MatchesListComponent } from './match/matches-list.component';
import { NewMatchComponent } from './match/new-match.component';
import { MatchPlayComponent } from './match/match-play.component';
import { TournamentsListComponent } from './tournaments/tournaments-list.component';
import { NewTournamentComponent } from './tournaments/new-tournament.component';
import { TournamentDetailComponent } from './tournaments/tournament-detail.component';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'dashboard', component: DashboardComponent, canActivate: [authGuard] },
  { path: 'profile', component: ProfileComponent, canActivate: [authGuard] },
  { path: 'players/:id', component: PlayerViewComponent, canActivate: [authGuard] },
  { path: 'teams', component: TeamsListComponent, canActivate: [authGuard] },
  { path: 'teams/new', component: NewTeamComponent, canActivate: [authGuard] },
  { path: 'teams/:id', component: TeamDetailComponent, canActivate: [authGuard] },
  { path: 'grounds', component: GroundsListComponent, canActivate: [authGuard] },
  { path: 'grounds/new', component: NewGroundComponent, canActivate: [authGuard] },
  { path: 'tournaments', component: TournamentsListComponent, canActivate: [authGuard] },
  { path: 'tournaments/new', component: NewTournamentComponent, canActivate: [authGuard] },
  { path: 'tournaments/:id', component: TournamentDetailComponent, canActivate: [authGuard] },
  { path: 'grounds/:id', component: GroundDetailComponent, canActivate: [authGuard] },
  { path: 'matches', component: MatchesListComponent, canActivate: [authGuard] },
  { path: 'matches/new', component: NewMatchComponent, canActivate: [authGuard] },
  { path: 'matches/:id', component: MatchPlayComponent, canActivate: [authGuard] },
  { path: '**', redirectTo: 'dashboard' }
];
