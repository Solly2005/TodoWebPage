// ===========================
//  Controller Class
// ===========================

class Controller {
    /**
     * Links the Model and View together, wiring up all event handlers.
     * @param {Model} model - The data/persistence layer.
     * @param {View}  view  - The DOM/rendering layer.
     */
    constructor(model, view) {
        this.model = model;
        this.view = view;

        // --- Subscribe to Model changes ---
        this.model.onTasksChanged = (tasks) => {
            this.view.renderTasks(this._sortTasks(tasks));
        };

        // --- Bind View events to Controller handlers ---
        this.view.bindAddTask(this.handleAddTask.bind(this));
        this.view.bindToggleTask(this.handleToggleTask.bind(this));
        this.view.bindDeleteTask(this.handleDeleteTask.bind(this));
        this.view.bindEditTask(this.handleEditTask.bind(this));
        this.view.bindFilterChanged(this.handleFilterChanged.bind(this));

        // --- Initial render ---
        this.view.renderTasks(this._sortTasks(this.model.getAll()));
    }

    // ===========================
    //  Sorting Logic
    // ===========================

    /**
     * Sorts tasks by priority (1 < 2 < 3), then alphabetically by text
     * for tasks sharing the same priority.
     * @param {Array} tasks - Array of Task objects.
     * @returns {Array} A new sorted array.
     */
    _sortTasks(tasks) {
        return [...tasks].sort((a, b) => {
            // Primary sort: priority ascending (1 = High first)
            if (a.priority !== b.priority) {
                return a.priority - b.priority;
            }
            // Secondary sort: alphabetical by description (case-insensitive)
            return a.text.localeCompare(b.text, undefined, { sensitivity: 'base' });
        });
    }

    // ===========================
    //  Event Handlers
    // ===========================

    /** Handles adding a new task from the input field. */
    handleAddTask(text, priority) {
        this.model.addTask(text, priority);
    }

    /** Handles toggling a task's completed status. */
    handleToggleTask(id) {
        this.model.toggleTask(id);
    }

    /** Handles deleting a task. */
    handleDeleteTask(id) {
        this.model.deleteTask(id);
    }

    /** Handles editing a task's description. */
    handleEditTask(id, newText) {
        this.model.editTask(id, newText);
    }

    /**
     * Handles filter button changes.
     * Re-renders the sorted task list with the current filter applied.
     */
    handleFilterChanged() {
        this.view.renderTasks(this._sortTasks(this.model.getAll()));
    }
}

// ===========================
//  Bootstrap the Application
// ===========================
const app = new Controller(new Model(), new View());
