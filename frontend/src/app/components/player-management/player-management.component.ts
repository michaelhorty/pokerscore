import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../../services/api.service';
import { Player } from '../../../models/player.model';
import { PaymentType } from '../../../models/payment-type.model';

@Component({
  selector: 'app-player-management',
  templateUrl: './player-management.component.html',
  styleUrls: ['./player-management.component.css']
})
export class PlayerManagementComponent implements OnInit {
  players: Player[] = [];
  loading = false;
  error: string | null = null;

  showAddPlayer = false;
  newPlayer = {
    friendlyName: '',
    paymentTypes: [] as { name: string; id: string }[]
  };
  newPaymentType = { name: '', id: '' };

  editingPlayer: Player | null = null;
  editPaymentType = { name: '', id: '' };

  constructor(private apiService: ApiService) {}

  ngOnInit() {
    this.loadPlayers();
  }

  loadPlayers() {
    this.loading = true;
    this.error = null;
    this.apiService.getPlayers().subscribe({
      next: (players) => {
        this.players = players;
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Failed to load players';
        this.loading = false;
        console.error(err);
      }
    });
  }

  toggleAddPlayer() {
    this.showAddPlayer = !this.showAddPlayer;
    this.newPlayer = { friendlyName: '', paymentTypes: [] };
    this.newPaymentType = { name: '', id: '' };
  }

  addPaymentType() {
    if (this.newPaymentType.name && this.newPaymentType.id) {
      this.newPlayer.paymentTypes.push({ ...this.newPaymentType });
      this.newPaymentType = { name: '', id: '' };
    }
  }

  removePaymentType(index: number) {
    this.newPlayer.paymentTypes.splice(index, 1);
  }

  createPlayer() {
    if (!this.newPlayer.friendlyName) {
      this.error = 'Player name is required';
      return;
    }

    this.loading = true;
    this.apiService.createPlayer(this.newPlayer).subscribe({
      next: () => {
        this.loadPlayers();
        this.toggleAddPlayer();
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Failed to create player';
        this.loading = false;
        console.error(err);
      }
    });
  }

  startEdit(player: Player) {
    this.editingPlayer = { ...player };
    this.editPaymentType = { name: '', id: '' };
  }

  cancelEdit() {
    this.editingPlayer = null;
  }

  addEditPaymentType() {
    if (this.editingPlayer && this.editPaymentType.name && this.editPaymentType.id) {
      this.editingPlayer.paymentTypes.push({ ...this.editPaymentType });
      this.editPaymentType = { name: '', id: '' };
    }
  }

  removeEditPaymentType(index: number) {
    if (this.editingPlayer) {
      this.editingPlayer.paymentTypes.splice(index, 1);
    }
  }

  savePlayer() {
    if (!this.editingPlayer) return;

    this.loading = true;
    this.apiService.updatePlayer(this.editingPlayer.friendlyName, this.editingPlayer).subscribe({
      next: () => {
        this.loadPlayers();
        this.cancelEdit();
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Failed to update player';
        this.loading = false;
        console.error(err);
      }
    });
  }

  deletePlayer(playerName: string) {
    if (confirm(`Are you sure you want to delete player "${playerName}"?`)) {
      this.apiService.deletePlayer(playerName).subscribe({
        next: () => {
          this.loadPlayers();
        },
        error: (err) => {
          this.error = 'Failed to delete player';
          console.error(err);
        }
      });
    }
  }
}

