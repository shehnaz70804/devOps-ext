import { describe, it, expect, beforeEach } from './test-framework.js';
import http from 'http';

const API_BASE_URL = 'http://localhost:3000';

function makeRequest(method, path, data = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, API_BASE_URL);
    const options = {
      method,
      headers: { 'Content-Type': 'application/json' },
    };

    const req = http.request(url, options, (res) => {
      let body = '';
      res.on('data', (chunk) => (body += chunk));
      res.on('end', () => {
        try {
          resolve({
            statusCode: res.statusCode,
            body: JSON.parse(body || '{}'),
          });
        } catch {
          resolve({ statusCode: res.statusCode, body });
        }
      });
    });

    req.on('error', reject);

    if (data) req.write(JSON.stringify(data));
    req.end();
  });
}

describe('Student Management API Tests', () => {
  let createdStudents = [];

  beforeEach(async () => {
    for (const id of createdStudents) {
      try {
        await makeRequest('DELETE', `/api/students/${id}`);
      } catch {}
    }
    createdStudents = [];
  });

  // ---------------- HEALTH CHECK ----------------
  describe('Health Check', () => {
    it('should return health status', async () => {
      const response = await makeRequest('GET', '/api/health');
      expect(response.statusCode).toBe(200);
      expect(response.body.status).toBe('OK');
    });
  });

  // ---------------- GET ALL ----------------
  describe('GET /api/students', () => {
    it('should get all students', async () => {
      const response = await makeRequest('GET', '/api/students');
      expect(response.statusCode).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
    });
  });

  // ---------------- GET BY ID ----------------
  describe('GET /api/students/:id', () => {
    it('should get a student by ID', async () => {
      const all = await makeRequest('GET', '/api/students');
      const first = all.body.data[0];

      const response = await makeRequest('GET', `/api/students/${first.id}`);
      expect(response.statusCode).toBe(200);
      expect(response.body.data.id).toBe(first.id);
    });

    it('should return 404 for invalid ID', async () => {
      const response = await makeRequest('GET', '/api/students/invalid-123');
      expect(response.statusCode).toBe(404);
    });
  });

  // ---------------- CREATE ----------------
  describe('POST /api/students', () => {
    it('should create a student', async () => {
      const student = {
        name: 'Test User',
        email: `test-${Date.now()}@mail.com`,
        age: 20,
        course: 'CS',
      };

      const response = await makeRequest('POST', '/api/students', student);
      expect(response.statusCode).toBe(201);
      expect(response.body.data.email).toBe(student.email);

      createdStudents.push(response.body.data.id);
    });
  });

  // ---------------- UPDATE ----------------
  describe('PATCH /api/students/:id', () => {
    it('should update a student', async () => {
      const student = {
        name: 'Update Me',
        email: `upd-${Date.now()}@mail.com`,
        age: 21,
        course: 'Science',
      };

      const created = await makeRequest('POST', '/api/students', student);
      const id = created.body.data.id;
      createdStudents.push(id);

      const response = await makeRequest('PATCH', `/api/students/${id}`, {
        name: 'Updated Name',
      });

      expect(response.statusCode).toBe(200);
      expect(response.body.data.name).toBe('Updated Name');
    });
  });

  // ---------------- DELETE ----------------
  describe('DELETE /api/students/:id', () => {
    it('should delete a student', async () => {
      const student = {
        name: 'Delete Me',
        email: `del-${Date.now()}@mail.com`,
        age: 22,
        course: 'Math',
      };

      const created = await makeRequest('POST', '/api/students', student);
      const id = created.body.data.id;

      const del = await makeRequest('DELETE', `/api/students/${id}`);
      expect(del.statusCode).toBe(200);

      const getDeleted = await makeRequest('GET', `/api/students/${id}`);
      expect(getDeleted.statusCode).toBe(404);
    });
  });
});
