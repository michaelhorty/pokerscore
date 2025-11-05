import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from '../../../services/api.service';

@Component({
  selector: 'app-create-game',
  templateUrl: './create-game.component.html',
  styleUrls: ['./create-game.component.css']
})
export class CreateGameComponent {
  game = {
    name: '',
    payAmount: 0,
    wta: false,
    dateTime: new Date().toISOString().slice(0, 16)
  };
  error: string | null = null;
  loading = false;

  constructor(
    private apiService: ApiService,
    private router: Router
  ) {}

  onSubmit() {
    if (!this.game.name || this.game.payAmount <= 0) {
      this.error = 'Please provide a game name and pay amount greater than 0';
      return;
    }

    this.loading = true;
    this.error = null;

    this.apiService.createGame(this.game).subscribe({
      next: (game) => {
        this.router.navigate(['/games', game.id]);
      },
      error: (err) => {
        this.error = 'Failed to create game';
        this.loading = false;
        console.error(err);
      }
    });
  }

  cancel() {
    this.router.navigate(['/games']);
  }
}

