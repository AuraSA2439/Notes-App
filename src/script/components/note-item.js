import { animate } from 'motion';

class NoteItem extends HTMLElement {
  _shadowRoot = null;
  _style = null;
  _note = {
    id: '',
    title: '',
    body: '',
    createdAt: '',
    archived: false,
  };

  constructor() {
    super();
    this._shadowRoot = this.attachShadow({ mode: 'open' });
    this._style = document.createElement('style');
  }

  set note(value) {
    this._note = value;
    this.render();
  }

  get note() {
    return this._note;
  }

  _updateStyle() {
    this._style.textContent = `
      :host {
        display: block;
        border-radius: 8px;
        box-shadow: 0 0 2px 0 rgba(0, 0, 0, 0.5);
        overflow: hidden;
        transition: opacity 0.3s ease, transform 0.3s ease;
      }

      :host(.deleting) {
        opacity: 0;
        transform: translateY(-10px);
      }

      #note-item {
        padding: 5px 20px 20px 20px;
        background-color: white;
      }

      h2, input {
        margin-bottom: 8px;
        padding: 4px 4px 6px 4px;
        border-bottom: 2px solid #ccc;
        background-color: #F6F5F4;
        color: #161613;
        width: 100%;
        box-sizing: border-box;
      }

      p, textarea {
        white-space: pre-wrap;
        width: 100%;
        box-sizing: border-box;
      }

      textarea {
        resize: vertical;
        padding: 6px;
        border: 1px solid #ccc;
        border-radius: 4px;
        font-family: inherit;
      }

      input {
        padding: 6px;
        border: 1px solid #ccc;
        border-radius: 4px;
        font-size: 1rem;
      }

      .date {
        color: gray;
        font-size: 0.9em;
        margin-top: 8px;
      }

      .actions {
        margin-top: 8px;
        display: flex;
        justify-content: end;
        gap: 8px;
      }

      button {
        padding: 6px 10px;
        border: none;
        border-radius: 4px;
        cursor: pointer;
        font-size: 0.9em;
        transition: background-color 0.2s ease, transform 0.1s ease;
      }

      button.archive {
        background: #f0ad4e;
        color: white;
      }

      button.archive:hover {
        background: #ec971f;
        transform: scale(1.05);
      }

      button.edit {
        background: #5bc0de;
        color: white;
      }

      button.save {
        background: #5cb85c;
        color: white;
      }

      button.cancel {
        background: #aaa;
        color: white;
      }

      button.delete {
        background: crimson;
        color: white;
      }

      button.delete:hover {
        background: #c9302c;
        transform: scale(1.05);
      }

      #edit-title {
        margin-top: 16px;
      }
    `;
  }

  render() {
    this._shadowRoot.innerHTML = '';
    this._updateStyle();
    this._shadowRoot.appendChild(this._style);

    const archiveButtonText = this._note.archived ? 'Unarchive' : 'Archive';

    this._shadowRoot.innerHTML += `
      <div id="note-item">
        <h2>${this._note.title}</h2>
        <p>${this._note.body}</p>
        <div class="date">${new Date(this._note.createdAt).toLocaleString()}</div>
        <div class="actions">
          <button class="archive">${archiveButtonText}</button>
          <button class="edit">Edit</button>
          <button class="delete">Delete</button>
        </div>
      </div>
    `;

    const archiveButton = this._shadowRoot.querySelector('.archive');
    archiveButton.addEventListener('click', () => {
      this.dispatchEvent(
        new CustomEvent('toggle-archive', {
          detail: { id: this._note.id, archived: this._note.archived },
          bubbles: true,
        })
      );
    });

    const deleteButton = this._shadowRoot.querySelector('.delete');
    const editButton = this._shadowRoot.querySelector('.edit');

    deleteButton.addEventListener('click', () => {
      this.classList.add('deleting');
      setTimeout(() => {
        this.dispatchEvent(
          new CustomEvent('delete-note', {
            detail: { id: this._note.id },
            bubbles: true,
          })
        );
      }, 300);
    });

    editButton.addEventListener('click', () => this._enterEditMode());
  }

  _enterEditMode() {
    const container = this._shadowRoot.querySelector('#note-item');
    container.innerHTML = `
      <input id="edit-title" type="text" value="${this._note.title}" />
      <textarea id="edit-body" rows="4">${this._note.body}</textarea>
      <div class="actions">
        <button class="save">Save</button>
        <button class="cancel">Cancel</button>
      </div>
    `;

    const saveButton = container.querySelector('.save');
    const cancelButton = container.querySelector('.cancel');

    saveButton.addEventListener('click', () => {
      const newTitle = container.querySelector('#edit-title').value.trim();
      const newBody = container.querySelector('#edit-body').value.trim();
      if (!newTitle || !newBody) return;

      this.dispatchEvent(
        new CustomEvent('edit-note', {
          detail: { id: this._note.id, title: newTitle, body: newBody },
          bubbles: true,
        })
      );
    });

    cancelButton.addEventListener('click', () => {
      this.render();
    });
  }
}

customElements.define('note-item', NoteItem);
