// components/Dashboard.js
console.log('📦 Dashboard.js загружен');

import UIComponent from './UIComponent.js';

export default class Dashboard extends UIComponent {
    constructor(title = 'Панель виджетов', id = '') {
        super(title, id);
        this._widgets = [];
        this._widgetTypes = {};
    }

    render() {
        super.render();
        this.element.classList.add('dashboard');
        
        this.element.innerHTML = `
            <div class="dashboard-header">
                <h2 class="component-title">${this.title}</h2>
            </div>
            <div class="widgets-container"></div>
        `;

        this._widgetsContainer = this.element.querySelector('.widgets-container');
        return this.element;
    }

    addWidget(widgetType, title = '') {
        if (!this._widgetTypes[widgetType]) {
            console.error(`Тип виджета '${widgetType}' не зарегистрирован`);
            return null;
        }

        try {
            const WidgetClass = this._widgetTypes[widgetType];
            const widget = new WidgetClass(title);
            this._widgets.push(widget);
            
            const widgetElement = widget.render();
            widgetElement.classList.add('dashboard-widget');
            
            // Добавляем кнопку удаления
            const removeButton = document.createElement('button');
            removeButton.className = 'remove-widget-btn';
            removeButton.innerHTML = '×';
            removeButton.title = 'Удалить виджет';
            removeButton.addEventListener('click', () => {
                this.removeWidget(widget.id);
            });
            
            widgetElement.appendChild(removeButton);
            this._widgetsContainer.appendChild(widgetElement);
            
            return widget;
            
        } catch (error) {
            console.error('Ошибка при создании виджета:', error);
            return null;
        }
    }

    removeWidget(widgetId) {
        const widgetIndex = this._widgets.findIndex(widget => widget.id === widgetId);
        if (widgetIndex === -1) return false;

        const widget = this._widgets[widgetIndex];
        widget.destroy();
        this._widgets.splice(widgetIndex, 1);
        return true;
    }

    registerWidgetType(typeName, widgetClass) {
        this._widgetTypes[typeName] = widgetClass;
        return true;
    }

    clearAllWidgets() {
        for (let i = this._widgets.length - 1; i >= 0; i--) {
            this.removeWidget(this._widgets[i].id);
        }
    }

    destroy() {
        this.clearAllWidgets();
        super.destroy();
    }

    getWidgetsByType(widgetType) {
        return this._widgets.filter(widget => {
            return widget.constructor === this._widgetTypes[widgetType];
        });
    }

    getWidgetsCount() {
        return this._widgets.length;
    }

    getAllWidgets() {
        return [...this._widgets];
    }
}