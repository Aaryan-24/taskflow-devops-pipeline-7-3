const { v4: uuidv4 } = require('uuid');

const allowedStatuses = ['todo', 'in-progress', 'done'];

let tasks = [
  {
    id: 'seed-1',
    title: 'Prepare Jenkins demo',
    description: 'Create a full CI/CD pipeline with quality, security, deployment and monitoring.',
    status: 'todo',
    priority: 'high',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
];

function validateTaskInput(payload, isUpdate = false) {
  if (!isUpdate && (!payload.title || payload.title.trim().length < 3)) {
    const error = new Error('Title must contain at least 3 characters');
    error.statusCode = 400;
    throw error;
  }

  if (payload.status && !allowedStatuses.includes(payload.status)) {
    const error = new Error('Status must be todo, in-progress, or done');
    error.statusCode = 400;
    throw error;
  }
}

function getTasks(status) {
  if (!status) {
    return tasks;
  }
  return tasks.filter((task) => task.status === status);
}

function getTaskById(id) {
  return tasks.find((task) => task.id === id);
}

function createTask(payload) {
  validateTaskInput(payload);
  const now = new Date().toISOString();
  const task = {
    id: uuidv4(),
    title: payload.title.trim(),
    description: payload.description || '',
    status: payload.status || 'todo',
    priority: payload.priority || 'medium',
    createdAt: now,
    updatedAt: now
  };
  tasks.push(task);
  return task;
}

function updateTask(id, payload) {
  validateTaskInput(payload, true);
  const task = getTaskById(id);
  if (!task) {
    return null;
  }

  Object.assign(task, {
    title: payload.title ? payload.title.trim() : task.title,
    description: payload.description !== undefined ? payload.description : task.description,
    status: payload.status || task.status,
    priority: payload.priority || task.priority,
    updatedAt: new Date().toISOString()
  });

  return task;
}

function deleteTask(id) {
  const originalLength = tasks.length;
  tasks = tasks.filter((task) => task.id !== id);
  return tasks.length < originalLength;
}

function resetTasksForTesting() {
  tasks = [];
}

module.exports = {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  resetTasksForTesting
};
