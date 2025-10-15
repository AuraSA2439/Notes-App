import Utils from '../utils.js';
import NotesApi from '../data/remote/notes-api.js';
import Swal from 'sweetalert2';
import { animate } from 'motion';

const home = () => {
  const noteInputElement = document.querySelector('note-input');
  const noteListElement = document.querySelector('note-list');
  const mainContainer = document.querySelector('#noteListContainer');
  const loadingIndicator = document.createElement('loading-indicator');

  let notes = [];

  const renderNotes = () => {
    noteListElement.notes = notes; // note-list handles its own rendering
    animate(
      noteListElement,
      { opacity: [0, 1], y: [30, 0] },
      { duration: 0.4 }
    );
  };

  const showLoading = () => {
    Utils.hideElement(noteListElement);
    mainContainer.appendChild(loadingIndicator);
  };

  const showNotes = () => {
    loadingIndicator.remove();
    Utils.showElement(noteListElement);
  };

  const showError = (message) => {
    loadingIndicator.remove();
    Swal.fire({
      icon: 'error',
      title: 'Oops...',
      text: message,
    });
  };

  const updateGridLayout = () => {
    const screenWidth = window.innerWidth;
    if (screenWidth > 992) {
      noteListElement.setAttribute('column', '3');
      noteListElement.setAttribute('gutter', '24');
    } else if (screenWidth > 600) {
      noteListElement.setAttribute('column', '2');
      noteListElement.setAttribute('gutter', '20');
    } else {
      noteListElement.setAttribute('column', '1');
      noteListElement.setAttribute('gutter', '16');
    }
  };

  const loadNotes = async () => {
    showLoading();
    try {
      notes = await NotesApi.getNotes();
      renderNotes();
      showNotes();
    } catch (error) {
      showError(error.message);
    }
  };

  const addNote = async (title, body) => {
    showLoading();
    try {
      await NotesApi.addNote({ title, body });
      notes = await NotesApi.getNotes();
      renderNotes();
      showNotes();
      Swal.fire('Success!', 'Note added successfully!', 'success');
    } catch (error) {
      showError(error.message);
    }
  };

  const deleteNote = async (id) => {
    showLoading();
    try {
      await NotesApi.deleteNote(id);
      notes = notes.filter((note) => note.id !== id);
      renderNotes();
      showNotes();
      Swal.fire('Deleted!', 'Note deleted successfully!', 'success');
    } catch (error) {
      showError(error.message);
    }
  };

  // =================== NEW ADDITION ===================
  const editNote = (id, newTitle, newBody) => {
    // Find the note in the local array
    const noteToUpdate = notes.find((note) => note.id === id);
    if (noteToUpdate) {
      noteToUpdate.title = newTitle;
      noteToUpdate.body = newBody;

      // Re-render the notes list with the updated data
      renderNotes();

      // Show a success message
      Swal.fire('Saved!', 'Note updated successfully!', 'success');
    } else {
      showError('Note not found for editing.');
    }
  };
  // ==============================================================

  const toggleArchive = async (id, isArchived) => {
    showLoading();
    try {
      if (isArchived) await NotesApi.unarchiveNote(id);
      else await NotesApi.archiveNote(id);
      notes = await NotesApi.getNotes();
      renderNotes();
      showNotes();
      Swal.fire(
        'Success!',
        `Note ${isArchived ? 'unarchived' : 'archived'}!`,
        'success'
      );
    } catch (error) {
      showError(error.message);
    }
  };

  noteInputElement.addEventListener('add-note', (event) => {
    const { title, body } = event.detail;
    addNote(title, body);
  });

  // listen for delete/archive events from <note-item>
  noteListElement.addEventListener('delete-note', (event) => {
    deleteNote(event.detail.id);
  });

  // =================== NEW ADDITION ===================
  noteListElement.addEventListener('edit-note', (event) => {
    const { id, title, body } = event.detail;
    editNote(id, title, body);
  });
  // ===================================================================

  noteListElement.addEventListener('toggle-archive', (event) => {
    toggleArchive(event.detail.id, event.detail.archived);
  });

  updateGridLayout();
  window.addEventListener('resize', updateGridLayout);

  loadNotes();
};

export default home;
