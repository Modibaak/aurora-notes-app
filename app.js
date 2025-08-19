document.addEventListener('DOMContentLoaded', () => {
  const notesContainer = document.getElementById('notes-container');
  const addNoteBtn = document.getElementById('add-note');

  // Load saved notes
  const savedNotes = JSON.parse(localStorage.getItem('auroraNotes')) || [];
  savedNotes.forEach(noteData => createNote(noteData.text, noteData.color));

  // Add new note
  addNoteBtn.addEventListener('click', () => createNote('', null));

  // Create note element
  function createNote(text = '', colorIndex = null) {
    const note = document.createElement('div');
    note.className = 'note';

    if (colorIndex === null) {
      colorIndex = Math.floor(Math.random() * 7);
    }
    note.classList.add(`note-color-${colorIndex}`);

    // Toolbar
    const toolbar = document.createElement('div');
    toolbar.className = 'toolbar';

    const boldBtn = createToolbarButton('B', () => execCmd('bold'));
    const italicBtn = createToolbarButton('I', () => execCmd('italic'));
    const underlineBtn = createToolbarButton('U', () => execCmd('underline'));
    const listBtn = createToolbarButton('• List', () => execCmd('insertUnorderedList'));

    // Text color picker
    const colorInput = document.createElement('input');
    colorInput.type = 'color';
    colorInput.title = 'Text Color';
    colorInput.addEventListener('input', e => {
      focusContent(note);
      execCmd('foreColor', e.target.value);
    });

    // Highlight picker
const highlightInput = document.createElement('input');
highlightInput.type = 'color';
highlightInput.title = 'Highlight';
highlightInput.addEventListener('input', e => {
  focusContent(note);
  try {
    // Try hiliteColor first (Firefox & Chrome with editable divs)
    document.execCommand('hiliteColor', false, e.target.value);
  } catch (err) {
    // Fallback to backColor (old Chrome / Edge)
    document.execCommand('backColor', false, e.target.value);
  }
});

    toolbar.appendChild(boldBtn);
    toolbar.appendChild(italicBtn);
    toolbar.appendChild(underlineBtn);
    toolbar.appendChild(listBtn);
    toolbar.appendChild(colorInput);
    toolbar.appendChild(highlightInput);

    // Content area
    const content = document.createElement('div');
    content.className = 'note-content';
    content.contentEditable = true;
    content.innerHTML = text;

    // Delete button
    const deleteBtn = document.createElement('button');
    deleteBtn.innerText = '×';
    deleteBtn.className = 'delete-btn';
    deleteBtn.addEventListener('click', () => {
      note.remove();
      saveNotes();
    });

    // Append children
    note.appendChild(deleteBtn);
    note.appendChild(toolbar);
    note.appendChild(content);
    notesContainer.appendChild(note);

    // Save changes
    content.addEventListener('input', saveNotes);
    content.addEventListener('blur', saveNotes);
  }

  function createToolbarButton(label, action) {
    const btn = document.createElement('button');
    btn.innerHTML = label;
    btn.type = 'button';
    btn.addEventListener('click', e => {
      e.preventDefault();
      action();
    });
    return btn;
  }

  function execCmd(command, value = null) {
    document.execCommand(command, false, value);
  }

  // Ensure focus on note before applying color
  function focusContent(note) {
    const content = note.querySelector('.note-content');
    content.focus();
  }

  // Save notes
  function saveNotes() {
    const notes = [];
    document.querySelectorAll('.note').forEach(note => {
      const content = note.querySelector('.note-content').innerHTML;
      const colorClass = Array.from(note.classList).find(c => c.startsWith('note-color-'));
      const colorIndex = colorClass ? parseInt(colorClass.split('-')[2]) : 0;
      notes.push({ text: content, color: colorIndex });
    });
    localStorage.setItem('auroraNotes', JSON.stringify(notes));
  }
});
