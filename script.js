// Task Manager Class
class TaskManager {
    constructor() {
        this.tasks = [];
        this.currentFilter = 'all';
        this.currentCategoryFilter = 'all';
        this.loadFromLocalStorage();
        this.init();
    }

    init() {
        this.cacheElements();
        this.attachEventListeners();
        this.render();
    }

    cacheElements() {
        this.taskInput = document.getElementById('taskInput');
        this.categorySelect = document.getElementById('categorySelect');
        this.prioritySelect = document.getElementById('prioritySelect');
        this.addBtn = document.getElementById('addBtn');
        this.taskList = document.getElementById('taskList');
        this.clearBtn = document.getElementById('clearBtn');
        this.filterBtns = document.querySelectorAll('.filter-btn');
        this.categoryBtns = document.querySelectorAll('.category-btn');
        this.totalTasksDisplay = document.getElementById('totalTasks');
        this.completedTasksDisplay = document.getElementById('completedTasks');
        this.pendingTasksDisplay = document.getElementById('pendingTasks');
    }

    attachEventListeners() {
        this.addBtn.addEventListener('click', () => this.addTask());
        this.taskInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addTask();
        });

        this.clearBtn.addEventListener('click', () => this.clearCompletedTasks());

        this.filterBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.filterBtns.forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                this.currentFilter = e.target.dataset.filter;
                this.render();
            });
        });

        this.categoryBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.categoryBtns.forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                this.currentCategoryFilter = e.target.dataset.category;
                this.render();
            });
        });
    }

    addTask() {
        const text = this.taskInput.value.trim();

        if (!text) {
            alert('Please enter a task!');
            return;
        }

        const task = {
            id: Date.now(),
            text: text,
            category: this.categorySelect.value,
            priority: this.prioritySelect.value,
            completed: false,
            createdAt: new Date().toISOString()
        };

        this.tasks.unshift(task);
        this.taskInput.value = '';
        this.prioritySelect.value = 'medium';
        this.saveToLocalStorage();
        this.render();
        this.taskInput.focus();
    }

    deleteTask(id) {
        this.tasks = this.tasks.filter(task => task.id !== id);
        this.saveToLocalStorage();
        this.render();
    }

    toggleTask(id) {
        const task = this.tasks.find(task => task.id === id);
        if (task) {
            task.completed = !task.completed;
            this.saveToLocalStorage();
            this.render();
        }
    }

    clearCompletedTasks() {
        const completedCount = this.tasks.filter(task => task.completed).length;

        if (completedCount === 0) {
            alert('No completed tasks to clear!');
            return;
        }

        if (confirm(`Clear ${completedCount} completed task(s)?`)) {
            this.tasks = this.tasks.filter(task => !task.completed);
            this.saveToLocalStorage();
            this.render();
        }
    }

    getFilteredTasks() {
        return this.tasks.filter(task => {
            // Filter by completion status
            if (this.currentFilter === 'active' && task.completed) return false;
            if (this.currentFilter === 'completed' && !task.completed) return false;

            // Filter by category
            if (this.currentCategoryFilter !== 'all' && task.category !== this.currentCategoryFilter) {
                return false;
            }

            return true;
        });
    }

    sortTasks(tasks) {
        const priorityOrder = { high: 1, medium: 2, low: 3 };

        return tasks.sort((a, b) => {
            // Sort by priority first
            if (a.priority !== b.priority) {
                return priorityOrder[a.priority] - priorityOrder[b.priority];
            }
            // Then by completion status (active tasks first)
            if (a.completed !== b.completed) {
                return a.completed ? 1 : -1;
            }
            // Then by creation date (newest first)
            return new Date(b.createdAt) - new Date(a.createdAt);
        });
    }

    render() {
        const filteredTasks = this.getFilteredTasks();
        const sortedTasks = this.sortTasks(filteredTasks);

        if (sortedTasks.length === 0) {
            this.taskList.innerHTML = '<p class="empty-message">No tasks to display. Add one or adjust your filters!</p>';
        } else {
            this.taskList.innerHTML = sortedTasks.map(task => this.createTaskHTML(task)).join('');
            this.attachTaskEventListeners();
        }

        this.updateStats();
    }

    createTaskHTML(task) {
        return `
            <div class="task-item ${task.category} ${task.completed ? 'completed' : ''}">
                <input 
                    type="checkbox" 
                    class="task-checkbox"
                    ${task.completed ? 'checked' : ''}
                    data-id="${task.id}"
                >
                <div class="task-content">
                    <div class="task-text">${this.escapeHtml(task.text)}</div>
                    <div class="task-meta">
                        <span class="task-badge category-badge">${this.capitalizeFirst(task.category)}</span>
                        <span class="task-badge priority-badge priority-${task.priority}">${this.capitalizeFirst(task.priority)} Priority</span>
                    </div>
                </div>
                <div class="task-actions">
                    <button class="delete-btn" data-id="${task.id}">Delete</button>
                </div>
            </div>
        `;
    }

    attachTaskEventListeners() {
        document.querySelectorAll('.task-checkbox').forEach(checkbox => {
            checkbox.addEventListener('change', (e) => {
                this.toggleTask(parseInt(e.target.dataset.id));
            });
        });

        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.deleteTask(parseInt(e.target.dataset.id));
            });
        });
    }

    updateStats() {
        const total = this.tasks.length;
        const completed = this.tasks.filter(task => task.completed).length;
        const pending = total - completed;

        this.totalTasksDisplay.textContent = total;
        this.completedTasksDisplay.textContent = completed;
        this.pendingTasksDisplay.textContent = pending;

        // Show/hide clear button
        this.clearBtn.style.display = completed > 0 ? 'block' : 'none';
    }

    saveToLocalStorage() {
        localStorage.setItem('tasks', JSON.stringify(this.tasks));
    }

    loadFromLocalStorage() {
        const saved = localStorage.getItem('tasks');
        this.tasks = saved ? JSON.parse(saved) : [];
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    capitalizeFirst(str) {
        return str.charAt(0).toUpperCase() + str.slice(1);
    }
}

// Initialize the app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new TaskManager();
});
