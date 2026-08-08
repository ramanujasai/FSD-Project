const request = require('supertest');
const app = require('../server');
const db = require('../db/database');

// Clear database before tests
beforeAll((done) => {
    db.run('DELETE FROM problems', done);
});

afterAll((done) => {
    db.close(done);
});

describe('Problem API Endpoints', () => {
    let createdProblemId;

    it('should create a new problem', async () => {
        const res = await request(app)
            .post('/api/problems')
            .send({
                name: 'Two Sum',
                platform: 'LeetCode',
                url: 'https://leetcode.com/problems/two-sum/',
                difficulty: 'Easy',
                tags: 'Array, Hash Table',
                status: 'Solved',
                language: 'JavaScript',
                date_solved: '2023-10-27',
                notes: 'Use a map for O(n) time complexity.'
            });

        expect(res.statusCode).toEqual(201);
        expect(res.body).toHaveProperty('id');
        expect(res.body.message).toEqual('Problem created successfully');
        createdProblemId = res.body.id;
    });

    it('should require name and platform to create problem', async () => {
        const res = await request(app)
            .post('/api/problems')
            .send({
                difficulty: 'Easy'
            });

        expect(res.statusCode).toEqual(400);
        expect(res.body.error).toEqual('Name and platform are required');
    });

    it('should get all problems', async () => {
        const res = await request(app).get('/api/problems');
        expect(res.statusCode).toEqual(200);
        expect(Array.isArray(res.body)).toBeTruthy();
        expect(res.body.length).toBeGreaterThan(0);
        expect(res.body[0].name).toEqual('Two Sum');
    });

    it('should get a problem by id', async () => {
        const res = await request(app).get(`/api/problems/${createdProblemId}`);
        expect(res.statusCode).toEqual(200);
        expect(res.body.name).toEqual('Two Sum');
    });

    it('should update a problem', async () => {
        const res = await request(app)
            .put(`/api/problems/${createdProblemId}`)
            .send({
                name: 'Two Sum Updated',
                platform: 'LeetCode',
                difficulty: 'Medium'
            });

        expect(res.statusCode).toEqual(200);
        expect(res.body.message).toEqual('Problem updated successfully');

        const updated = await request(app).get(`/api/problems/${createdProblemId}`);
        expect(updated.body.name).toEqual('Two Sum Updated');
        expect(updated.body.difficulty).toEqual('Medium');
    });

    it('should filter problems by difficulty', async () => {
        const res = await request(app).get('/api/problems?difficulty=Medium');
        expect(res.statusCode).toEqual(200);
        expect(res.body.length).toEqual(1);
        expect(res.body[0].difficulty).toEqual('Medium');
    });

    it('should return 404 for random problem if none are unsolved', async () => {
        const res = await request(app).get('/api/problems/random');
        expect(res.statusCode).toEqual(404);
        expect(res.body.error).toEqual('No unsolved problems found matching criteria');
    });

    it('should delete a problem', async () => {
        const res = await request(app).delete(`/api/problems/${createdProblemId}`);
        expect(res.statusCode).toEqual(200);
        expect(res.body.message).toEqual('Problem deleted successfully');

        const getRes = await request(app).get(`/api/problems/${createdProblemId}`);
        expect(getRes.statusCode).toEqual(404);
    });
});
