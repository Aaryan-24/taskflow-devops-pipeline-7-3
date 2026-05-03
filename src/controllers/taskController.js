const taskService = require('../services/taskService');

function getTasks(req, res) {
  const status = req.query.status;
  const tasks = taskService.getTasks(status);
  res.json({ count: tasks.length, data: tasks });
}

function getTaskById(req, res) {
  const task = taskService.getTaskById(req.params.id);
  if (!task) {
    return res.status(404).json({ message: 'Task not found' });
  }
  return res.json(task);
}

function createTask(req, res) {
  const task = taskService.createTask(req.body);
  return res.status(201).json(task);
}

function updateTask(req, res) {
  const task = taskService.updateTask(req.params.id, req.body);
  if (!task) {
    return res.status(404).json({ message: 'Task not found' });
  }
  return res.json(task);
}

function deleteTask(req, res) {
  const deleted = taskService.deleteTask(req.params.id);
  if (!deleted) {
    return res.status(404).json({ message: 'Task not found' });
  }
  return res.status(204).send();
}

module.exports = {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask
};
