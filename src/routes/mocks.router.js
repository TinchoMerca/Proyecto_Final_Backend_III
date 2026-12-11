import { Router } from 'express';
import { mocksController } from '../controllers/mocks.controller.js';

const router = Router();

router.get('/users', mocksController.getMockUsers);
router.get('/drivers', mocksController.getMockDrivers);
router.get('/orders', mocksController.getMockOrders);
router.get('/deliveries', mocksController.getMockDeliveries);
router.post('/generateData', mocksController.generateData);

export default router;