// ============================================
// PawsGlobal API - Park Controller
// ============================================

import { Request, Response } from 'express';
import { parkService } from '../services/parkService';

export const parkController = {
    async getNearby(req: Request, res: Response) {
        try {
            const { lat, lng, radius_km, losloopgebied } = req.query;
            if (!lat || !lng) return res.status(400).json({ error: 'lat and lng are required' });

            const parks = await parkService.getNearby(
                parseFloat(lat as string),
                parseFloat(lng as string),
                parseFloat(radius_km as string || '5') * 1000,
                losloopgebied === 'true'
            );
            res.json(parks);
        } catch (error: any) {
            res.status(500).json({ error: error.message });
        }
    },

    async checkIn(req: Request, res: Response) {
        try {
            const checkin = await parkService.checkIn(req.body);
            res.status(201).json(checkin);
        } catch (error: any) {
            res.status(400).json({ error: error.message });
        }
    },

    async checkOut(req: Request, res: Response) {
        try {
            await parkService.checkOut(req.params.id as string);
            res.status(204).send();
        } catch (error: any) {
            res.status(500).json({ error: error.message });
        }
    }
};
