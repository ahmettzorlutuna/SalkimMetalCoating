const express = require('express');
const router = express.Router();
const jobController = require('../controllers/job.controller');
const authMiddleware = require('../middleware/auth.middleware');

router.post(
    '/',
    [authMiddleware.checkToken],
    jobController.createJob
)

router.get(
    '/',
    [authMiddleware.checkToken],
    jobController.getAllJobs
)

module.exports = router;