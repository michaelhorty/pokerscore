import { Router, Request, Response } from 'express';
import { DataService } from '../services/DataService';
import { Player } from '../models/Player';
import { PaymentType } from '../models/PaymentType';

const router = Router();

// Get all players
router.get('/', (req: Request, res: Response) => {
  try {
    const players = DataService.getPlayers();
    res.json(players);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch players' });
  }
});

// Get a specific player
router.get('/:name', (req: Request, res: Response) => {
  try {
    const players = DataService.getPlayers();
    const player = players.find(p => p.friendlyName === req.params.name);
    
    if (!player) {
      return res.status(404).json({ error: 'Player not found' });
    }
    
    res.json(player);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch player' });
  }
});

// Create a new player
router.post('/', (req: Request, res: Response) => {
  try {
    const { friendlyName, paymentTypes } = req.body;
    
    if (!friendlyName) {
      return res.status(400).json({ error: 'friendlyName is required' });
    }

    const players = DataService.getPlayers();
    
    // Check if player already exists
    if (players.some(p => p.friendlyName === friendlyName)) {
      return res.status(400).json({ error: 'Player already exists' });
    }

    const player = new Player(friendlyName);
    
    if (paymentTypes && Array.isArray(paymentTypes)) {
      player.paymentTypes = paymentTypes.map((pt: any) => new PaymentType(pt.name, pt.id));
    }

    players.push(player);
    DataService.savePlayers(players);

    res.status(201).json(player);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create player' });
  }
});

// Update a player
router.patch('/:name', (req: Request, res: Response) => {
  try {
    const players = DataService.getPlayers();
    const player = players.find(p => p.friendlyName === req.params.name);
    
    if (!player) {
      return res.status(404).json({ error: 'Player not found' });
    }

    const { friendlyName, paymentTypes, aliasesUsed } = req.body;
    
    if (friendlyName !== undefined && friendlyName !== req.params.name) {
      // Check if new name already exists
      if (players.some(p => p.friendlyName === friendlyName && p.friendlyName !== req.params.name)) {
        return res.status(400).json({ error: 'Player name already exists' });
      }
      player.friendlyName = friendlyName;
    }
    
    if (paymentTypes !== undefined && Array.isArray(paymentTypes)) {
      player.paymentTypes = paymentTypes.map((pt: any) => new PaymentType(pt.name, pt.id));
    }
    
    if (aliasesUsed !== undefined && Array.isArray(aliasesUsed)) {
      player.aliasesUsed = aliasesUsed;
    }

    DataService.savePlayers(players);

    res.json(player);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update player' });
  }
});

// Delete a player
router.delete('/:name', (req: Request, res: Response) => {
  try {
    const players = DataService.getPlayers();
    const playerIndex = players.findIndex(p => p.friendlyName === req.params.name);
    
    if (playerIndex === -1) {
      return res.status(404).json({ error: 'Player not found' });
    }

    players.splice(playerIndex, 1);
    DataService.savePlayers(players);

    res.json({ message: 'Player deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete player' });
  }
});

export default router;

