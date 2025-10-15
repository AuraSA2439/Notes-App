import Utils from '../utils.js';

class NoteList extends HTMLElement {
  _shadowRoot = null;
  _style = null;

  _column = 1;
  _gutter = 16;

  static get observedAttributes() {
    return ['column', 'gutter'];
  }

  constructor() {
    super();

    this._shadowRoot = this.attachShadow({ mode: 'open' });
    this._style = document.createElement('style');

    this.render();
  }

  _updateStyle() {
    this._style.textContent = `
      :host {
        display: block;
      }
      
      .list {
        display: grid;
        grid-template-columns: ${'1fr '.repeat(this.column)};
      
        gap: ${this.gutter}px;
      }
    `;
  }

  set column(value) {
    const newValue = Number(value);
    if (!Utils.isValidInteger(newValue)) return;

    this._column = value;
  }

  get column() {
    return this._column;
  }

  set gutter(value) {
    const newValue = Number(value);
    if (!Utils.isValidInteger(newValue)) return;

    this._gutter = value;
  }

  get gutter() {
    return this._gutter;
  }

  // IT WORKS!!!!!!!!!!!
  set notes(value) {
    this._notes = value;

    // Call the render method to update the display
    this.render();
  }

  get notes() {
    return this._notes;
  }
  // =====================================================

  _emptyContent() {
    this._shadowRoot.innerHTML = '';
    // IMPORTANT TO CLEAR THE NOTE-ITEM
    Utils.emptyElement(this);
  }

  render() {
    this._emptyContent();
    this._updateStyle();

    this._shadowRoot.appendChild(this._style);
    this._shadowRoot.innerHTML += `
      <div class="list">
        <slot></slot>
      </div>
    `;
    // IT WORKS!!!
    if (this._notes) {
      this._notes.forEach((note) => {
        const noteItem = document.createElement('note-item');
        noteItem.note = note;
        this.appendChild(noteItem);
      });
    }
    // =====================================================
  }

  attributeChangedCallback(name, oldValue, newValue) {
    switch (name) {
      case 'column':
        this.column = newValue;
        break;
      case 'gutter':
        this.gutter = newValue;
        break;
    }

    this.render();
  }
}

customElements.define('note-list', NoteList);
