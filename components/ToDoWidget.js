// components/ToDoWidget.js
console.log('📦 ToDoWidget.js загружен');

import UIComponent from './UIComponent.js';

export default class ToDoWidget extends UIComponent {
    constructor(title = 'Список задач', id = '') {
        super(title, id);
        this._tasks = [];
    }

    render() {
        super.render();
        this.element.classList.add('todo-widget');
        
        this.element.innerHTML = `
            <div class="todo-header">
                <h2 class="component-title">${this.title}</h2>
            </div>
            <div class="todo-input-container">
                <input type="text" class="todo-input" placeholder="Введите новую задачу...">
                <button class="todo-add-btn">Добавить</button>
            </div>
            <ul class="todo-list"></ul>
        `;

        this._setupEventListeners();
        return this.element;
    }

    _setupEventListeners() {
        const input = this.element.querySelector('.todo-input');
        const button = this.element.querySelector('.todo-add-btn');
        const list = this.element.querySelector('.todo-list');

        const addTask = () => {
            const taskText = input.value.trim();
            if (taskText) {
                this.addTask(taskText);
                input.value = '';
                input.focus();
            }
        };

        button.addEventListener('click', addTask);
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') addTask();
        });

        list.addEventListener('click', (e) => {
            if (e.target.classList.contains('delete-btn')) {
                const taskId = e.target.closest('.todo-item').dataset.id;
                this.removeTask(taskId);
            } else if (e.target.classList.contains('complete-checkbox')) {
                const taskId = e.target.closest('.todo-item').dataset.id;
                this._toggleTaskCompletion(taskId);
            }
        });
    }

    addTask(text) {
        const task = {
            id: 'task-' + Date.now(),
            text: text.trim(),
            completed: false
        };

        this._tasks.push(task);
        this._renderTasks();
        return true;
    }

    removeTask(taskId) {
        this._tasks = this._tasks.filter(task => task.id !== taskId);
        this._renderTasks();
        return true;
    }

    _toggleTaskCompletion(taskId) {
        const task = this._tasks.find(t => t.id === taskId);
        if (task) {
            task.completed = !task.completed;
            this._renderTasks();
        }
    }

    _renderTasks() {
        const list = this.element.querySelector('.todo-list');
        list.innerHTML = '';

        if (this._tasks.length === 0) {
            list.innerHTML = '<li class="todo-empty">Список задач пуст</li>';
            return;
        }

        this._tasks.forEach(task => {
            const li = document.createElement('li');
            li.className = `todo-item ${task.completed ? 'todo-item--completed' : ''}`;
            li.dataset.id = task.id;

            li.innerHTML = `
                <label class="todo-task-content">
                    <input type="checkbox" class="complete-checkbox" ${task.completed ? 'checked' : ''}>
                    <span class="task-text">${this._escapeHtml(task.text)}</span>
                </label>
                <button class="delete-btn">×</button>
            `;

            list.appendChild(li);
        });
    }

    _escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}