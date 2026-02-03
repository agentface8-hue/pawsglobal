// ============================================
// PawsGlobal API - Dog Controller
// ============================================

import { Request, Response } from 'express';
import { dogService } from '../services/dogService';

export const dogController = {
    async getAll(req: Request, res: Response) {
        try {
            const { userId } = req.query;
            if (!userId) return res.status(400).json({ error: 'userId is required' });
            const dogs = await dogService.getAllForUser(userId as string);
            res.json(dogs);
        } catch (error: any) {
            res.status(500).json({ error: error.message });
        }
    },

    async getOne(req: Request, res: Response) {
        try {
            const dog = await dogService.getById(req.params.id as string);
            res.json(dog);
        } catch (error: any) {
            res.status(404).json({ error: 'Dog not found' });
        }
    },

    async create(req: Request, res: Response) {
        try {
            const dog = await dogService.create(req.body);
            res.status(201).json(dog);
        } catch (error: any) {
            res.status(400).json({ error: error.message });
        }
    },

    async update(req: Request, res: Response) {
        try {
            const dog = await dogService.update(req.params.id as string, req.body);
            res.json(dog);
        } catch (error: any) {
            res.status(400).json({ error: error.message });
        }
    },

    async delete(req: Request, res: Response) {
        try {
            await dogService.delete(req.params.id as string);
            res.status(204).send();
        } catch (error: any) {
            res.status(500).json({ error: error.message });
        }
    }
};
