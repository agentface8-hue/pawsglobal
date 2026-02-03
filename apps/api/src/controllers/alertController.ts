// ============================================
// PawsGlobal API - Alert Controller
// ============================================

import { Request, Response } from 'express';
import { alertService } from '../services/alertService';

export const alertController = {
    async getNearby(req: Request, res: Response) {
        try {
            const { lat, lng, radius_km } = req.query;
            if (!lat || !lng) return res.status(400).json({ error: 'lat and lng are required' });

            const alerts = await alertService.getNearby(
                parseFloat(lat as string),
                parseFloat(lng as string),
                parseFloat(radius_km as string || '25') * 1000
            );
            res.json(alerts);
        } catch (error: any) {
            res.status(500).json({ error: error.message });
        }
    },

    async getOne(req: Request, res: Response) {
        try {
            const alert = await alertService.getById(req.params.id as string);
            res.json(alert);
        } catch (error: any) {
            res.status(404).json({ error: 'Alert not found' });
        }
    },

    async create(req: Request, res: Response) {
        try {
            const alert = await alertService.create(req.body);
            res.status(201).json(alert);
        } catch (error: any) {
            res.status(400).json({ error: error.message });
        }
    },

    async createSighting(req: Request, res: Response) {
        try {
            const sighting = await alertService.createSighting({
                ...req.body,
                alert_id: req.params.id
            });
            res.status(201).json(sighting);
        } catch (error: any) {
            res.status(400).json({ error: error.message });
        }
    }
};
