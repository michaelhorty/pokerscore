import { PayInfo } from './pay-info.model';

export class GamePlayer {
  playerId: string = '';
  alias: string = '';
  winningsInfo: PayInfo = new PayInfo();
  place?: number;
}

export class PokerGame {
  id: string = '';
  name: string = '';
  dateTime: string = '';
  players: GamePlayer[] = [];
  wta: boolean = false;
  payAmount: number = 0;
  totalPayout: number = 0;
  paymentsFinalized: boolean = false;
}

