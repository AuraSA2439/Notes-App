class LoadingIndicator extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `
      <style>
        :host {
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 1rem;
        }
        .spinner {
          width: 32px;
          height: 32px;
          border: 4px solid #ccc;
          border-top-color: #555;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      </style>
      <div class="spinner"></div>
    `;
  }
}

customElements.define('loading-indicator', LoadingIndicator);
