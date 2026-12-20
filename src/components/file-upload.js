import { dedent, escapeHtml, rule, sheet, when } from '../lib/text.js';
import { contrastWarning, mixHex } from '../lib/colour.js';
import { fontStack, fontWords } from '../gallery/theme.js';
import { ICON_HELP, defineIcons, iconOptions, iconSvg, iconWords } from './icons.js';

// Icons for a drop zone. Each one says "put a file here".
defineIcons({
  inBUpload: { label: 'Upload', material: 'upload', paths: '<path d="M12 16V4"/><path d="m7 9 5-5 5 5"/><path d="M5 20h14"/>' },
  inBCloudUpload: { label: 'Cloud upload', material: 'cloud_upload', paths: '<path d="M7 18a5 5 0 0 1-.6-10A6 6 0 0 1 18 8.5a4.5 4.5 0 0 1-.5 9.5"/><path d="M12 12v8"/><path d="m9 15 3-3 3 3"/>' },
  inBFile: { label: 'Document', material: 'description', paths: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z"/><path d="M14 3v5h5"/><path d="M9 13h6"/><path d="M9 17h6"/>' },
  inBFileAdd: { label: 'New document', material: 'note_add', paths: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z"/><path d="M14 3v5h5"/><path d="M12 11v6"/><path d="M9 14h6"/>' },
  inBImage: { label: 'Picture', material: 'image', paths: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/>' },
  inBFolder: { label: 'Folder', material: 'folder', paths: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/>' },
  inBAttach: { label: 'Paper clip', material: 'attach_file', paths: '<path d="M20 11.5 12.5 19a5 5 0 0 1-7-7l8-8a3.3 3.3 0 0 1 4.7 4.7l-8 8a1.7 1.7 0 0 1-2.4-2.4L15 7.5"/>' },
  inBCamera: { label: 'Camera', material: 'photo_camera', paths: '<path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z"/><circle cx="12" cy="13.5" r="3.5"/>' },
  inBInbox: { label: 'Tray', material: 'inbox', paths: '<path d="M3 13h5l1.5 3h5l1.5-3h5"/><path d="M5 5h14l2 8v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-6Z"/>' },
});
const UPLOAD_ICONS = ['inBUpload', 'inBCloudUpload', 'inBFile', 'inBFileAdd', 'inBImage', 'inBFolder', 'inBAttach', 'inBCamera', 'inBInbox', 'plus'];

// Which settings apply. The controls, the drawing and the prompt all use these, so a setting that
// is hidden never changes the result.
const hasZone = (s) => s.layout === 'zone';
const hasIcon = (s) => hasZone(s) && s.icon !== 'none';

// The file types from the visitor's text: extensions (.pdf) or media types (image/*).
function fileTypes(text) {
  return String(text ?? '')
    .split(/[\s,]+/)
    .map((x) => x.trim().toLowerCase())
    .filter((x) => /^(\.[a-z0-9]{1,10}|[a-z]+\/[a-z0-9.+*-]+)$/.test(x))
    .slice(0, 12);
}

export default {
  id: 'file-upload',
  name: 'File upload',
  // The gallery tile, the hover card and the Theme window show a simple example: no list of file types.
  thumb: { accept: '' },
  group: 'Inputs',
  aliases: ['file input', 'file picker', 'drop zone', 'dropzone', 'drag and drop upload'],
  phrases: ['button to attach a file', 'drag your file here box', 'upload a photo or document', 'choose file button', 'browse your computer for a file', 'dashed box to drop files', 'add an attachment to a form', 'send a picture with a form'],
  summary: 'Lets you choose a file from your device, or drag a file onto the page, to send it with a form.',
  use: 'Use it when people must send a document or a picture. Say which file types you accept before they choose a file.',
  lookalikes: [
    { name: 'Button', note: 'The "Choose file" part looks like a button, but it opens the file window of the device and keeps the files that you choose.' },
    { name: 'Text field', note: 'A text field takes words that you type. A file upload takes whole files.' },
  ],
  behaviour: 'file-upload',
  controls: [
    { key: 'label', type: 'text', label: 'Label', default: 'Upload your documents' },
    {
      key: 'layout', type: 'choice', section: 'Content', label: 'Layout', default: 'zone',
      help: 'A drop zone is a large box that you can drag files onto. A button takes less space.',
      options: [{ value: 'zone', label: 'Drop zone' }, { value: 'button', label: 'Button only' }],
    },
    { key: 'dropText', type: 'text', label: 'Drop zone text', default: 'Drag and drop files here, or', showIf: hasZone },
    { key: 'buttonLabel', type: 'text', label: 'Button label', default: 'Choose file' },
    {
      key: 'accept', type: 'text', label: 'Accepted file types', default: '.pdf, .jpg, .png',
      help: 'The types of file that people can choose, separated by commas, for example .pdf or image/*. Leave it empty to accept any file.',
    },
    { key: 'icon', type: 'choice', section: 'Content', label: 'Icon', default: 'inBUpload', options: iconOptions(UPLOAD_ICONS, true), showIf: hasZone, ...ICON_HELP },
    { key: 'multiple', type: 'toggle', label: 'More than one file', default: true, help: 'Lets people choose or drop several files at the same time.' },
    { key: 'zoneColour', type: 'colour', label: 'Drop zone colour', from: 'surface', showIf: hasZone },
    { key: 'borderColour', type: 'colour', label: 'Drop zone border colour', from: 'border', showIf: hasZone },
    { key: 'dashed', type: 'toggle', section: 'Style', label: 'Dashed border', default: true, showIf: hasZone },
    { key: 'buttonColour', type: 'colour', label: 'Button colour', from: 'accent' },
    { key: 'buttonTextColour', type: 'colour', label: 'Button text colour', from: 'onAccent' },
    { key: 'radius', type: 'range', label: 'Corner radius', min: 0, max: 24, step: 1, unit: 'px', from: 'radius' },
  ],

  render(s, t) {
    const id = 'file-upload';
    const zone = hasZone(s);
    const types = fileTypes(s.accept);
    const attrs = [
      types.length ? ` accept="${escapeHtml(types.join(','))}"` : '',
      s.multiple ? ' multiple' : '',
      types.length ? ` aria-describedby="${id}-types"` : '',
    ].join('');
    const parts = [
      zone && s.dropText && `<p class="file-upload__text">${escapeHtml(s.dropText)}</p>`,
      `<input class="file-upload__input" id="${id}" name="files" type="file"${attrs}>`,
      `<label class="file-upload__button" for="${id}">${escapeHtml(s.buttonLabel || 'Choose file')}</label>`,
      types.length && `<p class="file-upload__types" id="${id}-types">Accepted file types: ${escapeHtml(types.join(', '))}</p>`,
    ].filter(Boolean);
    const html = dedent(`
      <div class="file-upload">
        <label class="file-upload__label" for="${id}">${escapeHtml(s.label || 'Upload a file')}</label>
        <div class="${zone ? 'file-upload__zone' : 'file-upload__row'}">
          ${when(hasIcon(s), iconSvg(s.icon, 32, 'file-upload__icon'))}
          ${parts.join('\n          ')}
        </div>
        <ul class="file-upload__list" aria-live="polite"></ul>
      </div>
    `);

    const css = sheet(
      rule('.file-upload', ['display: grid;', 'gap: 8px;', 'width: 100%;', 'max-width: 420px;', `font-family: ${fontStack(t)};`, `color: ${t.text};`]),
      rule('.file-upload__label', ['font-size: 15px;', 'font-weight: 600;']),
      zone
        ? rule('.file-upload__zone', [
          'position: relative;', 'display: flex;', 'flex-direction: column;', 'align-items: center;', 'gap: 8px;',
          'padding: 24px 16px;', 'text-align: center;',
          `border: 2px ${s.dashed ? 'dashed' : 'solid'} ${s.borderColour};`, `border-radius: ${s.radius}px;`,
          `background: ${s.zoneColour};`, 'cursor: pointer;',
          'transition: background-color 150ms ease-out, border-color 150ms ease-out;',
        ])
        : rule('.file-upload__row', ['position: relative;', 'display: flex;', 'flex-wrap: wrap;', 'align-items: center;', 'gap: 8px 12px;']),
      zone && rule('.file-upload__zone--over', [`border-color: ${s.buttonColour};`, `background: ${mixHex(s.buttonColour, s.zoneColour, 0.08)};`]),
      hasIcon(s) && rule('.file-upload__icon', ['flex: none;', `color: ${t.muted};`]),
      zone && s.dropText && rule('.file-upload__text', ['margin: 0;', 'font-size: 15px;']),
      // The real file input is hidden, but stays in the page, so the keyboard and screen readers can reach it.
      rule('.file-upload__input', [
        'position: absolute;', 'width: 1px;', 'height: 1px;', 'margin: -1px;', 'padding: 0;',
        'overflow: hidden;', 'clip-path: inset(50%);', 'white-space: nowrap;', 'border: 0;',
      ]),
      rule('.file-upload__button', [
        'display: inline-flex;', 'align-items: center;', 'justify-content: center;', 'min-height: 40px;', 'padding: 0 16px;',
        `border-radius: ${s.radius}px;`, `background: ${s.buttonColour};`, `color: ${s.buttonTextColour};`,
        'font-size: 15px;', 'font-weight: 600;', 'cursor: pointer;', 'transition: background-color 150ms ease-out;',
      ]),
      rule('.file-upload__button:hover', [`background: ${mixHex(s.buttonColour, '#000000', 0.85)};`]),
      rule('.file-upload__input:focus-visible + .file-upload__button', [`outline: 2px solid ${t.focus};`, 'outline-offset: 2px;']),
      types.length && rule('.file-upload__types', ['margin: 0;', 'font-size: 14px;', `color: ${t.muted};`]),
      zone && types.length && rule('.file-upload__zone .file-upload__types', ['flex-basis: 100%;']),
      rule('.file-upload__list', ['display: grid;', 'gap: 4px;', 'margin: 0;', 'padding: 0;', 'list-style: none;', 'font-size: 14px;']),
      rule('.file-upload__list:empty', ['display: none;']),
      rule('.file-upload__list li', [
        'padding: 8px 12px;', `border: 1px solid ${t.border};`, `border-radius: ${s.radius}px;`,
        `background: ${t.surface};`, `color: ${t.text};`, 'overflow-wrap: anywhere;',
      ]),
      rule('.file-upload__list .file-upload__note', [`border-color: ${t.error};`, `color: ${t.error};`]),
      rule('@media (prefers-reduced-motion: reduce)', ['.file-upload__zone, .file-upload__button { transition: none; }']),
    );
    return { html, css };
  },

  prompt(s, t) {
    const zone = hasZone(s);
    const types = fileTypes(s.accept);
    const button = s.buttonLabel || 'Choose file';
    return [
      `Add a file upload (a file input${zone ? ' with a drag and drop zone' : ''}) labelled "${s.label || 'Upload a file'}".`,
      `Use a real <input type="file" name="files">${s.multiple ? ' with the multiple attribute, so people can choose more than one file' : ', for one file only'}.`,
      types.length
        ? `Accept only these file types: set accept="${types.join(',')}", and show the text "Accepted file types: ${types.join(', ')}" in 14px ${t.muted} text. Connect it to the input with aria-describedby.`
        : 'Accept any type of file.',
      `Hide the input visually (a 1px clipped box, not display: none), so the keyboard and screen readers can still reach it. Put a <label for> after it, styled as a button with the text "${button}": ${s.buttonColour} background, ${s.buttonTextColour} 15px semibold text, 40px tall, 16px padding at the sides and a ${s.radius}px corner radius. Make the button background about 15% darker on hover.`,
      `Put the visible label "${s.label || 'Upload a file'}" above it, as a <label> for the same input, in 15px semibold text, in ${fontWords(t)}.`,
      zone
        ? [
          `Put the button in a drop zone: a box with a 2px ${s.dashed ? 'dashed' : 'solid'} ${s.borderColour} border, a ${s.radius}px corner radius, a ${s.zoneColour} background, 24px padding and centred content.`,
          hasIcon(s) ? `Show a 32px ${iconWords(s.icon)} at the top of the zone, in ${t.muted}, hidden from screen readers with aria-hidden="true".` : '',
          s.dropText ? `Put the text "${s.dropText}" before the button.` : '',
          `When a file is dragged over the zone, change its border to ${s.buttonColour} and tint its background with the same colour. On drop, put the files into the input with a DataTransfer object, ${s.multiple ? 'keep only the accepted file types' : 'keep only the first accepted file'}, and say which files were not added. A click anywhere in the zone also opens the file window.`,
        ].filter(Boolean).join(' ')
        : 'Do not add a drop zone: show only the button.',
      `Below, show a list of the chosen files, with the name and the size of each one, in a <ul> with aria-live="polite", so screen readers announce the files. Use textContent for the file names, never innerHTML. Draw each file in a box with a 1px ${t.border} border on ${t.surface}.`,
      `Focus state: when the hidden input has keyboard focus, show a 2px ${t.focus} focus ring around the button, 2px outside it.`,
      'Remember that a file upload must be in a form with method="post" and enctype="multipart/form-data" to send the files.',
    ].filter(Boolean).join(' ');
  },

  checks(s, t) {
    const zone = hasZone(s);
    const behind = zone ? s.zoneColour : t.background;
    return [
      contrastWarning('The button text', s.buttonTextColour, s.buttonColour),
      zone ? contrastWarning('The drop zone text', t.text, s.zoneColour) : null,
      zone ? contrastWarning('The border of the drop zone', s.borderColour, t.background, 3) : null,
      hasIcon(s) ? contrastWarning('The icon', t.muted, s.zoneColour, 3) : null,
      fileTypes(s.accept).length ? contrastWarning('The list of file types', t.muted, behind) : null,
    ];
  },
};
