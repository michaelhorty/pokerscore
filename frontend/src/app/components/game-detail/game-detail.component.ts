import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../../../services/api.service';
import { PokerGame, GamePlayer } from '../../../models/poker-game.model';
import { Player } from '../../../models/player.model';

@Component({
  selector: 'app-game-detail',
  templateUrl: './game-detail.component.html',
  styleUrls: ['./game-detail.component.css']
})
export class GameDetailComponent implements OnInit {
  game: PokerGame | null = null;
  players: Player[] = [];
  availablePlayers: Player[] = [];
  loading = false;
  error: string | null = null;
  
  showAddPlayer = false;
  selectedPlayerId = '';
  selectedAlias = '';
  newAlias = '';
  useNewAlias = false;

  showEndGameModal = false;
  customPayouts: { [key: string]: number } = {};
  useDefaultRules = true;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private apiService: ApiService
  ) {}

  ngOnInit() {
    const gameId = this.route.snapshot.paramMap.get('id');
    if (gameId) {
      this.loadGame(gameId);
      this.loadAllPlayers();
    }
  }

  loadGame(gameId: string) {
    this.loading = true;
    this.error = null;
    this.apiService.getGame(gameId).subscribe({
      next: (game) => {
        this.game = game;
        this.loading = false;
        if (!this.useDefaultRules) {
          // Initialize custom payouts
          game.players.forEach(p => {
            this.customPayouts[p.playerId] = p.winningsInfo.won;
          });
        }
      },
      error: (err) => {
        this.error = 'Failed to load game';
        this.loading = false;
        console.error(err);
      }
    });
  }

  loadAllPlayers() {
    this.apiService.getPlayers().subscribe({
      next: (players) => {
        this.players = players;
        this.updateAvailablePlayers();
      },
      error: (err) => {
        console.error('Failed to load players', err);
      }
    });
  }

  updateAvailablePlayers() {
    if (!this.game) return;
    const playerIdsInGame = new Set(this.game.players.map(p => p.playerId));
    this.availablePlayers = this.players.filter(p => !playerIdsInGame.has(p.friendlyName));
  }

  toggleAddPlayer() {
    this.showAddPlayer = !this.showAddPlayer;
    this.selectedPlayerId = '';
    this.selectedAlias = '';
    this.newAlias = '';
    this.useNewAlias = false;
    this.updateAvailablePlayers();
  }

  onPlayerSelected() {
    if (this.selectedPlayerId) {
      const player = this.players.find(p => p.friendlyName === this.selectedPlayerId);
      if (player) {
        this.selectedAlias = player.friendlyName;
        if (player.aliasesUsed.length > 0) {
          // Set first alias as default if available
          this.selectedAlias = player.aliasesUsed[0];
        }
      }
    }
  }

  addPlayerToGame() {
    if (!this.game || !this.selectedPlayerId) return;

    const alias = this.useNewAlias ? this.newAlias : this.selectedAlias;
    
    this.apiService.addPlayerToGame(this.game.id, this.selectedPlayerId, alias).subscribe({
      next: () => {
        this.loadGame(this.game!.id);
        this.toggleAddPlayer();
      },
      error: (err) => {
        this.error = 'Failed to add player';
        console.error(err);
      }
    });
  }

  removePlayer(playerId: string) {
    if (!this.game || !confirm('Remove this player from the game?')) return;

    this.apiService.removePlayerFromGame(this.game.id, playerId).subscribe({
      next: () => {
        this.loadGame(this.game!.id);
      },
      error: (err) => {
        this.error = 'Failed to remove player';
        console.error(err);
      }
    });
  }

  setPlayerPlace(playerId: string, place: number) {
    if (!this.game) return;

    this.apiService.setPlayerPlace(this.game.id, playerId, place).subscribe({
      next: () => {
        this.loadGame(this.game!.id);
      },
      error: (err) => {
        this.error = 'Failed to set player place';
        console.error(err);
      }
    });
  }

  setPlayerWinnings(playerId: string, won: number) {
    if (!this.game) return;

    this.apiService.setPlayerWinnings(this.game.id, playerId, won).subscribe({
      next: () => {
        this.loadGame(this.game!.id);
      },
      error: (err) => {
        this.error = 'Failed to set player winnings';
        console.error(err);
      }
    });
  }

  togglePlayerPaid(playerId: string, paid: boolean) {
    if (!this.game) return;

    this.apiService.setPlayerPaid(this.game.id, playerId, paid).subscribe({
      next: () => {
        this.loadGame(this.game!.id);
      },
      error: (err) => {
        this.error = 'Failed to update payment status';
        console.error(err);
      }
    });
  }

  openEndGameModal() {
    if (!this.game) return;
    this.showEndGameModal = true;
    this.useDefaultRules = true;
    // Initialize custom payouts with current winnings
    this.game.players.forEach(p => {
      this.customPayouts[p.playerId] = p.winningsInfo.won;
    });
  }

  closeEndGameModal() {
    this.showEndGameModal = false;
  }

  endGame() {
    if (!this.game) return;

    this.loading = true;
    const payouts = this.useDefaultRules ? undefined : 
      Object.keys(this.customPayouts).map(playerId => ({
        playerId,
        amount: this.customPayouts[playerId] || 0
      }));

    this.apiService.endGame(this.game.id, this.useDefaultRules, payouts).subscribe({
      next: () => {
        this.router.navigate(['/games']);
      },
      error: (err) => {
        this.error = 'Failed to end game';
        this.loading = false;
        console.error(err);
      }
    });
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleString();
  }

  getPlayerName(gamePlayer: GamePlayer): string {
    return gamePlayer.alias || gamePlayer.playerId;
  }

  getPlaceOptions(): number[] {
    if (!this.game) return [];
    const options: number[] = [];
    for (let i = 1; i <= this.game.players.length; i++) {
      options.push(i);
    }
    return options;
  }

  goBack() {
    this.router.navigate(['/games']);
  }
}

