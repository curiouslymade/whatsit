// File upload: lists the chosen files, and takes files that are dragged onto the drop zone.
export function setup(root = document) {
  const doc = root.ownerDocument ?? root;

  for (const upload of root.querySelectorAll('.file-upload')) {
    const input = upload.querySelector('.file-upload__input');
    const zone = upload.querySelector('.file-upload__zone');
    const list = upload.querySelector('.file-upload__list');
    if (!input || !list) continue;

    // The types in the accept attribute, for example ".pdf" or "image/*".
    const types = (input.getAttribute('accept') || '').split(',').map((x) => x.trim().toLowerCase()).filter(Boolean);
    const allowed = (file) => {
      if (!types.length) return true;
      const name = file.name.toLowerCase();
      const type = (file.type || '').toLowerCase();
      return types.some((x) => {
        if (x.startsWith('.')) return name.endsWith(x);
        if (x.endsWith('/*')) return type.startsWith(x.slice(0, -1));
        return type === x;
      });
    };

    const size = (bytes) => (bytes < 1024 * 1024
      ? `${Math.max(1, Math.round(bytes / 1024))} KB`
      : `${(bytes / 1024 / 1024).toFixed(1)} MB`);

    // Show each file, and a note for each problem. textContent keeps the file names safe.
    function show(files, notes = []) {
      list.replaceChildren();
      for (const file of files) {
        const item = doc.createElement('li');
        item.textContent = `${file.name} (${size(file.size)})`;
        list.append(item);
      }
      for (const note of notes) {
        const item = doc.createElement('li');
        item.className = 'file-upload__note';
        item.textContent = note;
        list.append(item);
      }
    }

    input.addEventListener('change', () => show([...input.files]));

    if (!zone) continue;

    // A click anywhere in the zone opens the file window, the same as the button.
    zone.addEventListener('click', (event) => {
      if (event.target.closest('label, input') || input.disabled) return;
      input.click();
    });

    zone.addEventListener('dragover', (event) => {
      event.preventDefault();
      zone.classList.add('file-upload__zone--over');
    });
    zone.addEventListener('dragleave', (event) => {
      if (!zone.contains(event.relatedTarget)) zone.classList.remove('file-upload__zone--over');
    });
    zone.addEventListener('drop', (event) => {
      event.preventDefault();
      zone.classList.remove('file-upload__zone--over');
      if (input.disabled) return;
      const dropped = [...(event.dataTransfer?.files ?? [])];
      const good = dropped.filter(allowed);
      const chosen = input.multiple ? good : good.slice(0, 1);
      const notes = dropped.filter((f) => !allowed(f)).map((f) => `${f.name} was not added. It is not an accepted file type.`);
      if (good.length > chosen.length) notes.push('You can add only one file.');
      // Put the files into the input, so they go with the form.
      try {
        const transfer = new DataTransfer();
        for (const file of chosen) transfer.items.add(file);
        input.files = transfer.files;
      } catch {
        // An old browser cannot set the files. The list still shows them.
      }
      show(chosen, notes);
    });
  }
}
