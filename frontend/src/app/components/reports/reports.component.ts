import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../../services/api.service';
import { PokerGame } from '../../../models/poker-game.model';

@Component({
  selector: 'app-reports',
  templateUrl: './reports.component.html',
  styleUrls: ['./reports.component.css']
})
export class ReportsComponent implements OnInit {
  activeGames: PokerGame[] = [];
  historyGames: PokerGame[] = [];
  playerTotals: any[] = [];
  loading = false;
  error: string | null = null;

  selectedGame: PokerGame | null = null;
  selectedPlayer: string = '';
  playerReport: any = null;

  dateRange = {
    startDate: '',
    endDate: ''
  };

  constructor(private apiService: ApiService) {}

  ngOnInit() {
    this.loadReports();
  }

  loadReports() {
    this.loading = true;
    this.error = null;
    
    this.apiService.getAllGames().subscribe({
      next: (data) => {
        this.activeGames = data.active;
        this.historyGames = data.history;
        this.loadPlayerTotals();
      },
      error: (err) => {
        this.error = 'Failed to load reports';
        this.loading = false;
        console.error(err);
      }
    });
  }

  loadPlayerTotals() {
    this.apiService.getPlayerTotals().subscribe({
      next: (totals) => {
        this.playerTotals = totals;
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Failed to load player totals';
        this.loading = false;
        console.error(err);
      }
    });
  }

  viewGameDetails(gameId: string) {
    const allGames = [...this.activeGames, ...this.historyGames];
    this.selectedGame = allGames.find(g => g.id === gameId) || null;
  }

  closeGameDetails() {
    this.selectedGame = null;
  }

  loadPlayerReport() {
    if (!this.selectedPlayer) return;

    this.loading = true;
    this.apiService.getPlayerReport(
      this.selectedPlayer,
      this.dateRange.startDate || undefined,
      this.dateRange.endDate || undefined
    ).subscribe({
      next: (report) => {
        this.playerReport = report;
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Failed to load player report';
        this.loading = false;
        console.error(err);
      }
    });
  }

  loadHistoryReport() {
    this.loading = true;
    this.apiService.getGameHistory(
      this.dateRange.startDate || undefined,
      this.dateRange.endDate || undefined
    ).subscribe({
      next: (data) => {
        this.historyGames = data.games;
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Failed to load history report';
        this.loading = false;
        console.error(err);
      }
    });
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleString();
  }

  getPlayerName(gamePlayer: any): string {
    return gamePlayer.alias || gamePlayer.playerId;
  }
}

