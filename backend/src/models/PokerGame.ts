import { Player } from './Player';
import { PayInfo } from './PayInfo';

export class GamePlayer {
  playerId: string;
  alias: string;
  winningsInfo: PayInfo;
  place?: number; // 1 for first place, 2 for second, etc.

  constructor(playerId: string = '', alias: string = '') {
    this.playerId = playerId;
    this.alias = alias;
    this.winningsInfo = new PayInfo();
  }
}

export class PokerGame {
  id: string;
  name: string;
  dateTime: string;
  players: GamePlayer[];
  wta: boolean;
  payAmount: number;
  totalPayout: number;
  paymentsFinalized: boolean;

  constructor(name: string = '', payAmount: number = 0) {
    this.id = this.generateId();
    this.name = name;
    this.dateTime = new Date().toISOString();
    this.players = [];
    this.wta = false;
    this.payAmount = payAmount;
    this.totalPayout = 0;
    this.paymentsFinalized = false;
  }

  private generateId(): string {
    return `game_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

