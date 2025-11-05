import { Router, Request, Response } from 'express';
import { DataService } from '../services/DataService';
import { PokerGame } from '../models/PokerGame';

const router = Router();

// Get game details (from active or history)
router.get('/game/:id', (req: Request, res: Response) => {
  try {
    const activeGames = DataService.getActiveGames();
    let game = activeGames.games.find(g => g.id === req.params.id);
    
    if (!game) {
      const gameHistory = DataService.getGameHistory();
      game = gameHistory.allGames.find(g => g.id === req.params.id);
    }
    
    if (!game) {
      return res.status(404).json({ error: 'Game not found' });
    }
    
    res.json(game);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch game details' });
  }
});

// Get all games report (active + history)
router.get('/games', (req: Request, res: Response) => {
  try {
    const activeGames = DataService.getActiveGames();
    const gameHistory = DataService.getGameHistory();
    
    res.json({
      active: activeGames.games,
      history: gameHistory.allGames
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch games report' });
  }
});

// Get player totals across all games
router.get('/player-totals', (req: Request, res: Response) => {
  try {
    const players = DataService.getPlayers();
    
    const playerTotals = players.map(player => ({
      friendlyName: player.friendlyName,
      numberOfGamesPlayed: player.numberOfGamesPlayed,
      totalAmountOfDues: player.totalAmountOfDues,
      totalAmountOfWins: player.totalAmountOfWins,
      netWinnings: player.netWinnings
    }));
    
    res.json(playerTotals);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch player totals' });
  }
});

// Get game history with date range filter
router.get('/history', (req: Request, res: Response) => {
  try {
    const { startDate, endDate } = req.query;
    const gameHistory = DataService.getGameHistory();
    
    let filteredGames = gameHistory.allGames;
    
    if (startDate || endDate) {
      filteredGames = gameHistory.allGames.filter(game => {
        const gameDate = new Date(game.dateTime);
        
        if (startDate && gameDate < new Date(startDate as string)) {
          return false;
        }
        
        if (endDate && gameDate > new Date(endDate as string)) {
          return false;
        }
        
        return true;
      });
    }
    
    // Calculate aggregated totals
    const allPlayers = DataService.getPlayers();
    const playerStats = allPlayers.map(player => {
      const gamesInRange = filteredGames.filter(game =>
        game.players.some(gp => gp.playerId === player.friendlyName)
      );
      
      let totalDues = 0;
      let totalWins = 0;
      let gamesPlayed = 0;
      
      gamesInRange.forEach(game => {
        const gamePlayer = game.players.find(gp => gp.playerId === player.friendlyName);
        if (gamePlayer) {
          totalDues += gamePlayer.winningsInfo.dues;
          totalWins += gamePlayer.winningsInfo.won;
          gamesPlayed += 1;
        }
      });
      
      return {
        friendlyName: player.friendlyName,
        numberOfGamesPlayed: gamesPlayed,
        totalAmountOfDues: totalDues,
        totalAmountOfWins: totalWins,
        netWinnings: totalWins - totalDues
      };
    });
    
    res.json({
      games: filteredGames,
      playerStats: playerStats,
      dateRange: {
        startDate: startDate || null,
        endDate: endDate || null
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch game history' });
  }
});

// Get individual player report
router.get('/player/:name', (req: Request, res: Response) => {
  try {
    const { startDate, endDate } = req.query;
    const players = DataService.getPlayers();
    const player = players.find(p => p.friendlyName === req.params.name);
    
    if (!player) {
      return res.status(404).json({ error: 'Player not found' });
    }
    
    const activeGames = DataService.getActiveGames();
    const gameHistory = DataService.getGameHistory();
    const allGames = [...activeGames.games, ...gameHistory.allGames];
    
    let filteredGames = allGames.filter(game =>
      game.players.some(gp => gp.playerId === player.friendlyName)
    );
    
    if (startDate || endDate) {
      filteredGames = filteredGames.filter(game => {
        const gameDate = new Date(game.dateTime);
        
        if (startDate && gameDate < new Date(startDate as string)) {
          return false;
        }
        
        if (endDate && gameDate > new Date(endDate as string)) {
          return false;
        }
        
        return true;
      });
    }
    
    const gameDetails = filteredGames.map(game => {
      const gamePlayer = game.players.find(gp => gp.playerId === player.friendlyName);
      return {
        gameId: game.id,
        gameName: game.name,
        dateTime: game.dateTime,
        alias: gamePlayer?.alias || player.friendlyName,
        dues: gamePlayer?.winningsInfo.dues || 0,
        won: gamePlayer?.winningsInfo.won || 0,
        net: gamePlayer ? (gamePlayer.winningsInfo.won - gamePlayer.winningsInfo.dues) : 0,
        paid: gamePlayer?.winningsInfo.paid || false,
        place: gamePlayer?.place,
        paymentsFinalized: game.paymentsFinalized
      };
    });
    
    const totals = {
      numberOfGamesPlayed: gameDetails.length,
      totalAmountOfDues: gameDetails.reduce((sum, g) => sum + g.dues, 0),
      totalAmountOfWins: gameDetails.reduce((sum, g) => sum + g.won, 0),
      netWinnings: gameDetails.reduce((sum, g) => sum + g.net, 0)
    };
    
    res.json({
      player: {
        friendlyName: player.friendlyName,
        aliasesUsed: player.aliasesUsed,
        paymentTypes: player.paymentTypes
      },
      gameDetails: gameDetails,
      totals: totals
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch player report' });
  }
});

export default router;

