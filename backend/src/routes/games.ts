import { Router, Request, Response } from 'express';
import { DataService } from '../services/DataService';
import { PaymentRulesService } from '../services/PaymentRulesService';
import { PokerGame, GamePlayer } from '../models/PokerGame';
import { Player } from '../models/Player';

const router = Router();

// Get all active games
router.get('/', (req: Request, res: Response) => {
  try {
    const activeGames = DataService.getActiveGames();
    res.json(activeGames);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch active games' });
  }
});

// Get a specific game
router.get('/:id', (req: Request, res: Response) => {
  try {
    const activeGames = DataService.getActiveGames();
    const game = activeGames.games.find(g => g.id === req.params.id);
    
    if (!game) {
      return res.status(404).json({ error: 'Game not found' });
    }
    
    res.json(game);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch game' });
  }
});

// Create a new game
router.post('/', (req: Request, res: Response) => {
  try {
    const { name, payAmount, wta, dateTime } = req.body;
    
    if (!name || payAmount === undefined) {
      return res.status(400).json({ error: 'Name and payAmount are required' });
    }

    const game = new PokerGame(name, payAmount);
    if (wta !== undefined) game.wta = wta;
    if (dateTime) game.dateTime = dateTime;

    const activeGames = DataService.getActiveGames();
    activeGames.games.push(game);
    DataService.saveActiveGames(activeGames);

    res.status(201).json(game);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create game' });
  }
});

// Delete an active game
router.delete('/:id', (req: Request, res: Response) => {
  try {
    const activeGames = DataService.getActiveGames();
    const gameIndex = activeGames.games.findIndex(g => g.id === req.params.id);
    
    if (gameIndex === -1) {
      return res.status(404).json({ error: 'Game not found' });
    }

    activeGames.games.splice(gameIndex, 1);
    DataService.saveActiveGames(activeGames);

    res.json({ message: 'Game deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete game' });
  }
});

// Add a player to a game
router.post('/:id/players', (req: Request, res: Response) => {
  try {
    const { playerId, alias } = req.body;
    
    if (!playerId) {
      return res.status(400).json({ error: 'playerId is required' });
    }

    const activeGames = DataService.getActiveGames();
    const game = activeGames.games.find(g => g.id === req.params.id);
    
    if (!game) {
      return res.status(404).json({ error: 'Game not found' });
    }

    // Check if player already exists in game
    if (game.players.some(p => p.playerId === playerId)) {
      return res.status(400).json({ error: 'Player already in game' });
    }

    const players = DataService.getPlayers();
    const player = players.find(p => p.friendlyName === playerId);
    
    if (!player) {
      return res.status(404).json({ error: 'Player not found' });
    }

    const gamePlayer = new GamePlayer(playerId, alias || player.friendlyName);
    gamePlayer.winningsInfo.dues = game.payAmount;
    
    // Add alias if it's new
    if (alias && !player.aliasesUsed.includes(alias)) {
      player.aliasesUsed.push(alias);
      DataService.savePlayers(players);
    }

    game.players.push(gamePlayer);
    DataService.saveActiveGames(activeGames);

    res.status(201).json(gamePlayer);
  } catch (error) {
    res.status(500).json({ error: 'Failed to add player to game' });
  }
});

// Delete a player from a game
router.delete('/:id/players/:playerId', (req: Request, res: Response) => {
  try {
    const activeGames = DataService.getActiveGames();
    const game = activeGames.games.find(g => g.id === req.params.id);
    
    if (!game) {
      return res.status(404).json({ error: 'Game not found' });
    }

    const playerIndex = game.players.findIndex(p => p.playerId === req.params.playerId);
    if (playerIndex === -1) {
      return res.status(404).json({ error: 'Player not found in game' });
    }

    game.players.splice(playerIndex, 1);
    DataService.saveActiveGames(activeGames);

    res.json({ message: 'Player removed from game' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to remove player from game' });
  }
});

// Mark player's place
router.patch('/:id/players/:playerId/place', (req: Request, res: Response) => {
  try {
    const { place } = req.body;
    
    if (place === undefined || place < 1) {
      return res.status(400).json({ error: 'Valid place (>=1) is required' });
    }

    const activeGames = DataService.getActiveGames();
    const game = activeGames.games.find(g => g.id === req.params.id);
    
    if (!game) {
      return res.status(404).json({ error: 'Game not found' });
    }

    const player = game.players.find(p => p.playerId === req.params.playerId);
    if (!player) {
      return res.status(404).json({ error: 'Player not found in game' });
    }

    if (place > game.players.length) {
      return res.status(400).json({ error: 'Place cannot exceed number of players' });
    }

    player.place = place;
    DataService.saveActiveGames(activeGames);

    res.json(player);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update player place' });
  }
});

// Mark player's winnings
router.patch('/:id/players/:playerId/winnings', (req: Request, res: Response) => {
  try {
    const { won } = req.body;
    
    if (won === undefined || won < 0) {
      return res.status(400).json({ error: 'Valid won amount (>=0) is required' });
    }

    const activeGames = DataService.getActiveGames();
    const game = activeGames.games.find(g => g.id === req.params.id);
    
    if (!game) {
      return res.status(404).json({ error: 'Game not found' });
    }

    const player = game.players.find(p => p.playerId === req.params.playerId);
    if (!player) {
      return res.status(404).json({ error: 'Player not found in game' });
    }

    player.winningsInfo.won = won;
    
    // Recalculate total payout
    game.totalPayout = game.players.reduce((sum, p) => sum + p.winningsInfo.won, 0);
    
    DataService.saveActiveGames(activeGames);

    res.json(player);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update player winnings' });
  }
});

// Mark player as paid
router.patch('/:id/players/:playerId/paid', (req: Request, res: Response) => {
  try {
    const { paid } = req.body;
    
    if (typeof paid !== 'boolean') {
      return res.status(400).json({ error: 'paid must be a boolean' });
    }

    const activeGames = DataService.getActiveGames();
    const game = activeGames.games.find(g => g.id === req.params.id);
    
    if (!game) {
      return res.status(404).json({ error: 'Game not found' });
    }

    const player = game.players.find(p => p.playerId === req.params.playerId);
    if (!player) {
      return res.status(404).json({ error: 'Player not found in game' });
    }

    player.winningsInfo.paid = paid;
    DataService.saveActiveGames(activeGames);

    res.json(player);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update player paid status' });
  }
});

// End game (finalize payments)
router.post('/:id/end', (req: Request, res: Response) => {
  try {
    const { useDefaultRules, customPayouts } = req.body;

    const activeGames = DataService.getActiveGames();
    const game = activeGames.games.find(g => g.id === req.params.id);
    
    if (!game) {
      return res.status(404).json({ error: 'Game not found' });
    }

    if (game.paymentsFinalized) {
      return res.status(400).json({ error: 'Game already finalized' });
    }

    // Apply payment rules
    if (useDefaultRules !== false) {
      PaymentRulesService.calculateWinnings(game);
    } else if (customPayouts) {
      PaymentRulesService.applyCustomPayouts(game, customPayouts);
    }

    // Update player statistics
    const players = DataService.getPlayers();
    game.players.forEach(gamePlayer => {
      const player = players.find(p => p.friendlyName === gamePlayer.playerId);
      if (player) {
        player.numberOfGamesPlayed += 1;
        player.totalAmountOfDues += gamePlayer.winningsInfo.dues;
        player.totalAmountOfWins += gamePlayer.winningsInfo.won;
      }
    });
    DataService.savePlayers(players);

    // Finalize and move to history
    const finalizedGame = DataService.finalizeGame(game.id);
    
    if (!finalizedGame) {
      return res.status(500).json({ error: 'Failed to finalize game' });
    }

    res.json(finalizedGame);
  } catch (error) {
    res.status(500).json({ error: 'Failed to end game' });
  }
});

// Update game details
router.patch('/:id', (req: Request, res: Response) => {
  try {
    const activeGames = DataService.getActiveGames();
    const game = activeGames.games.find(g => g.id === req.params.id);
    
    if (!game) {
      return res.status(404).json({ error: 'Game not found' });
    }

    const { name, payAmount, wta, dateTime } = req.body;
    
    if (name !== undefined) game.name = name;
    if (payAmount !== undefined) game.payAmount = payAmount;
    if (wta !== undefined) game.wta = wta;
    if (dateTime !== undefined) game.dateTime = dateTime;

    DataService.saveActiveGames(activeGames);

    res.json(game);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update game' });
  }
});

export default router;

