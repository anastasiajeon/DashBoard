// components/UIComponent.js
console.log('📦 UIComponent.js загружен');

export default class UIComponent {
    constructor(title = '', id = '') {
        this.title = title;
        this.id = id || this._generateId();
        this.element = null;
    }

    _generateId() {
        return `component-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    }

    render() {
        this.element = document.createElement('div');
        this.element.className = 'ui-component';
        this.element.id = this.id;
        
        if (this.title) {
            const titleElement = document.createElement('h2');
            titleElement.textContent = this.title;
            titleElement.className = 'component-title';
            this.element.appendChild(titleElement);
        }
        
        return this.element;
    }

    destroy() {
        if (this.element && this.element.parentNode) {
            this.element.parentNode.removeChild(this.element);
        }
        this.element = null;
    }
}