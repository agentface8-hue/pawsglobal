// ============================================
// PawsGlobal API - Trail Controller
// ============================================

import { Request, Response } from 'express';
import { trailService } from '../services/trailService';

export const trailController = {
    async getNearby(req: Request, res: Response) {
        try {
            const { lat, lng, radius_km, difficulty, offLeash } = req.query;
            if (!lat || !lng) return res.status(400).json({ error: 'lat and lng are required' });

            const trails = await trailService.getNearby(
                parseFloat(lat as string),
                parseFloat(lng as string),
                parseFloat(radius_km as string || '25') * 1000,
                difficulty as string,
                offLeash === 'true'
            );
            res.json(trails);
        } catch (error: any) {
            res.status(500).json({ error: error.message });
        }
    },

    async recordActivity(req: Request, res: Response) {
        try {
            const activity = await trailService.recordActivity(req.body);
            res.status(201).json(activity);
        } catch (error: any) {
            res.status(400).json({ error: error.message });
        }
    },

    async getUserActivities(req: Request, res: Response) {
        try {
            const activities = await trailService.getUserActivities(req.params.userId as string);
            res.json(activities);
        } catch (error: any) {
            res.status(500).json({ error: error.message });
        }
    }
};
