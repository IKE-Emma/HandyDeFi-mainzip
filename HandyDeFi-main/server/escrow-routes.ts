import { Router, Request, Response } from 'express';
import { IStorage } from './storage';

export function createEscrowRoutes(storage: IStorage) {
  const router = Router();

  /**
   * POST /api/escrow/create
   * Create an escrow entry for a job
   */
  router.post('/escrow/create', async (req: Request, res: Response) => {
    try {
      const { jobId, clientAddress, handymanAddress, amount, currency } = req.body;

      if (!jobId || !clientAddress || !handymanAddress || !amount) {
        return res.status(400).json({ error: 'Missing required fields' });
      }

      // In production, this would interact with the Movement Network smart contract
      const escrowId = `escrow_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      const contractAddress = `0x${Math.random().toString(16).substr(2)}`; // Mock address

      console.log('[Escrow] Created escrow entry:', escrowId);

      res.json({
        escrowId,
        contractAddress,
        status: 'pending',
        clientConfirmed: false,
        handymanConfirmed: false,
      });
    } catch (error) {
      console.error('[Escrow] Error creating escrow:', error);
      res.status(500).json({ error: 'Failed to create escrow' });
    }
  });

  /**
   * POST /api/escrow/confirm
   * Confirm job completion (client or handyman)
   */
  router.post('/escrow/confirm', async (req: Request, res: Response) => {
    try {
      const { escrowId, userAddress, role } = req.body; // role: 'client' or 'handyman'

      if (!escrowId || !userAddress || !role) {
        return res.status(400).json({ error: 'Missing required fields' });
      }

      if (role !== 'client' && role !== 'handyman') {
        return res.status(400).json({ error: 'Invalid role' });
      }

      // In production, this would call the smart contract function
      console.log(`[Escrow] ${role} confirmed for escrow ${escrowId}`);

      res.json({
        escrowId,
        status: 'confirmed',
        confirmed: true,
      });
    } catch (error) {
      console.error('[Escrow] Error confirming:', error);
      res.status(500).json({ error: 'Failed to confirm' });
    }
  });

  /**
   * POST /api/escrow/release
   * Release funds after both parties confirm
   */
  router.post('/escrow/release', async (req: Request, res: Response) => {
    try {
      const { escrowId, releaserAddress } = req.body;

      if (!escrowId || !releaserAddress) {
        return res.status(400).json({ error: 'Missing required fields' });
      }

      // In production, verify both parties have confirmed before releasing
      console.log('[Escrow] Releasing funds for escrow:', escrowId);

      res.json({
        escrowId,
        status: 'released',
        message: 'Funds released to handyman',
      });
    } catch (error) {
      console.error('[Escrow] Error releasing funds:', error);
      res.status(500).json({ error: 'Failed to release funds' });
    }
  });

  /**
   * POST /api/escrow/refund
   * Refund to client in case of dispute
   */
  router.post('/escrow/refund', async (req: Request, res: Response) => {
    try {
      const { escrowId, clientAddress } = req.body;

      if (!escrowId || !clientAddress) {
        return res.status(400).json({ error: 'Missing required fields' });
      }

      // In production, verify conditions for refund
      console.log('[Escrow] Refunding escrow:', escrowId);

      res.json({
        escrowId,
        status: 'refunded',
        message: 'Funds refunded to client',
      });
    } catch (error) {
      console.error('[Escrow] Error refunding:', error);
      res.status(500).json({ error: 'Failed to refund' });
    }
  });

  /**
   * GET /api/escrow/:escrowId/status
   * Get escrow status
   */
  router.get('/escrow/:escrowId/status', async (req: Request, res: Response) => {
    try {
      const { escrowId } = req.params;

      // In production, query the smart contract
      console.log('[Escrow] Getting status for:', escrowId);

      res.json({
        escrowId,
        status: 'pending',
        clientConfirmed: false,
        handymanConfirmed: false,
        bothConfirmed: false,
      });
    } catch (error) {
      console.error('[Escrow] Error getting status:', error);
      res.status(500).json({ error: 'Failed to get status' });
    }
  });

  return router;
}
