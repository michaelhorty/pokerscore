import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { PokerGame } from '../models/poker-game.model';
import { Player } from '../models/player.model';
import { ActiveGames } from '../models/active-games.model';

const API_URL = 'http://localhost:3000/api';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  constructor(private http: HttpClient) {}

  // Games
  getActiveGames(): Observable<ActiveGames> {
    return this.http.get<ActiveGames>(`${API_URL}/games`);
  }

  getGame(id: string): Observable<PokerGame> {
    return this.http.get<PokerGame>(`${API_URL}/games/${id}`);
  }

  createGame(game: { name: string; payAmount: number; wta?: boolean; dateTime?: string }): Observable<PokerGame> {
    return this.http.post<PokerGame>(`${API_URL}/games`, game);
  }

  updateGame(id: string, game: Partial<PokerGame>): Observable<PokerGame> {
    return this.http.patch<PokerGame>(`${API_URL}/games/${id}`, game);
  }

  deleteGame(id: string): Observable<any> {
    return this.http.delete(`${API_URL}/games/${id}`);
  }

  // Game Players
  addPlayerToGame(gameId: string, playerId: string, alias?: string): Observable<any> {
    return this.http.post(`${API_URL}/games/${gameId}/players`, { playerId, alias });
  }

  removePlayerFromGame(gameId: string, playerId: string): Observable<any> {
    return this.http.delete(`${API_URL}/games/${gameId}/players/${playerId}`);
  }

  setPlayerPlace(gameId: string, playerId: string, place: number): Observable<any> {
    return this.http.patch(`${API_URL}/games/${gameId}/players/${playerId}/place`, { place });
  }

  setPlayerWinnings(gameId: string, playerId: string, won: number): Observable<any> {
    return this.http.patch(`${API_URL}/games/${gameId}/players/${playerId}/winnings`, { won });
  }

  setPlayerPaid(gameId: string, playerId: string, paid: boolean): Observable<any> {
    return this.http.patch(`${API_URL}/games/${gameId}/players/${playerId}/paid`, { paid });
  }

  endGame(gameId: string, useDefaultRules: boolean = true, customPayouts?: any[]): Observable<PokerGame> {
    return this.http.post<PokerGame>(`${API_URL}/games/${gameId}/end`, {
      useDefaultRules,
      customPayouts
    });
  }

  // Players
  getPlayers(): Observable<Player[]> {
    return this.http.get<Player[]>(`${API_URL}/players`);
  }

  getPlayer(name: string): Observable<Player> {
    return this.http.get<Player>(`${API_URL}/players/${name}`);
  }

  createPlayer(player: { friendlyName: string; paymentTypes?: any[] }): Observable<Player> {
    return this.http.post<Player>(`${API_URL}/players`, player);
  }

  updatePlayer(name: string, player: Partial<Player>): Observable<Player> {
    return this.http.patch<Player>(`${API_URL}/players/${name}`, player);
  }

  deletePlayer(name: string): Observable<any> {
    return this.http.delete(`${API_URL}/players/${name}`);
  }

  // Reports
  getGameDetails(id: string): Observable<PokerGame> {
    return this.http.get<PokerGame>(`${API_URL}/reports/game/${id}`);
  }

  getAllGames(): Observable<{ active: PokerGame[]; history: PokerGame[] }> {
    return this.http.get<{ active: PokerGame[]; history: PokerGame[] }>(`${API_URL}/reports/games`);
  }

  getPlayerTotals(): Observable<any[]> {
    return this.http.get<any[]>(`${API_URL}/reports/player-totals`);
  }

  getGameHistory(startDate?: string, endDate?: string): Observable<any> {
    const params: any = {};
    if (startDate) params.startDate = startDate;
    if (endDate) params.endDate = endDate;
    return this.http.get(`${API_URL}/reports/history`, { params });
  }

  getPlayerReport(name: string, startDate?: string, endDate?: string): Observable<any> {
    const params: any = {};
    if (startDate) params.startDate = startDate;
    if (endDate) params.endDate = endDate;
    return this.http.get(`${API_URL}/reports/player/${name}`, { params });
  }
}

