// components/QuoteWidget.js
console.log('📦 QuoteWidget.js загружен');

import UIComponent from './UIComponent.js';

export default class QuoteWidget extends UIComponent {
    constructor(title = 'Цитаты дня', id = '') {
        super(title, id);
        this._quotes = this._getDefaultQuotes();
        this._currentQuoteIndex = 0;
    }

    _getDefaultQuotes() {
        return [
            {
                text: "Единственный способ делать великие дела — любить то, что вы делаете.",
                author: "Стив Джобс",
                category: "Мотивация"
            },
            {
                text: "Не ошибается тот, кто ничего не делает.",
                author: "Теодор Рузвельт", 
                category: "Развитие"
            },
            {
                text: "Успех — это способность идти от неудачи к неудаче, не теряя энтузиазма.",
                author: "Уинстон Черчилль",
                category: "Успех"
            }
        ];
    }

    render() {
        super.render();
        this.element.classList.add('quote-widget');
        
        const currentQuote = this._getCurrentQuote();
        
        this.element.innerHTML = `
            <div class="quote-header">
                <h2 class="component-title">${this.title}</h2>
                <span class="quote-counter">1/${this._quotes.length}</span>
            </div>
            <div class="quote-content">
                <div class="quote-text">${this._escapeHtml(currentQuote.text)}</div>
                <div class="quote-author">— ${this._escapeHtml(currentQuote.author)}</div>
                <div class="quote-category">${this._escapeHtml(currentQuote.category)}</div>
            </div>
            <div class="quote-controls">
                <button class="quote-btn prev-btn">←</button>
                <button class="quote-btn next-btn">→</button>
                <button class="quote-btn refresh-btn">🎲</button>
            </div>
        `;

        this._setupEventListeners();
        return this.element;
    }

    _setupEventListeners() {
        this.element.querySelector('.prev-btn').addEventListener('click', () => {
            this._currentQuoteIndex = this._currentQuoteIndex > 0 
                ? this._currentQuoteIndex - 1 
                : this._quotes.length - 1;
            this._updateQuoteDisplay();
        });

        this.element.querySelector('.next-btn').addEventListener('click', () => {
            this._currentQuoteIndex = this._currentQuoteIndex < this._quotes.length - 1 
                ? this._currentQuoteIndex + 1 
                : 0;
            this._updateQuoteDisplay();
        });

        this.element.querySelector('.refresh-btn').addEventListener('click', () => {
            this._showRandomQuote();
        });
    }

    _getCurrentQuote() {
        return this._quotes[this._currentQuoteIndex];
    }

    _updateQuoteDisplay() {
        const quote = this._getCurrentQuote();
        this.element.querySelector('.quote-text').textContent = quote.text;
        this.element.querySelector('.quote-author').textContent = "— " + quote.author;
        this.element.querySelector('.quote-category').textContent = quote.category;
        this.element.querySelector('.quote-counter').textContent = 
            `${this._currentQuoteIndex + 1}/${this._quotes.length}`;
    }

    _showRandomQuote() {
        if (this._quotes.length <= 1) return;

        const oldIndex = this._currentQuoteIndex;
        let newIndex;
        
        do {
            newIndex = Math.floor(Math.random() * this._quotes.length);
        } while (newIndex === oldIndex);
        
        this._currentQuoteIndex = newIndex;
        this._updateQuoteDisplay();
    }

    _escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    addQuote(quote) {
        const newQuote = {
            text: quote.text.trim(),
            author: (quote.author || 'Неизвестный автор').trim(),
            category: (quote.category || 'Разное').trim()
        };

        this._quotes.push(newQuote);
        this._currentQuoteIndex = this._quotes.length - 1;
        this._updateQuoteDisplay();
        return true;
    }
}