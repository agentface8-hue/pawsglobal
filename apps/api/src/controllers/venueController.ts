// ============================================
// PawsGlobal API - Venue Controller
// ============================================

import { Request, Response } from 'express';
import { venueService } from '../services/venueService';

export const venueController = {
    async getNearby(req: Request, res: Response) {
        try {
            const { lat, lng, radius_km, category, dogsInside } = req.query;
            if (!lat || !lng) return res.status(400).json({ error: 'lat and lng are required' });

            const venues = await venueService.getNearby(
                parseFloat(lat as string),
                parseFloat(lng as string),
                parseFloat(radius_km as string || '5') * 1000,
                category as string,
                dogsInside === 'true'
            );
            res.json(venues);
        } catch (error: any) {
            res.status(500).json({ error: error.message });
        }
    },

    async addReview(req: Request, res: Response) {
        try {
            const review = await venueService.addReview(req.body);
            res.status(201).json(review);
        } catch (error: any) {
            res.status(400).json({ error: error.message });
        }
    }
};
