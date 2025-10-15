class NoteInput extends HTMLElement {
  static get observedAttributes() {
    return ['accent-color'];
  }

  constructor() {
    super();
    this._shadowRoot = this.attachShadow({ mode: 'open' });
    this._style = document.createElement('style');
    this._accentColor = this.getAttribute('accent-color') || '#ABAB9C';
    this.render();
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (name === 'accent-color') {
      this._accentColor = newValue;
      this._updateStyle();
    }
  }

  connectedCallback() {
    const form = this._shadowRoot.querySelector('form');
    const titleInput = this._shadowRoot.querySelector('#title');
    const bodyInput = this._shadowRoot.querySelector('#body');

    // 🟩 Realtime validation
    const validateInput = (input) => {
      if (!input.value.trim()) {
        input.classList.add('invalid');
      } else {
        input.classList.remove('invalid');
      }
    };

    titleInput.addEventListener('input', () => validateInput(titleInput));
    bodyInput.addEventListener('input', () => validateInput(bodyInput));

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const title = titleInput.value.trim();
      const body = bodyInput.value.trim();
      if (!title || !body) return;

      this.dispatchEvent(
        new CustomEvent('add-note', {
          detail: { title, body },
          bubbles: true,
        })
      );

      form.reset();
    });
  }

  _updateStyle() {
    this._style.textContent = `
      :host {
        display: block;
        margin-bottom: 2.5rem;
        font-family: 'Segoe UI', Tahoma, sans-serif;
      }

      form {
        display: flex;
        flex-direction: column;
        gap: 12px;
      }

      input, textarea {
        font-size: 1rem;
        padding: 10px 12px;
        border: 1px solid #ccc;
        border-radius: 6px;
        transition: all 0.3s ease;
      }

      input:focus, textarea:focus {
        border-color: ${this._accentColor};
        box-shadow: 0 0 5px ${this._accentColor}66;
        outline: none;
      }

      .invalid {
        border-color: red;
        box-shadow: 0 0 4px red;
      }

      button {
        background-color: ${this._accentColor};
        color: white;
        border: none;
        padding: 12px;
        font-size: 1rem;
        cursor: pointer;
        border-radius: 6px;
        transition: all 0.3s ease;
      }

      button:hover {
        background-color: #848471;
      }

      @media (max-width: 600px) {
        input, textarea, button {
          font-size: 0.9rem;
        }
      }
    `;
  }

  render() {
    this._shadowRoot.innerHTML = '';
    this._updateStyle();
    this._shadowRoot.appendChild(this._style);

    this._shadowRoot.innerHTML += `
      <form>
        <input id="title" type="text" placeholder="Note title" required />
        <textarea id="body" rows="4" placeholder="Write your note..." required></textarea>
        <button type="submit">Add Note</button>
      </form>
    `;
  }
}

customElements.define('note-input', NoteInput);
