const express = require('express');
const router = express.Router();
const osController = require('../controllers/processController');

router.get('/getpid', osController.getRoots);
router.post('/fork', osController.forkProcess);
router.post('/exec', osController.execProcess);
router.post('/kill', osController.killProcess);
router.post('/wait', osController.waitProcess);
router.post('/pipe', osController.pipeProcess);
router.post('/write', osController.writeFile);
router.get('/files', osController.listFiles);
router.post('/read', osController.readFile);

// NEW: Support for Signal Handling and System Sync
router.post('/signal', osController.sendSignal);
router.get('/sync', osController.syncSystem);

module.exports = router;