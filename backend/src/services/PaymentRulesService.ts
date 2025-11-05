import { PokerGame, GamePlayer } from '../models/PokerGame';

export class PaymentRulesService {
  /**
   * Calculate winnings based on payment rules:
   * - <=5 players OR WTA=true: 1st place gets 100%
   * - 6-7 players: 1st place 70%, 2nd place 30%
   * - 8+ players: 1st place 70%, 2nd place 30%, 3rd place 20%
   */
  static calculateWinnings(game: PokerGame): void {
    const playersWithPlace = game.players
      .filter(p => p.place !== undefined && p.place > 0)
      .sort((a, b) => (a.place || 0) - (b.place || 0));

    if (playersWithPlace.length === 0) {
      return;
    }

    const totalPlayers = game.players.length;
    let payoutStructure: { place: number; percentage: number }[] = [];

    // Determine payout structure
    if (totalPlayers <= 5 || game.wta) {
      // Winner takes all
      payoutStructure = [{ place: 1, percentage: 100 }];
    } else if (totalPlayers >= 6 && totalPlayers <= 7) {
      // 1st: 70%, 2nd: 30%
      payoutStructure = [
        { place: 1, percentage: 70 },
        { place: 2, percentage: 30 }
      ];
    } else {
      // 8+ players: 1st: 70%, 2nd: 30%, 3rd: 20%
      payoutStructure = [
        { place: 1, percentage: 70 },
        { place: 2, percentage: 30 },
        { place: 3, percentage: 20 }
      ];
    }

    // Reset all winnings
    game.players.forEach(p => {
      p.winningsInfo.won = 0;
    });

    // Apply payout structure
    let totalPayout = 0;
    payoutStructure.forEach(rule => {
      const player = playersWithPlace.find(p => p.place === rule.place);
      if (player) {
        const winnings = (game.payAmount * game.players.length * rule.percentage) / 100;
        player.winningsInfo.won = winnings;
        totalPayout += winnings;
      }
    });

    game.totalPayout = totalPayout;
  }

  /**
   * Apply custom payout amounts (when user manually sets winnings)
   */
  static applyCustomPayouts(game: PokerGame, payouts: { playerId: string; amount: number }[]): void {
    payouts.forEach(payout => {
      const player = game.players.find(p => p.playerId === payout.playerId);
      if (player) {
        player.winningsInfo.won = payout.amount;
      }
    });

    // Recalculate total payout
    game.totalPayout = game.players.reduce((sum, p) => sum + p.winningsInfo.won, 0);
  }
}

