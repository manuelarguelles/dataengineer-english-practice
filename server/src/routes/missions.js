import express from 'express';
import missions from '../data/missions.js';

const router = express.Router();

// Get all missions
router.get('/', (req, res) => {
  const { level, status } = req.query;
  let result = missions;
  
  if (level) {
    result = result.filter(m => m.level === level);
  }
  if (status) {
    result = result.filter(m => m.status === status);
  }
  
  res.json(result);
});

// Get mission by ID
router.get('/:id', (req, res) => {
  const mission = missions.find(m => m.id === req.params.id);
  if (!mission) {
    return res.status(404).json({ error: 'Mission not found' });
  }
  res.json(mission);
});

// Submit task answer
router.post('/:id/tasks/:taskId/submit', (req, res) => {
  const { answer } = req.body;
  // TODO: Implement answer validation with AI
  res.json({ 
    success: true, 
    message: 'Answer submitted for evaluation',
    missionId: req.params.id,
    taskId: req.params.taskId
  });
});

export default router;
