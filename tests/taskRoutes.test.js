const request = require('supertest');
const app = require('../src/app');
const taskService = require('../src/services/taskService');

describe('TaskFlow API', () => {
  beforeEach(() => {
    taskService.resetTasksForTesting();
  });

  test('returns health status', async () => {
    const response = await request(app).get('/health');
    expect(response.status).toBe(200);
    expect(response.body.status).toBe('UP');
  });

  test('creates a task', async () => {
    const response = await request(app)
      .post('/api/tasks')
      .send({ title: 'Write tests', description: 'Add API tests', status: 'todo' });

    expect(response.status).toBe(201);
    expect(response.body.title).toBe('Write tests');
    expect(response.body.id).toBeDefined();
  });

  test('rejects invalid task title', async () => {
    const response = await request(app).post('/api/tasks').send({ title: 'Hi' });
    expect(response.status).toBe(400);
  });

  test('updates a task status', async () => {
    const created = await request(app).post('/api/tasks').send({ title: 'Deploy app' });
    const response = await request(app)
      .put(`/api/tasks/${created.body.id}`)
      .send({ status: 'done' });

    expect(response.status).toBe(200);
    expect(response.body.status).toBe('done');
  });

  test('deletes a task', async () => {
    const created = await request(app).post('/api/tasks').send({ title: 'Remove task' });
    const response = await request(app).delete(`/api/tasks/${created.body.id}`);
    expect(response.status).toBe(204);
  });

  test('exposes prometheus metrics', async () => {
    const response = await request(app).get('/metrics');
    expect(response.status).toBe(200);
    expect(response.text).toContain('taskflow_');
  });
});
