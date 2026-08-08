const API_BASE_URL = '/api';

const api = {
    // Problem API calls
    async getProblems(filters = {}) {
        const queryParams = new URLSearchParams();
        for (const [key, value] of Object.entries(filters)) {
            if (value) queryParams.append(key, value);
        }

        try {
            const res = await fetch(`${API_BASE_URL}/problems?${queryParams.toString()}`);
            if (!res.ok) throw new Error('Failed to fetch problems');
            return await res.json();
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    },

    async getProblem(id) {
        try {
            const res = await fetch(`${API_BASE_URL}/problems/${id}`);
            if (!res.ok) throw new Error('Failed to fetch problem');
            return await res.json();
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    },

    async createProblem(data) {
        try {
            const res = await fetch(`${API_BASE_URL}/problems`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            if (!res.ok) {
                const errData = await res.json();
                throw new Error(errData.error || 'Failed to create problem');
            }
            return await res.json();
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    },

    async updateProblem(id, data) {
        try {
            const res = await fetch(`${API_BASE_URL}/problems/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            if (!res.ok) {
                const errData = await res.json();
                throw new Error(errData.error || 'Failed to update problem');
            }
            return await res.json();
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    },

    async deleteProblem(id) {
        try {
            const res = await fetch(`${API_BASE_URL}/problems/${id}`, {
                method: 'DELETE'
            });
            if (!res.ok) throw new Error('Failed to delete problem');
            return await res.json();
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    },

    async getRandomProblem(filters = {}) {
        const queryParams = new URLSearchParams();
        for (const [key, value] of Object.entries(filters)) {
            if (value) queryParams.append(key, value);
        }
        try {
            const res = await fetch(`${API_BASE_URL}/problems/random?${queryParams.toString()}`);
            if (res.status === 404) return null; // No unsolved found
            if (!res.ok) throw new Error('Failed to fetch random problem');
            return await res.json();
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    },

    // Statistics API calls
    async getDashboardStats() {
        try {
            const res = await fetch(`${API_BASE_URL}/stats/dashboard`);
            if (!res.ok) throw new Error('Failed to fetch dashboard stats');
            return await res.json();
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    },

    async getChartStats() {
        try {
            const res = await fetch(`${API_BASE_URL}/stats/charts`);
            if (!res.ok) throw new Error('Failed to fetch chart stats');
            return await res.json();
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    }
};

// Make it available globally
window.api = api;
