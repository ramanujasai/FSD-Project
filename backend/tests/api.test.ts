import request from 'supertest';
import express from 'express';
import { AnalyzerEngine } from '../src/analyzer';

const app = express();
app.use(express.json());
app.post('/api/analyze', (req, res) => {
  const { code, language } = req.body;
  if (!code || !language) {
    return res.status(400).json({ error: 'Code and language are required' });
  }
  const result = AnalyzerEngine.analyze(code, language);
  res.json(result);
});

describe('API Endpoints', () => {
  it('should return 400 if missing code', async () => {
    const res = await request(app).post('/api/analyze').send({ language: 'java' });
    expect(res.status).toBe(400);
  });

  it('should analyze valid code', async () => {
    const res = await request(app).post('/api/analyze').send({
      code: 'for(int i=0; i<10; i++) {}',
      language: 'java'
    });
    expect(res.status).toBe(200);
    expect(res.body.complexity.time).toBe('O(N)');
  });
});
