import { dedent, escapeHtml, rule, sheet, when } from '../lib/text.js';
import { contrastWarning, mixHex } from '../lib/colour.js';
import { fontStack, fontWords } from '../gallery/theme.js';
import { ICON_HELP, defineIcons, iconOptions, iconSvg, iconWords } from './icons.js';

// Icons for a person, a team or an account with no picture. Drawn on a 24 by 24 grid.
defineIcons({
  conAPersonCircle: { label: 'Person in a circle', material: 'account_circle', paths: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="10" r="3"/><path d="M6.5 18.5a6 6 0 0 1 11 0"/>' },
  conASmile: { label: 'Smile', material: 'mood', paths: '<circle cx="12" cy="12" r="9"/><path d="M8.5 14.5a4 4 0 0 0 7 0"/><path d="M9 9.5h.01"/><path d="M15 9.5h.01"/>' },
  conAGroup: { label: 'Group', material: 'group', paths: '<circle cx="9" cy="8" r="3"/><path d="M3 20a6 6 0 0 1 12 0"/><path d="M16 5a3 3 0 0 1 0 6"/><path d="M18 14a6 6 0 0 1 3 6"/>' },
  conABriefcase: { label: 'Briefcase', material: 'work', paths: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5h6v2"/><path d="M3 12h18"/>' },
  conAPaw: { label: 'Paw', material: 'pets', paths: '<circle cx="7" cy="10" r="1.5"/><circle cx="10" cy="6" r="1.5"/><circle cx="14" cy="6" r="1.5"/><circle cx="17" cy="10" r="1.5"/><path d="M8 17a4 4 0 0 1 8 0 2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2Z"/>' },
  conARobot: { label: 'Robot', material: 'smart_toy', paths: '<rect x="5" y="8" width="14" height="11" rx="2"/><path d="M12 4v4"/><path d="M9 13h.01"/><path d="M15 13h.01"/><path d="M2 13v2"/><path d="M22 13v2"/>' },
});

const AVATAR_ICONS = ['user', 'conAPersonCircle', 'conASmile', 'conAGroup', 'conABriefcase', 'conAPaw', 'conARobot', 'star', 'heart', 'globe'];

const SHAPES = {
  circle: { radius: () => '50%', words: 'a circle' },
  rounded: { radius: (size) => `${Math.round(size / 5)}px`, words: 'a square with rounded corners' },
  square: { radius: () => '0', words: 'a square' },
};

const STATUS_WORDS = { online: 'Online', away: 'Away', busy: 'Busy', offline: 'Offline' };

// Which settings apply. The controls, the drawing and the prompt all use these, so a setting that
// is hidden never changes the result.
const isPicture = (s) => s.content === 'picture';
const isIcon = (s) => s.content === 'icon';
const hasStatus = (s) => s.status !== 'none';

// The initials of a name: the first letter of the first and the last word, for example "AL".
export function initials(name) {
  const words = String(name ?? '').trim().split(/\s+/).filter(Boolean);
  if (!words.length) return '';
  const first = Array.from(words[0])[0];
  const last = words.length > 1 ? Array.from(words.at(-1))[0] : '';
  return `${first}${last}`.toUpperCase();
}

// The colour of each status. The theme has no warning colour, so "away" mixes the error and success colours.
export function statusColour(status, t) {
  return { online: t.success, away: mixHex(t.error, t.success, 0.5), busy: t.error, offline: t.muted }[status];
}

// The colours of the placeholder picture: a background and the outline of a person.
function pictureColours(t) {
  return { back: mixHex(t.accent, t.surface, 0.22), person: mixHex(t.accent, t.surface, 0.65) };
}

export default {
  id: 'avatar',
  name: 'Avatar',
  // The gallery tile, the hover card and the Theme window show the simplest avatar: initials with no status.
  thumb: { content: 'initials', status: 'none' },
  group: 'Content',
  aliases: ['profile picture', 'user picture', 'profile image', 'user icon'],
  phrases: ['round photo of a person', 'circle with initials', 'little face photo next to a name', 'letters in a circle instead of a photo', 'picture of the user in the top corner', 'small circle photo by a comment', 'account picture in the menu', 'face icon with a green dot'],
  summary: 'A small picture of a person or an account, with their initials or an icon when there is no picture.',
  use: 'Use an avatar to show who wrote, owns or is signed in to something. Put the name next to it when there is space, because a small picture is hard to recognise.',
  lookalikes: [
    { name: 'Avatar group', note: 'An avatar group shows several avatars that overlap, for example the people in a team.' },
    { name: 'Badge', note: 'A badge is a small count or dot on something. The status dot of an avatar is a kind of badge.' },
    { name: 'Icon button', note: 'An icon button does an action. An avatar only shows who someone is, unless it is also a link or a button.' },
  ],
  controls: [
    { key: 'name', type: 'text', label: 'Name', default: 'Ada Lovelace', help: 'Used for the initials and for what a screen reader says.' },
    {
      key: 'content', type: 'choice', section: 'Content', label: 'Shows', default: 'initials',
      options: [{ value: 'initials', label: 'Initials' }, { value: 'icon', label: 'An icon' }, { value: 'picture', label: 'A picture' }],
    },
    { key: 'icon', type: 'choice', section: 'Content', label: 'Icon', default: 'user', options: iconOptions(AVATAR_ICONS), showIf: isIcon, ...ICON_HELP },
    { key: 'size', type: 'range', label: 'Size', min: 24, max: 96, step: 4, unit: 'px', default: 56 },
    {
      key: 'shape', type: 'choice', label: 'Shape', default: 'circle',
      options: [{ value: 'circle', label: 'Circle' }, { value: 'rounded', label: 'Rounded square' }, { value: 'square', label: 'Square' }],
    },
    { key: 'background', type: 'colour', label: 'Background colour', from: 'accent', showIf: (s) => !isPicture(s) },
    { key: 'foreground', type: 'colour', label: 'Initials and icon colour', from: 'onAccent', showIf: (s) => !isPicture(s) },
    {
      key: 'status', type: 'choice', section: 'Content', label: 'Status dot', default: 'online',
      help: 'A small coloured dot on the avatar that shows if the person is online, away, busy or offline.',
      options: [{ value: 'none', label: 'None' }, { value: 'online', label: 'Online' }, { value: 'away', label: 'Away' }, { value: 'busy', label: 'Busy' }, { value: 'offline', label: 'Offline' }],
    },
    {
      key: 'statusPosition', type: 'choice', label: 'Status dot position', default: 'bottom', showIf: hasStatus,
      options: [{ value: 'bottom', label: 'Bottom right' }, { value: 'top', label: 'Top right' }],
    },
    { key: 'ring', type: 'toggle', section: 'Style', label: 'Ring around it', default: false },
    { key: 'ringColour', type: 'colour', label: 'Ring colour', from: 'accent', showIf: (s) => s.ring },
    { key: 'ringWidth', type: 'range', label: 'Ring width', min: 1, max: 4, step: 1, unit: 'px', default: 2, showIf: (s) => s.ring },
  ],

  render(s, t) {
    const name = s.name || 'User';
    const label = hasStatus(s) ? `${name} (${STATUS_WORDS[s.status]})` : name;
    const letters = initials(s.name);
    const pic = pictureColours(t);
    let face;
    if (isPicture(s)) {
      face = `<svg class="avatar__face" viewBox="0 0 48 48" width="${s.size}" height="${s.size}"><rect width="48" height="48" fill="${pic.back}"/><circle cx="24" cy="19" r="8" fill="${pic.person}"/><path d="M8 48a16 16 0 0 1 32 0Z" fill="${pic.person}"/></svg>`;
    } else if (isIcon(s) || !letters) {
      face = `<span class="avatar__face">${iconSvg(isIcon(s) ? s.icon : 'user', Math.round(s.size * 0.55))}</span>`;
    } else {
      face = `<span class="avatar__face">${escapeHtml(letters)}</span>`;
    }
    // role="img" makes the avatar one picture with one name. A screen reader does not read the parts inside it.
    const html = dedent(`
      <span class="avatar" role="img" aria-label="${escapeHtml(label)}">
        ${face}
        ${when(hasStatus(s), `<span class="avatar__status avatar__status--${s.status}"></span>`)}
      </span>
    `);

    const dot = Math.max(8, Math.round(s.size * 0.24));
    const radius = SHAPES[s.shape].radius(s.size);
    const css = sheet(
      rule('.avatar', ['position: relative;', 'display: inline-flex;', 'flex: none;', `width: ${s.size}px;`, `height: ${s.size}px;`]),
      rule('.avatar__face', [
        'box-sizing: border-box;', 'display: flex;', 'align-items: center;', 'justify-content: center;',
        'width: 100%;', 'height: 100%;', 'overflow: hidden;', `border-radius: ${radius};`,
        !isPicture(s) && `background: ${s.background};`,
        !isPicture(s) && `color: ${s.foreground};`,
        !isPicture(s) && `font-family: ${fontStack(t)};`,
        !isPicture(s) && `font-size: ${Math.round(s.size * 0.4)}px;`,
        !isPicture(s) && 'font-weight: 600;',
        !isPicture(s) && 'line-height: 1;',
        s.ring && `box-shadow: 0 0 0 2px ${t.background}, 0 0 0 ${2 + s.ringWidth}px ${s.ringColour};`,
      ]),
      hasStatus(s) && [
        rule('.avatar__status', [
          'position: absolute;', 'right: 0;', s.statusPosition === 'top' ? 'top: 0;' : 'bottom: 0;',
          'box-sizing: border-box;', `width: ${dot}px;`, `height: ${dot}px;`, 'border-radius: 50%;',
          s.status === 'offline'
            ? [`border: ${Math.max(2, Math.round(dot / 4))}px solid ${statusColour('offline', t)};`, `background: ${t.background};`].join('\n  ')
            : `background: ${statusColour(s.status, t)};`,
          `box-shadow: 0 0 0 2px ${t.background};`,
        ]),
      ],
      '/* An avatar cannot take focus. It needs no :focus-visible style. When it is a link or a button give that a focus ring. */',
    );
    return { html, css };
  },

  prompt(s, t) {
    const name = s.name || 'User';
    const letters = initials(s.name);
    const pic = pictureColours(t);
    const dot = Math.max(8, Math.round(s.size * 0.24));
    const face = (() => {
      if (isPicture(s)) return `a picture of the person. For now draw a placeholder with an inline <svg>: a ${pic.back} background and the head and shoulders of a person in ${pic.person}. Later use an <img> with alt="${name}", or alt="" when the name is next to it`;
      if (isIcon(s)) return `a ${Math.round(s.size * 0.55)}px ${iconWords(s.icon)} in ${s.foreground}, centred on a ${s.background} background`;
      if (!letters) return `a ${Math.round(s.size * 0.55)}px person icon (Material Symbols: person) in ${s.foreground}, centred on a ${s.background} background, because there is no name for initials`;
      return `the initials "${letters}" (the first letter of the first and the last name) in ${Math.round(s.size * 0.4)}px semibold text in ${fontWords(t)}, in ${s.foreground}, centred on a ${s.background} background`;
    })();
    return [
      `Add an avatar (also called a profile picture) for "${name}": ${SHAPES[s.shape].words} of ${s.size}px by ${s.size}px${s.shape === 'rounded' ? ` with a ${Math.round(s.size / 5)}px corner radius` : ''}, that shows ${face}.`,
      'Clip the content to the shape with overflow: hidden.',
      s.ring ? `Draw a ${s.ringWidth}px ${s.ringColour} ring around it, with a 2px gap in the page background colour ${t.background} (two box-shadows).` : '',
      hasStatus(s)
        ? `Add a status dot at the ${s.statusPosition === 'top' ? 'top' : 'bottom'} right: ${dot}px round, ${s.status === 'offline' ? `an empty circle with a ${statusColour('offline', t)} border` : `in ${statusColour(s.status, t)}`}, with a 2px ring in the page background colour, so it stands out from the picture. The status is "${STATUS_WORDS[s.status]}". Use green for online, amber for away, red for busy and an empty grey circle for offline, but do not use colour as the only signal: the name that a screen reader reads includes the status.`
        : '',
      `Give the avatar role="img" and aria-label="${hasStatus(s) ? `${name} (${STATUS_WORDS[s.status]})` : name}", so a screen reader reads it as one picture with one name. If the name is already written next to the avatar, hide the avatar from screen readers with aria-hidden="true" instead.`,
      'The avatar does not take focus. If it is also a link or a button, give that a visible focus ring.',
    ].filter(Boolean).join(' ');
  },

  checks(s, t) {
    if (isPicture(s)) return [hasStatus(s) ? contrastWarning('The status dot', statusColour(s.status, t), t.background, 3) : null];
    return [
      isIcon(s) || !initials(s.name)
        ? contrastWarning('The icon', s.foreground, s.background, 3)
        : contrastWarning('The initials', s.foreground, s.background),
      hasStatus(s) ? contrastWarning('The status dot', statusColour(s.status, t), t.background, 3) : null,
    ];
  },
};
