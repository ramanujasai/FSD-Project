document.addEventListener('DOMContentLoaded', () => {
    // Initialization
    ui.initCharts();
    loadDashboard();

    // Event Listeners: Navigation
    document.querySelectorAll('.nav-links li').forEach(li => {
        li.addEventListener('click', (e) => {
            const viewId = e.currentTarget.dataset.view;
            ui.switchView(viewId);

            // Load data based on view
            if (viewId === 'dashboard') loadDashboard();
            if (viewId === 'problems') loadProblems();
            if (viewId === 'statistics') loadStatistics();
        });
    });

    // Event Listeners: Modals
    document.getElementById('btn-add-problem').addEventListener('click', () => {
        ui.resetProblemForm();
        ui.openModal('problem-modal');
    });

    document.getElementById('btn-cancel-modal').addEventListener('click', () => {
        ui.closeModal('problem-modal');
    });

    document.querySelectorAll('.close-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            ui.closeModal(e.target.closest('.modal').id);
        });
    });

    window.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal')) {
            ui.closeModal(e.target.id);
        }
    });

    // Event Listeners: Form Submission
    document.getElementById('problem-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const id = document.getElementById('form-id').value;
        const data = ui.getProblemFormData();

        try {
            if (id) {
                await api.updateProblem(id, data);
            } else {
                await api.createProblem(data);
            }
            ui.closeModal('problem-modal');

            // Reload current view
            const activeView = document.querySelector('.view-section.active').id;
            if (activeView === 'view-problems') loadProblems();
            else if (activeView === 'view-dashboard') loadDashboard();
            else if (activeView === 'view-statistics') loadStatistics();
        } catch (error) {
            alert(error.message);
        }
    });

    // Event Listeners: Filtering & Searching
    document.getElementById('btn-apply-filters').addEventListener('click', loadProblems);
    document.getElementById('search-input').addEventListener('keyup', (e) => {
        if (e.key === 'Enter') loadProblems();
    });

    document.getElementById('btn-reset-filters').addEventListener('click', () => {
        document.getElementById('search-input').value = '';
        document.getElementById('filter-platform').value = '';
        document.getElementById('filter-difficulty').value = '';
        document.getElementById('filter-status').value = '';
        document.getElementById('filter-tags').value = '';
        document.getElementById('sort-by').value = 'created_at';
        loadProblems();
    });

    // Event Listeners: Dynamic Table Actions (Edit/Delete)
    document.getElementById('problems-tbody').addEventListener('click', async (e) => {
        const target = e.target;
        if (target.classList.contains('btn-edit')) {
            const id = target.dataset.id;
            try {
                const problem = await api.getProblem(id);
                ui.populateProblemForm(problem);
                ui.openModal('problem-modal');
            } catch (error) {
                alert('Error loading problem details');
            }
        }

        if (target.classList.contains('btn-delete')) {
            const id = target.dataset.id;
            if (confirm('Are you sure you want to delete this problem?')) {
                try {
                    await api.deleteProblem(id);
                    loadProblems();
                    // if they are on dashboard or stats, data is outdated, but they are on problems view to click this
                } catch (error) {
                    alert('Error deleting problem');
                }
            }
        }
    });

    // Event Listeners: Random Problem
    document.getElementById('btn-random-problem').addEventListener('click', handleRandomProblem);
    document.getElementById('btn-roll-again').addEventListener('click', handleRandomProblem);

    // Data Loaders
    async function loadDashboard() {
        try {
            const stats = await api.getDashboardStats();
            ui.updateDashboardStats(stats);
        } catch (error) {
            console.error('Failed to load dashboard stats', error);
        }
    }

    async function loadProblems() {
        const filters = {
            search: document.getElementById('search-input').value,
            platform: document.getElementById('filter-platform').value,
            difficulty: document.getElementById('filter-difficulty').value,
            status: document.getElementById('filter-status').value,
            tags: document.getElementById('filter-tags').value,
            sortBy: document.getElementById('sort-by').value
        };

        try {
            const problems = await api.getProblems(filters);
            ui.renderProblemsList(problems);
        } catch (error) {
            console.error('Failed to load problems', error);
            document.getElementById('problems-tbody').innerHTML = '<tr><td colspan="6" style="color:var(--danger);text-align:center;">Error loading data.</td></tr>';
        }
    }

    async function loadStatistics() {
        try {
            const chartData = await api.getChartStats();
            ui.renderCharts(chartData);
        } catch (error) {
            console.error('Failed to load chart stats', error);
        }
    }

    async function handleRandomProblem() {
        const filters = {
            difficulty: document.getElementById('random-filter-difficulty')?.value || '',
            tags: document.getElementById('random-filter-tags')?.value || ''
        };
        try {
            const problem = await api.getRandomProblem(filters);
            ui.renderRandomProblem(problem);
            ui.openModal('random-modal');
        } catch (error) {
            console.error('Error fetching random problem', error);
            alert('Failed to fetch random problem');
        }
    }
});
