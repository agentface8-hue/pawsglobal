// ============================================
// PawsGlobal API - Routes Index
// ============================================

import { Router } from 'express';
import { dogController } from '../controllers/dogController';
import { alertController } from '../controllers/alertController';
import { parkController } from '../controllers/parkController';
import { trailController } from '../controllers/trailController';
import { venueController } from '../controllers/venueController';

const router: Router = Router();

// Dog Routes
router.get('/dogs', dogController.getAll);
router.get('/dogs/:id', dogController.getOne);
router.post('/dogs', dogController.create);
router.put('/dogs/:id', dogController.update);
router.delete('/dogs/:id', dogController.delete);

// Alert Routes
router.get('/alerts', alertController.getNearby);
router.get('/alerts/:id', alertController.getOne);
router.post('/alerts', alertController.create);
router.post('/alerts/:id/sightings', alertController.createSighting);

// Park Routes
router.get('/parks', parkController.getNearby);
router.post('/parks/checkin', parkController.checkIn);
router.post('/parks/checkin/:id/checkout', parkController.checkOut);

// Trail Routes
router.get('/trails', trailController.getNearby);
router.post('/trails/activities', trailController.recordActivity);
router.get('/users/:userId/activities', trailController.getUserActivities);

// Venue Routes
router.get('/venues', venueController.getNearby);
router.post('/venues/reviews', venueController.addReview);

export default router;
