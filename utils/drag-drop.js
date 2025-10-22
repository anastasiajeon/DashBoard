// utils/drag-drop.js
console.log('📦 drag-drop.js загружен');

export class DragDropManager {
    constructor(dashboard) {
        this.dashboard = dashboard;
        this.isEnabled = true;
        this.draggedWidget = null;
        this.placeholder = null;
        this.isDragging = false;
    }

    init() {
        if (!this.isEnabled) return;
        
        const container = this.dashboard._widgetsContainer;
        if (!container) return;

        console.log('🔄 Инициализация перетаскивания');
        
        this.container = container;
        this.container.classList.add('drag-drop-enabled');
        
        this._setupEventListeners();
    }

    _setupEventListeners() {
        this.container.addEventListener('mousedown', this._handleMouseDown.bind(this));
        document.addEventListener('mousemove', this._handleMouseMove.bind(this));
        document.addEventListener('mouseup', this._handleMouseUp.bind(this));
        
        // Touch события для мобильных устройств
        this.container.addEventListener('touchstart', this._handleTouchStart.bind(this), { passive: false });
        document.addEventListener('touchmove', this._handleTouchMove.bind(this), { passive: false });
        document.addEventListener('touchend', this._handleTouchEnd.bind(this));
    }

    _handleMouseDown(e) {
        if (e.button !== 0) return; // Только левая кнопка мыши
        this._startDrag(e.target, e.clientX, e.clientY);
    }

    _handleTouchStart(e) {
        const touch = e.touches[0];
        this._startDrag(e.target, touch.clientX, touch.clientY);
        e.preventDefault();
    }

    _startDrag(target, clientX, clientY) {
        const widgetElement = target.closest('.dashboard-widget');
        if (!widgetElement || target.closest('.remove-widget-btn')) return;

        this.draggedWidget = widgetElement;
        this.isDragging = true;
        
        // Создаем placeholder
        this.placeholder = document.createElement('div');
        this.placeholder.className = 'dashboard-widget placeholder';
        this.placeholder.style.width = `${widgetElement.offsetWidth}px`;
        this.placeholder.style.height = `${widgetElement.offsetHeight}px`;
        
        // Запоминаем начальную позицию
        this.startX = clientX;
        this.startY = clientY;
        
        // Добавляем стили для перетаскивания
        this.draggedWidget.classList.add('dragging');
        this.draggedWidget.style.zIndex = '1000';
        this.draggedWidget.style.cursor = 'grabbing';
        
        // Вставляем placeholder
        this.draggedWidget.parentNode.insertBefore(this.placeholder, this.draggedWidget);
        
        // Предотвращаем выделение текста
        document.body.style.userSelect = 'none';
        
        console.log('🎯 Начато перетаскивание виджета');
    }

    _handleMouseMove(e) {
        if (!this.isDragging) return;
        this._updateDrag(e.clientX, e.clientY);
    }

    _handleTouchMove(e) {
        if (!this.isDragging) return;
        const touch = e.touches[0];
        this._updateDrag(touch.clientX, touch.clientY);
        e.preventDefault();
    }

    _updateDrag(clientX, clientY) {
        const deltaX = clientX - this.startX;
        const deltaY = clientY - this.startY;
        
        // Обновляем позицию перетаскиваемого элемента
        this.draggedWidget.style.transform = `translate(${deltaX}px, ${deltaY}px)`;
        
        // Обновляем позицию placeholder
        this._updatePlaceholderPosition(clientX, clientY);
    }

    _updatePlaceholderPosition(clientX, clientY) {
        const widgets = Array.from(this.container.children)
            .filter(child => child !== this.placeholder && child !== this.draggedWidget);
        
        const draggedRect = this.draggedWidget.getBoundingClientRect();
        const draggedCenterY = draggedRect.top + draggedRect.height / 2;
        
        let insertIndex = 0;
        
        for (let i = 0; i < widgets.length; i++) {
            const widget = widgets[i];
            const rect = widget.getBoundingClientRect();
            const centerY = rect.top + rect.height / 2;
            
            if (draggedCenterY > centerY) {
                insertIndex = i + 1;
            }
        }
        
        // Вставляем placeholder в правильную позицию
        if (insertIndex < widgets.length) {
            this.container.insertBefore(this.placeholder, widgets[insertIndex]);
        } else {
            this.container.appendChild(this.placeholder);
        }
    }

    _handleMouseUp() {
        this._endDrag();
    }

    _handleTouchEnd() {
        this._endDrag();
    }

    _endDrag() {
        if (!this.isDragging) return;
        
        // Восстанавливаем нормальное состояние
        this.draggedWidget.classList.remove('dragging');
        this.draggedWidget.style.transform = '';
        this.draggedWidget.style.zIndex = '';
        this.draggedWidget.style.cursor = '';
        
        // Заменяем placeholder на перетаскиваемый элемент
        if (this.placeholder && this.placeholder.parentNode) {
            this.placeholder.parentNode.replaceChild(this.draggedWidget, this.placeholder);
        }
        
        // Обновляем порядок виджетов в dashboard
        this._updateWidgetsOrder();
        
        // Восстанавливаем выделение текста
        document.body.style.userSelect = '';
        
        this.isDragging = false;
        this.draggedWidget = null;
        this.placeholder = null;
        
        console.log('✅ Перетаскивание завершено');
    }

    _updateWidgetsOrder() {
        const widgetElements = Array.from(this.container.querySelectorAll('.dashboard-widget:not(.placeholder)'));
        const newWidgetsOrder = widgetElements.map(element => {
            return this.dashboard._widgets.find(widget => widget.element === element);
        }).filter(Boolean);
        
        // Обновляем порядок в dashboard
        if (newWidgetsOrder.length === this.dashboard._widgets.length) {
            this.dashboard._widgets = newWidgetsOrder;
        }
    }

    toggle() {
        this.isEnabled = !this.isEnabled;
        
        if (this.isEnabled) {
            this.init();
        } else {
            this.destroy();
        }
        
        return this.isEnabled;
    }

    destroy() {
        if (this.isDragging) {
            this._endDrag();
        }
        
        // Очистка обработчиков событий
        if (this.container) {
            this.container.removeEventListener('mousedown', this._handleMouseDown);
            this.container.removeEventListener('touchstart', this._handleTouchStart);
            this.container.classList.remove('drag-drop-enabled');
        }
        
        document.removeEventListener('mousemove', this._handleMouseMove);
        document.removeEventListener('mouseup', this._handleMouseUp);
        document.removeEventListener('touchmove', this._handleTouchMove);
        document.removeEventListener('touchend', this._handleTouchEnd);
        
        // Восстанавливаем выделение текста
        document.body.style.userSelect = '';
        
        console.log('🗑️ DragDropManager уничтожен');
    }
}