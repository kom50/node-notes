import { expect, describe, it, beforeAll } from 'vitest';
import supertest from 'supertest';

describe('Cluster HTTP Server', () => {
  let server;

  beforeAll(async () => {
    server = supertest('http://localhost:8000');
  });

  it('should respond with "Hello, world!" for root endpoint', async () => {
    const res = await server.get('/');
    expect(res.status).toBe(200);
    expect(res.text).toBe('Hello, world!');
  });

  it('should respond with correct computation result for /compute', async () => {
    const res = await server.get('/compute');
    expect(res.status).toBe(200);
    expect(res.text).toBe('Result: 5000000050000000');
  });
});

describe('Cluster HTTP Server - Concurrency Tests', () => {
  let server;

  beforeAll(async () => {
    server = supertest('http://localhost:8000');
  });

  it('should handle 50 concurrent requests to root endpoint', async () => {
    const requests = Array(50)
      .fill()
      .map(() => server.get('/'));
    const responses = await Promise.all(requests);
    responses.forEach((res) => {
      expect(res.status).toBe(200);
      expect(res.text).toBe('Hello, world!');
    });
  });

  it('should handle 10 concurrent requests to compute endpoint', async () => {
    const requests = Array(10)
      .fill()
      .map(() => server.get('/compute'));
    const responses = await Promise.all(requests);
    responses.forEach((res) => {
      expect(res.status).toBe(200);
      expect(res.text).toBe('Result: 5000000050000000');
    });
  });
});
