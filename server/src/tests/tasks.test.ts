import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../app';
import { connectDatabase, disconnectDatabase } from '../config/db';
import { TaskModel } from '../models/task.model';

let mongoServer: MongoMemoryServer;
const app = createApp();

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await connectDatabase(mongoServer.getUri());
}, 30_000);

afterEach(async () => {
  await TaskModel.deleteMany({});
});

afterAll(async () => {
  await disconnectDatabase();
  await mongoServer.stop();
});

describe('Tasks API', () => {
  it('returns health status', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.database).toBe('connected');
  });

  it('creates, reads, updates, toggles, and deletes a task', async () => {
    const futureDate = new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString();

    const createRes = await request(app).post('/api/tasks').send({
      title: '  Thiết kế REST API  ',
      description: 'Viết tài liệu OpenAPI và endpoint CRUD',
      deadline: futureDate,
      priority: 'High',
    });

    expect(createRes.status).toBe(201);
    expect(createRes.body.data.title).toBe('Thiết kế REST API');
    expect(createRes.body.data.isCompleted).toBe(false);
    expect(createRes.body.data.status).toBe('todo');
    const taskId = createRes.body.data.id as string;

    const updateRes = await request(app).put(`/api/tasks/${taskId}`).send({
      title: 'Hoàn thiện REST API',
      status: 'in_progress',
      priority: 'Medium',
    });
    expect(updateRes.status).toBe(200);
    expect(updateRes.body.data.status).toBe('in_progress');
    expect(updateRes.body.data.isCompleted).toBe(false);

    const toggleRes = await request(app).patch(`/api/tasks/${taskId}/toggle`);
    expect(toggleRes.status).toBe(200);
    expect(toggleRes.body.data.isCompleted).toBe(true);
    expect(toggleRes.body.data.status).toBe('completed');

    const toggleBackRes = await request(app).patch(`/api/tasks/${taskId}/toggle`);
    expect(toggleBackRes.status).toBe(200);
    expect(toggleBackRes.body.data.isCompleted).toBe(false);
    expect(toggleBackRes.body.data.status).toBe('todo');

    const deleteRes = await request(app).delete(`/api/tasks/${taskId}`);
    expect(deleteRes.status).toBe(200);

    const getDeletedRes = await request(app).get(`/api/tasks/${taskId}`);
    expect(getDeletedRes.status).toBe(404);
  });

  it('filters tasks accurately and computes stats including overdue edge case', async () => {
    const pastDate = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const futureDate = new Date(Date.now() + 72 * 60 * 60 * 1000).toISOString();

    await request(app).post('/api/tasks').send({
      title: 'Task quá hạn chưa xong',
      deadline: pastDate,
      priority: 'High',
    });

    await request(app).post('/api/tasks').send({
      title: 'Task quá hạn nhưng đã hoàn thành',
      deadline: pastDate,
      priority: 'Low',
      isCompleted: true,
    });

    await request(app).post('/api/tasks').send({
      title: 'Task đang làm còn hạn',
      deadline: futureDate,
      priority: 'Medium',
      status: 'in_progress',
    });

    const statsRes = await request(app).get('/api/tasks/stats');
    expect(statsRes.status).toBe(200);
    expect(statsRes.body.data).toMatchObject({
      total: 3,
      completed: 1,
      incomplete: 2,
      overdue: 1,
      inProgress: 1,
    });

    const overdueRes = await request(app).get('/api/tasks?filter=overdue');
    expect(overdueRes.body.data).toHaveLength(1);
    expect(overdueRes.body.data[0].title).toBe('Task quá hạn chưa xong');

    const highRes = await request(app).get('/api/tasks?filter=high');
    expect(highRes.body.data).toHaveLength(1);

    const searchRes = await request(app).get('/api/tasks?search=đang làm');
    expect(searchRes.body.data).toHaveLength(1);
  });

  it('rejects invalid input and malformed ObjectId safely', async () => {
    const invalidIdRes = await request(app).get('/api/tasks/not-a-valid-id');
    expect(invalidIdRes.status).toBe(400);

    const blankTitleRes = await request(app).post('/api/tasks').send({
      title: '   ',
      deadline: new Date().toISOString(),
      priority: 'High',
    });
    expect(blankTitleRes.status).toBe(400);
  });
});
