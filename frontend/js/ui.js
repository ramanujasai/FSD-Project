const ui = {
    charts: {},

    // Navigation
    switchView(viewId) {
        document.querySelectorAll('.view-section').forEach(el => el.classList.remove('active'));
        document.getElementById(`view-${viewId}`).classList.add('active');

        document.querySelectorAll('.nav-links li').forEach(el => el.classList.remove('active'));
        document.querySelector(`.nav-links li[data-view="${viewId}"]`).classList.add('active');

        const titles = {
            'dashboard': 'Dashboard',
            'problems': 'Problem List',
            'statistics': 'Statistics'
        };
        document.getElementById('page-title').textContent = titles[viewId];
    },

    // Dashboard Updates
    updateDashboardStats(stats) {
        document.getElementById('stat-total').textContent = stats.total;
        document.getElementById('stat-solved').textContent = stats.solved;
        document.getElementById('stat-attempted').textContent = stats.attempted;
        document.getElementById('stat-unsolved').textContent = stats.unsolved;
        document.getElementById('stat-week').textContent = stats.solvedThisWeek;
        document.getElementById('stat-month').textContent = stats.solvedThisMonth;
        document.getElementById('stat-streak').textContent = stats.streak;

        const tagsList = document.getElementById('top-tags-list');
        tagsList.innerHTML = '';
        if (stats.topTags && stats.topTags.length > 0) {
            stats.topTags.forEach(tag => {
                const li = document.createElement('li');
                li.innerHTML = `<span class="tag-badge">${tag.name} (${tag.count})</span>`;
                tagsList.appendChild(li);
            });
        } else {
            tagsList.innerHTML = '<li><span class="text-secondary">No tags yet</span></li>';
        }
    },

    // Problems Table
    renderProblemsList(problems) {
        const tbody = document.getElementById('problems-tbody');
        tbody.innerHTML = '';

        if (problems.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; color: var(--text-secondary);">No problems found.</td></tr>';
            return;
        }

        problems.forEach(p => {
            const tr = document.createElement('tr');

            const nameHtml = p.url
                ? `<a href="${p.url}" target="_blank" style="color: var(--accent-primary); text-decoration: none;">${p.name} <i class="fas fa-external-link-alt" style="font-size: 0.8rem;"></i></a>`
                : p.name;

            const diffClass = `diff-${(p.difficulty || 'easy').toLowerCase()}`;
            const statusClass = `status-${(p.status || 'unsolved').toLowerCase()}`;

            const tagsHtml = p.tags ? p.tags.split(',').slice(0,3).map(t => `<span class="tag-badge" style="font-size: 0.7rem;">${t.trim()}</span>`).join(' ') : '-';

            tr.innerHTML = `
                <td>${nameHtml}</td>
                <td>${p.platform}</td>
                <td class="${diffClass} font-weight-bold">${p.difficulty || '-'}</td>
                <td><span class="status-badge ${statusClass}">${p.status}</span></td>
                <td>${tagsHtml}</td>
                <td>
                    <div class="action-icons">
                        <i class="fas fa-edit btn-edit" data-id="${p.id}" title="Edit"></i>
                        <i class="fas fa-trash btn-delete" data-id="${p.id}" title="Delete"></i>
                    </div>
                </td>
            `;
            tbody.appendChild(tr);
        });
    },

    // Forms and Modals
    openModal(modalId) {
        document.getElementById(modalId).classList.add('show');
    },

    closeModal(modalId) {
        document.getElementById(modalId).classList.remove('show');
    },

    resetProblemForm() {
        const form = document.getElementById('problem-form');
        form.reset();
        document.getElementById('form-id').value = '';
        document.getElementById('modal-title').textContent = 'Add Problem';
    },

    populateProblemForm(problem) {
        document.getElementById('form-id').value = problem.id;
        document.getElementById('form-name').value = problem.name;
        document.getElementById('form-platform').value = problem.platform;
        document.getElementById('form-url').value = problem.url || '';
        document.getElementById('form-difficulty').value = problem.difficulty || 'Easy';
        document.getElementById('form-status').value = problem.status || 'Unsolved';
        document.getElementById('form-tags').value = problem.tags || '';
        document.getElementById('form-language').value = problem.language || '';
        document.getElementById('form-date-solved').value = problem.date_solved || '';
        document.getElementById('form-notes').value = problem.notes || '';
        document.getElementById('modal-title').textContent = 'Edit Problem';
    },

    getProblemFormData() {
        return {
            name: document.getElementById('form-name').value.trim(),
            platform: document.getElementById('form-platform').value.trim(),
            url: document.getElementById('form-url').value.trim(),
            difficulty: document.getElementById('form-difficulty').value,
            status: document.getElementById('form-status').value,
            tags: document.getElementById('form-tags').value.trim(),
            language: document.getElementById('form-language').value.trim(),
            date_solved: document.getElementById('form-date-solved').value || null,
            notes: document.getElementById('form-notes').value.trim()
        };
    },

    // Random Problem UI
    renderRandomProblem(problem) {
        const content = document.getElementById('random-problem-content');
        if (!problem) {
            content.innerHTML = '<p style="text-align: center; color: var(--warning); padding: 20px;">No unsolved problems found! Time to add some new challenges.</p>';
            return;
        }

        content.innerHTML = `
            <div style="text-align: center; padding: 20px;">
                <h3 style="color: var(--accent-primary); font-size: 1.5rem; margin-bottom: 10px;">${problem.name}</h3>
                <p style="margin-bottom: 15px;">Platform: <strong>${problem.platform}</strong> | Difficulty: <strong class="diff-${(problem.difficulty || 'easy').toLowerCase()}">${problem.difficulty || '-'}</strong></p>
                ${problem.url ? `<a href="${problem.url}" target="_blank" class="btn btn-secondary">Solve Now <i class="fas fa-external-link-alt"></i></a>` : ''}
            </div>
        `;
    },

    // Charts
    initCharts() {
        Chart.defaults.color = '#b3b3b3';
        Chart.defaults.borderColor = '#333333';
    },

    renderCharts(chartData) {
        if (!window.Chart) return;

        // Difficulty Chart (Pie)
        const diffCtx = document.getElementById('chart-difficulty');
        if (this.charts.diff) this.charts.diff.destroy();
        this.charts.diff = new Chart(diffCtx, {
            type: 'doughnut',
            data: {
                labels: chartData.byDifficulty.map(d => d.label),
                datasets: [{
                    data: chartData.byDifficulty.map(d => d.value),
                    backgroundColor: ['#4caf50', '#ffb300', '#cf6679', '#bb86fc'],
                    borderWidth: 0
                }]
            },
            options: { responsive: true, maintainAspectRatio: false }
        });

        // Platform Chart (Bar)
        const platCtx = document.getElementById('chart-platform');
        if (this.charts.plat) this.charts.plat.destroy();
        this.charts.plat = new Chart(platCtx, {
            type: 'bar',
            data: {
                labels: chartData.byPlatform.map(d => d.label),
                datasets: [{
                    label: 'Solved',
                    data: chartData.byPlatform.map(d => d.value),
                    backgroundColor: '#bb86fc',
                    borderRadius: 4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } }
            }
        });

        // Tags Chart (Bar)
        const tagsCtx = document.getElementById('chart-tags');
        if (this.charts.tags) this.charts.tags.destroy();
        this.charts.tags = new Chart(tagsCtx, {
            type: 'bar',
            data: {
                labels: chartData.commonTags.map(d => d.label),
                datasets: [{
                    label: 'Count',
                    data: chartData.commonTags.map(d => d.value),
                    backgroundColor: '#03dac6',
                    borderRadius: 4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } }
            }
        });

        // Timeline Chart (Line)
        const timeCtx = document.getElementById('chart-timeline');
        if (this.charts.time) this.charts.time.destroy();
        this.charts.time = new Chart(timeCtx, {
            type: 'line',
            data: {
                labels: chartData.overTime.map(d => d.label),
                datasets: [{
                    label: 'Problems Solved',
                    data: chartData.overTime.map(d => d.value),
                    borderColor: '#ffb300',
                    backgroundColor: 'rgba(255, 179, 0, 0.1)',
                    tension: 0.4,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } }
            }
        });
    }
};

window.ui = ui;
