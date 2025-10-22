// main.js - полная версия
console.log('🚀 main.js начал выполняться');

// Импортируем DragDropManager
import { DragDropManager } from './utils/drag-drop.js';

// Отправляем событие готовности
window.dispatchEvent(new CustomEvent('app:ready'));

class App {
    constructor() {
        this.dashboard = null;
        this.dragDropManager = null;
        this.isInitialized = false;
    }

    async init() {
        console.log('🔧 App.init() вызван');
        
        try {
            // Загружаем компоненты
            const { default: Dashboard } = await import('./components/Dashboard.js');
            const { default: ToDoWidget } = await import('./components/ToDoWidget.js');
            const { default: QuoteWidget } = await import('./components/QuoteWidget.js');
            
            console.log('✅ Все компоненты загружены');
            
            // Создаем dashboard
            this.dashboard = new Dashboard('🚀 Моя панель виджетов');
            this.dashboard.registerWidgetType('todo', ToDoWidget);
            this.dashboard.registerWidgetType('quote', QuoteWidget);
            
            // Рендерим
            const appContainer = document.getElementById('app');
            appContainer.appendChild(this.dashboard.render());
            
            // Инициализируем перетаскивание
            this.dragDropManager = new DragDropManager(this.dashboard);
            this.dragDropManager.init();
            
            // Добавляем панель управления
            this._createControlPanel();
            
            this.isInitialized = true;
            console.log('✅ Приложение полностью инициализировано');
            
        } catch (error) {
            console.error('❌ Ошибка инициализации:', error);
            this._showError('Не удалось загрузить приложение');
        }
    }

    _createControlPanel() {
        const controlPanel = document.createElement('div');
        controlPanel.className = 'control-panel';
        controlPanel.innerHTML = `
            <div class="control-panel-header">
                <h3>⚙️ Панель управления</h3>
                <div class="control-panel-actions">
                    <button class="control-btn toggle-dragdrop-btn">
                        <span class="btn-icon">↔️</span>
                        Перетаскивание: ВКЛ
                    </button>
                </div>
            </div>
            <div class="control-buttons">
                <button class="control-btn add-todo-widget-btn">
                    <span class="btn-icon">✅</span>
                    Список задач
                </button>
                <button class="control-btn add-quote-widget-btn">
                    <span class="btn-icon">💬</span>
                    Цитаты дня
                </button>
                <button class="control-btn add-sample-data-btn">
                    <span class="btn-icon">🎯</span>
                    Демо данные
                </button>
                <button class="control-btn clear-all-btn">
                    <span class="btn-icon">🗑️</span>
                    Очистить все
                </button>
            </div>
            <div class="control-info">
                <p>💡 Перетаскивайте виджеты для изменения порядка</p>
            </div>
        `;

        const appContainer = document.getElementById('app');
        appContainer.insertBefore(controlPanel, appContainer.firstChild);
        
        this._setupControlPanelListeners();
    }

    _setupControlPanelListeners() {
        // Добавление ToDo виджета
        document.querySelector('.add-todo-widget-btn').addEventListener('click', () => {
            const count = this.dashboard.getWidgetsByType('todo').length;
            const title = count === 0 ? '📝 Мои задачи' : `📝 Задачи ${count + 1}`;
            
            const widget = this.dashboard.addWidget('todo', title);
            if (widget) {
                this._showNotification(`Виджет "${title}" добавлен`, 'success');
                
                // Добавляем примеры задач в первый виджет
                if (count === 0) {
                    setTimeout(() => {
                        widget.addTask('Пример задачи 1');
                        widget.addTask('Пример задачи 2');
                    }, 100);
                }
            }
        });
        
        // Добавление Quote виджета
        document.querySelector('.add-quote-widget-btn').addEventListener('click', () => {
            const count = this.dashboard.getWidgetsByType('quote').length;
            const title = count === 0 ? '💬 Цитаты дня' : `💬 Цитаты ${count + 1}`;
            
            const widget = this.dashboard.addWidget('quote', title);
            if (widget) {
                this._showNotification(`Виджет "${title}" добавлен`, 'success');
            }
        });
        
        // Демо данные
        document.querySelector('.add-sample-data-btn').addEventListener('click', () => {
            this._addSampleData();
            this._showNotification('Демо данные добавлены 🎉', 'success');
        });
        
        // Очистка всех виджетов
        document.querySelector('.clear-all-btn').addEventListener('click', () => {
            if (this.dashboard.getWidgetsCount() === 0) {
                this._showNotification('Нет виджетов для очистки', 'info');
                return;
            }
            
            if (confirm('Вы уверены, что хотите удалить все виджеты?')) {
                const count = this.dashboard.clearAllWidgets();
                this._showNotification(`Удалено виджетов: ${count}`, 'success');
            }
        });
        
        // Переключение перетаскивания
        document.querySelector('.toggle-dragdrop-btn').addEventListener('click', (e) => {
            const isEnabled = this.dragDropManager.toggle();
            const button = e.target;
            
            if (isEnabled) {
                button.innerHTML = '<span class="btn-icon">↔️</span> Перетаскивание: ВКЛ';
                this._showNotification('Перетаскивание включено 🎯', 'success');
            } else {
                button.innerHTML = '<span class="btn-icon">🚫</span> Перетаскивание: ВЫКЛ';
                this._showNotification('Перетаскивание отключено', 'info');
            }
        });
    }

    _addSampleData() {
        // Очищаем существующие виджеты
        this.dashboard.clearAllWidgets();
        
        // ToDo виджет с задачами
        const todoWidget = this.dashboard.addWidget('todo', '🎯 Личные задачи');
        if (todoWidget) {
            setTimeout(() => {
                todoWidget.addTask('Записаться на прием к врачу');
                todoWidget.addTask('Оплатить коммунальные услуги');
                todoWidget.addTask('Купить продукты на неделю');
                todoWidget.addTask('Прочитать новую книгу');
            }, 100);
        }

        // Второй ToDo виджет
        const workWidget = this.dashboard.addWidget('todo', '💼 Рабочие задачи');
        if (workWidget) {
            setTimeout(() => {
                workWidget.addTask('Подготовить отчет за неделю');
                workWidget.addTask('Ответить на важные письма');
                workWidget.addTask('Подготовиться к собранию');
            }, 200);
        }

        // Quote виджет
        const quoteWidget = this.dashboard.addWidget('quote', '🌟 Мотивационные цитаты');
        if (quoteWidget) {
            setTimeout(() => {
                quoteWidget.addQuote({
                    text: "Лучший способ взяться за что-то — перестать говорить и начать делать.",
                    author: "Уолт Дисней",
                    category: "Действие"
                });
                quoteWidget.addQuote({
                    text: "Успех — это идти от неудачи к неудаче, не теряя энтузиазма.",
                    author: "Уинстон Черчилль", 
                    category: "Настойчивость"
                });
            }, 300);
        }
    }

    _showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 4000);
    }

    _showError(message) {
        const appContainer = document.getElementById('app');
        appContainer.innerHTML = `
            <div style="color: white; text-align: center; padding: 50px;">
                <h1>😕 Что-то пошло не так</h1>
                <p>${message}</p>
                <button onclick="location.reload()" style="
                    padding: 12px 24px;
                    background: white;
                    color: #3b82f6;
                    border: none;
                    border-radius: 8px;
                    cursor: pointer;
                    margin: 10px;
                    font-weight: 600;
                ">🔄 Перезагрузить страницу</button>
            </div>
        `;
    }
}

// Запускаем приложение
const app = new App();

// Даем время на загрузку DOM
setTimeout(() => {
    app.init();
}, 100);

// Делаем глобально доступным
window.app = app;

console.log('🏁 main.js завершен');