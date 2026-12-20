// The text that the Copy buttons give: the code of a component and the prompt for it.

const indent = (text, pad = '  ') => text.split('\n').map((l) => (l ? pad + l : l)).join('\n');

// A behaviour file is a module with "export function setup(root = document)".
// In the copied code it becomes a plain script that runs setup() one time.
export function scriptFrom(source) {
  return `${source.replace(/^export\s+function/m, 'function').trim()}\n\nsetup();`;
}

export function codeFor(entry, rendered, behaviourSource) {
  const parts = [
    `<!-- ${entry.name} -->`,
    rendered.html,
    '',
    '<style>',
    indent(rendered.css),
    '</style>',
  ];
  if (behaviourSource) parts.push('', '<script>', indent(scriptFrom(behaviourSource)), '</script>');
  return parts.join('\n');
}

export function promptFor(entry, settings, theme) {
  return entry.prompt(settings, theme);
}
