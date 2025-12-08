import express from 'express';
import * as jobController from '../controllers/job.controller';
import * as authMiddleware from '../middleware/auth.middleware';

const router = express.Router();

router.post(
  '/',
  [authMiddleware.checkToken],
  jobController.createJob
);

router.get(
  '/',
  [authMiddleware.checkToken],
  jobController.getAllJobs
);

router.put(
  '/:id',
  [authMiddleware.checkToken],
  jobController.updateJob
);

router.delete(
  '/:id',
  [authMiddleware.checkToken],
  jobController.deleteJob
);

export default router;
