import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from '../../../services/api.service';
import { PokerGame } from '../../../models/poker-game.model';

@Component({
  selector: 'app-game-list',
  templateUrl: './game-list.component.html',
  styleUrls: ['./game-list.component.css']
})
export class GameListComponent implements OnInit {
  games: PokerGame[] = [];
  loading = false;
  error: string | null = null;

  constructor(
    private apiService: ApiService,
    private router: Router
  ) {}

  ngOnInit() {
    this.loadGames();
  }

  loadGames() {
    this.loading = true;
    this.error = null;
    this.apiService.getActiveGames().subscribe({
      next: (data) => {
        this.games = data.games;
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Failed to load games';
        this.loading = false;
        console.error(err);
      }
    });
  }

  createGame() {
    this.router.navigate(['/games/new']);
  }

  viewGame(gameId: string) {
    this.router.navigate(['/games', gameId]);
  }

  deleteGame(gameId: string) {
    if (confirm('Are you sure you want to delete this game?')) {
      this.apiService.deleteGame(gameId).subscribe({
        next: () => {
          this.loadGames();
        },
        error: (err) => {
          this.error = 'Failed to delete game';
          console.error(err);
        }
      });
    }
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleString();
  }
}

