const db = require('../db/database');

const statsController = {
    getDashboardStats: (req, res) => {
        const stats = {
            total: 0,
            solved: 0,
            attempted: 0,
            unsolved: 0,
            solvedThisWeek: 0,
            solvedThisMonth: 0,
            streak: 0,
            topTags: [],
            difficultyDistribution: []
        };

        const queries = [
            // Basic counts
            new Promise((resolve, reject) => {
                db.get(`
                    SELECT
                        COUNT(*) as total,
                        SUM(CASE WHEN status = 'Solved' THEN 1 ELSE 0 END) as solved,
                        SUM(CASE WHEN status = 'Attempted' THEN 1 ELSE 0 END) as attempted,
                        SUM(CASE WHEN status = 'Unsolved' THEN 1 ELSE 0 END) as unsolved
                    FROM problems
                `, (err, row) => {
                    if (err) reject(err);
                    else {
                        stats.total = row.total || 0;
                        stats.solved = row.solved || 0;
                        stats.attempted = row.attempted || 0;
                        stats.unsolved = row.unsolved || 0;
                        resolve();
                    }
                });
            }),
            // Solved this week and month
            new Promise((resolve, reject) => {
                db.get(`
                    SELECT
                        SUM(CASE WHEN date_solved >= date('now', '-7 days') THEN 1 ELSE 0 END) as thisWeek,
                        SUM(CASE WHEN date_solved >= date('now', 'start of month') THEN 1 ELSE 0 END) as thisMonth
                    FROM problems
                    WHERE status = 'Solved' AND date_solved IS NOT NULL
                `, (err, row) => {
                    if (err) reject(err);
                    else {
                        stats.solvedThisWeek = row.thisWeek || 0;
                        stats.solvedThisMonth = row.thisMonth || 0;
                        resolve();
                    }
                });
            }),
            // Top tags (simplified: retrieves all tags and processes in JS as SQLite lacks robust string splitting)
            new Promise((resolve, reject) => {
                db.all(`SELECT tags FROM problems WHERE tags IS NOT NULL AND tags != ''`, (err, rows) => {
                    if (err) reject(err);
                    else {
                        const tagCounts = {};
                        rows.forEach(row => {
                            const tags = row.tags.split(',').map(t => t.trim()).filter(t => t);
                            tags.forEach(tag => {
                                tagCounts[tag] = (tagCounts[tag] || 0) + 1;
                            });
                        });
                        stats.topTags = Object.entries(tagCounts)
                            .sort((a, b) => b[1] - a[1])
                            .slice(0, 5)
                            .map(([name, count]) => ({ name, count }));
                        resolve();
                    }
                });
            }),
            // Difficulty Distribution (for solved problems)
            new Promise((resolve, reject) => {
                db.all(`
                    SELECT difficulty, COUNT(*) as count
                    FROM problems
                    WHERE status = 'Solved' AND difficulty IS NOT NULL AND difficulty != ''
                    GROUP BY difficulty
                `, (err, rows) => {
                    if (err) reject(err);
                    else {
                        stats.difficultyDistribution = rows;
                        resolve();
                    }
                });
            }),
            // Current streak (consecutive days solved backwards from today)
            new Promise((resolve, reject) => {
                db.all(`
                    SELECT DISTINCT date(date_solved) as solve_date
                    FROM problems
                    WHERE status = 'Solved' AND date_solved IS NOT NULL
                    ORDER BY solve_date DESC
                `, (err, rows) => {
                    if (err) reject(err);
                    else {
                        let streak = 0;
                        let currentDate = new Date();
                        // Reset time part for accurate date comparison
                        currentDate.setHours(0,0,0,0);

                        for (let i = 0; i < rows.length; i++) {
                            const solveDate = new Date(rows[i].solve_date);
                            // Adjust for local timezone to UTC matching if needed, but keeping it simple:
                            // if solveDate is exactly currentDate or currentDate - 1 day, it counts
                            const diffDays = Math.floor((currentDate - solveDate) / (1000 * 60 * 60 * 24));

                            if (diffDays === 0 || diffDays === 1) {
                                streak++;
                                // update current date to check against the previous day next iteration
                                currentDate = solveDate;
                            } else if (diffDays > 1) {
                                break;
                            }
                        }
                        stats.streak = streak;
                        resolve();
                    }
                });
            })
        ];

        Promise.all(queries)
            .then(() => res.json(stats))
            .catch(err => res.status(500).json({ error: err.message }));
    },

    getChartStats: (req, res) => {
        const chartData = {
            byDifficulty: [],
            overTime: [],
            byPlatform: [],
            commonTags: []
        };

        const queries = [
            // Problems solved by difficulty
            new Promise((resolve, reject) => {
                db.all(`
                    SELECT difficulty as label, COUNT(*) as value
                    FROM problems
                    WHERE status = 'Solved' AND difficulty IS NOT NULL AND difficulty != ''
                    GROUP BY difficulty
                `, (err, rows) => {
                    if (err) reject(err);
                    else {
                        chartData.byDifficulty = rows;
                        resolve();
                    }
                });
            }),
            // Problems solved over time (last 6 months, grouping by month)
            new Promise((resolve, reject) => {
                db.all(`
                    SELECT strftime('%Y-%m', date_solved) as month, COUNT(*) as value
                    FROM problems
                    WHERE status = 'Solved' AND date_solved IS NOT NULL
                    GROUP BY month
                    ORDER BY month ASC
                    LIMIT 6
                `, (err, rows) => {
                    if (err) reject(err);
                    else {
                        chartData.overTime = rows.map(r => ({ label: r.month, value: r.value }));
                        resolve();
                    }
                });
            }),
            // Problems solved by platform
            new Promise((resolve, reject) => {
                db.all(`
                    SELECT platform as label, COUNT(*) as value
                    FROM problems
                    WHERE status = 'Solved'
                    GROUP BY platform
                `, (err, rows) => {
                    if (err) reject(err);
                    else {
                        chartData.byPlatform = rows;
                        resolve();
                    }
                });
            }),
            // Most common tags (all statuses or just solved, let's do all for general tagging)
            new Promise((resolve, reject) => {
                db.all(`SELECT tags FROM problems WHERE tags IS NOT NULL AND tags != ''`, (err, rows) => {
                    if (err) reject(err);
                    else {
                        const tagCounts = {};
                        rows.forEach(row => {
                            const tags = row.tags.split(',').map(t => t.trim()).filter(t => t);
                            tags.forEach(tag => {
                                tagCounts[tag] = (tagCounts[tag] || 0) + 1;
                            });
                        });
                        chartData.commonTags = Object.entries(tagCounts)
                            .sort((a, b) => b[1] - a[1])
                            .slice(0, 10) // Top 10 tags for chart
                            .map(([label, value]) => ({ label, value }));
                        resolve();
                    }
                });
            })
        ];

        Promise.all(queries)
            .then(() => res.json(chartData))
            .catch(err => res.status(500).json({ error: err.message }));
    }
};

module.exports = statsController;
