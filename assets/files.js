// Shows a project's files on its page, so visitors never need the repository.
//
//   <details data-file="system/controlDict"><summary>system/controlDict</summary></details>
//
// The file is loaded when the visitor opens it, so the page always matches the
// real file. CSV files are shown as a table and everything else as text.
for (const details of document.querySelectorAll('details[data-file]')) {
  details.addEventListener('toggle', () => { if (details.open) show(details); });
}

async function show(details) {
  if (details.dataset.loaded) return;
  details.dataset.loaded = 'yes';
  const path = details.dataset.file;
  const box = document.createElement('div');
  box.className = 'file';
  details.append(box);
  try {
    const response = await fetch(path);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const text = await response.text();
    box.append(path.endsWith('.csv') ? table(text) : code(text));
    box.tabIndex = 0; // lets keyboard users scroll it
    box.setAttribute('role', 'region');
    box.setAttribute('aria-label', path);
    const link = document.createElement('a');
    link.href = path;
    link.download = path.split('/').pop();
    link.textContent = 'Download this file';
    details.append(link);
  } catch (error) {
    console.error(path, error);
    box.remove();
    delete details.dataset.loaded;
    details.open = false;
  }
}

function code(text) {
  const pre = document.createElement('pre');
  pre.textContent = text;
  return pre;
}

function table(text) {
  const element = document.createElement('table');
  text.trim().split('\n').forEach((line, index) => {
    const row = element.insertRow();
    for (const value of line.split(',')) {
      const cell = document.createElement(index ? 'td' : 'th');
      cell.textContent = value;
      row.append(cell);
    }
  });
  return element;
}
