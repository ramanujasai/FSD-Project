const request = require('supertest');
const app = require('../server');
const db = require('../db/database');

// Setup database before stats tests
beforeAll(async () => {
    return new Promise((resolve, reject) => {
        db.serialize(() => {
            db.run('DELETE FROM problems', (err) => {
                if (err) return reject(err);
            });
            // Insert dummy data
            const query = `
                INSERT INTO problems (name, platform, status, difficulty, tags, date_solved)
                VALUES (?, ?, ?, ?, ?, ?)
            `;
            db.run(query, ['P1', 'LeetCode', 'Solved', 'Easy', 'Array', new Date().toISOString()]);
            db.run(query, ['P2', 'Codeforces', 'Unsolved', 'Hard', 'Graph', null]);
            db.run(query, ['P3', 'HackerRank', 'Attempted', 'Medium', 'DP', null], (err) => {
                if (err) return reject(err);
                resolve();
            });
        });
    });
});

afterAll((done) => {
    db.close(done);
});

describe('Stats API Endpoints', () => {
    it('should get dashboard stats', async () => {
        const res = await request(app).get('/api/stats/dashboard');
        expect(res.statusCode).toEqual(200);
        expect(res.body).toHaveProperty('total', 3);
        expect(res.body).toHaveProperty('solved', 1);
        expect(res.body).toHaveProperty('unsolved', 1);
        expect(res.body).toHaveProperty('attempted', 1);
        expect(res.body).toHaveProperty('topTags');
        expect(Array.isArray(res.body.topTags)).toBeTruthy();
        expect(res.body).toHaveProperty('difficultyDistribution');
    });

    it('should get chart stats', async () => {
        const res = await request(app).get('/api/stats/charts');
        expect(res.statusCode).toEqual(200);
        expect(res.body).toHaveProperty('byDifficulty');
        expect(res.body).toHaveProperty('overTime');
        expect(res.body).toHaveProperty('byPlatform');
        expect(res.body).toHaveProperty('commonTags');
        expect(Array.isArray(res.body.byPlatform)).toBeTruthy();
        expect(res.body.byPlatform.length).toBeGreaterThan(0);
        expect(res.body.byPlatform[0].label).toEqual('LeetCode');
        expect(res.body.byPlatform[0].value).toEqual(1);
    });
});
