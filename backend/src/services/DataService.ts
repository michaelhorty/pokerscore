import * as fs from 'fs';
import * as path from 'path';
import { ActiveGames } from '../models/ActiveGames';
import { GameHistory } from '../models/GameHistory';
import { Player } from '../models/Player';
import { PokerGame } from '../models/PokerGame';

const DATA_DIR = path.join(__dirname, '../../data');
const ACTIVE_GAMES_FILE = path.join(DATA_DIR, 'activeGames.json');
const GAME_HISTORY_FILE = path.join(DATA_DIR, 'gameHistory.json');
const PLAYERS_FILE = path.join(DATA_DIR, 'players.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Initialize files if they don't exist
const initializeFile = (filePath: string, defaultContent: any) => {
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify(defaultContent, null, 2));
  }
};

// Initialize all data files
initializeFile(ACTIVE_GAMES_FILE, new ActiveGames());
initializeFile(GAME_HISTORY_FILE, new GameHistory());
initializeFile(PLAYERS_FILE, []);

export class DataService {
  // Active Games
  static getActiveGames(): ActiveGames {
    const data = fs.readFileSync(ACTIVE_GAMES_FILE, 'utf8');
    return JSON.parse(data);
  }

  static saveActiveGames(activeGames: ActiveGames): void {
    fs.writeFileSync(ACTIVE_GAMES_FILE, JSON.stringify(activeGames, null, 2));
  }

  // Game History
  static getGameHistory(): GameHistory {
    const data = fs.readFileSync(GAME_HISTORY_FILE, 'utf8');
    return JSON.parse(data);
  }

  static saveGameHistory(gameHistory: GameHistory): void {
    fs.writeFileSync(GAME_HISTORY_FILE, JSON.stringify(gameHistory, null, 2));
  }

  // Players
  static getPlayers(): Player[] {
    const data = fs.readFileSync(PLAYERS_FILE, 'utf8');
    return JSON.parse(data);
  }

  static savePlayers(players: Player[]): void {
    fs.writeFileSync(PLAYERS_FILE, JSON.stringify(players, null, 2));
  }

  // Helper to finalize a game (move from active to history)
  static finalizeGame(gameId: string): PokerGame | null {
    const activeGames = this.getActiveGames();
    const gameIndex = activeGames.games.findIndex(g => g.id === gameId);
    
    if (gameIndex === -1) {
      return null;
    }

    const game = activeGames.games[gameIndex];
    game.paymentsFinalized = true;

    // Move to history
    const gameHistory = this.getGameHistory();
    gameHistory.allGames.push(game);
    this.saveGameHistory(gameHistory);

    // Remove from active
    activeGames.games.splice(gameIndex, 1);
    this.saveActiveGames(activeGames);

    return game;
  }
}

