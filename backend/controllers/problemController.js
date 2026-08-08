const db = require('../db/database');

const problemController = {
    // Get all problems, with optional filtering/searching/sorting
    getProblems: (req, res) => {
        const { search, platform, difficulty, tags, status, sortBy } = req.query;
        let query = 'SELECT * FROM problems WHERE 1=1';
        const params = [];

        if (search) {
            query += ' AND name LIKE ?';
            params.push(`%${search}%`);
        }
        if (platform) {
            query += ' AND platform = ?';
            params.push(platform);
        }
        if (difficulty) {
            query += ' AND difficulty = ?';
            params.push(difficulty);
        }
        if (tags) {
            query += ' AND tags LIKE ?';
            params.push(`%${tags}%`);
        }
        if (status) {
            query += ' AND status = ?';
            params.push(status);
        }

        if (sortBy) {
            // whitelist sort columns
            const validSortColumns = ['name', 'difficulty', 'date_solved', 'created_at'];
            if (validSortColumns.includes(sortBy)) {
                // Determine order (e.g., date descending, name ascending)
                const order = (sortBy === 'date_solved' || sortBy === 'created_at') ? 'DESC' : 'ASC';
                query += ` ORDER BY ${sortBy} ${order}`;
            }
        } else {
             query += ' ORDER BY created_at DESC';
        }

        db.all(query, params, (err, rows) => {
            if (err) {
                return res.status(500).json({ error: err.message });
            }
            res.json(rows);
        });
    },

    // Get a random unsolved problem
    getRandomProblem: (req, res) => {
        const { difficulty, tags } = req.query;
        let query = "SELECT * FROM problems WHERE status = 'Unsolved'";
        const params = [];

        if (difficulty) {
            query += ' AND difficulty = ?';
            params.push(difficulty);
        }
        if (tags) {
            query += ' AND tags LIKE ?';
            params.push(`%${tags}%`);
        }

        query += ' ORDER BY RANDOM() LIMIT 1';

        db.get(query, params, (err, row) => {
            if (err) {
                return res.status(500).json({ error: err.message });
            }
            if (!row) {
                return res.status(404).json({ error: 'No unsolved problems found matching criteria' });
            }
            res.json(row);
        });
    },

    // Get problem by ID
    getProblemById: (req, res) => {
        const { id } = req.params;
        db.get('SELECT * FROM problems WHERE id = ?', [id], (err, row) => {
            if (err) {
                return res.status(500).json({ error: err.message });
            }
            if (!row) {
                return res.status(404).json({ error: 'Problem not found' });
            }
            res.json(row);
        });
    },

    // Create a new problem
    createProblem: (req, res) => {
        const { name, platform, url, difficulty, tags, status, language, date_solved, notes } = req.body;

        // Basic validation
        if (!name || !platform) {
            return res.status(400).json({ error: 'Name and platform are required' });
        }

        const query = `
            INSERT INTO problems (name, platform, url, difficulty, tags, status, language, date_solved, notes)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;
        const params = [name, platform, url, difficulty, tags, status || 'Unsolved', language, date_solved, notes];

        db.run(query, params, function(err) {
            if (err) {
                return res.status(500).json({ error: err.message });
            }
            res.status(201).json({
                id: this.lastID,
                message: 'Problem created successfully'
            });
        });
    },

    // Update an existing problem
    updateProblem: (req, res) => {
        const { id } = req.params;
        const updates = req.body;

        if (updates.name === '' || updates.platform === '') {
             return res.status(400).json({ error: 'Name and platform cannot be empty' });
        }

        let query = 'UPDATE problems SET updated_at = CURRENT_TIMESTAMP';
        const params = [];
        const allowedFields = ['name', 'platform', 'url', 'difficulty', 'tags', 'status', 'language', 'date_solved', 'notes'];

        for (const field of allowedFields) {
            if (updates[field] !== undefined) {
                query += `, ${field} = ?`;
                params.push(updates[field]);
            }
        }

        query += ' WHERE id = ?';
        params.push(id);

        db.run(query, params, function(err) {
            if (err) {
                return res.status(500).json({ error: err.message });
            }
            if (this.changes === 0) {
                return res.status(404).json({ error: 'Problem not found' });
            }
            res.json({ message: 'Problem updated successfully' });
        });
    },

    // Delete a problem
    deleteProblem: (req, res) => {
        const { id } = req.params;

        db.run('DELETE FROM problems WHERE id = ?', [id], function(err) {
            if (err) {
                return res.status(500).json({ error: err.message });
            }
            if (this.changes === 0) {
                return res.status(404).json({ error: 'Problem not found' });
            }
            res.json({ message: 'Problem deleted successfully' });
        });
    }
};

module.exports = problemController;
