const express = require('express');
const router = express.Router();
const problemController = require('../controllers/problemController');

// Define routes
router.get('/', problemController.getProblems);
router.get('/random', problemController.getRandomProblem);
router.get('/:id', problemController.getProblemById);
router.post('/', problemController.createProblem);
router.put('/:id', problemController.updateProblem);
router.delete('/:id', problemController.deleteProblem);

module.exports = router;
