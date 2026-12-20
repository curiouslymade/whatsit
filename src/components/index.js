// The list of components. Each file in groups/ lists the components of one part of the list, so
// several people can add components at the same time without changing the same file.
// The page shows the groups in the order of GROUPS.
import actions from './groups/actions.js';
import inputs from './groups/inputs.js';
import inputsB from './groups/inputs-b.js';
import selection from './groups/selection.js';
import navigation from './groups/navigation.js';
import navigationB from './groups/navigation-b.js';
import contentA from './groups/content-a.js';
import contentB from './groups/content-b.js';
import feedback from './groups/feedback.js';
import overlays from './groups/overlays.js';

export const GROUPS = ['Actions', 'Inputs', 'Selection', 'Navigation', 'Content', 'Feedback', 'Overlays'];

const ALL = [...actions, ...inputs, ...inputsB, ...selection, ...navigation, ...navigationB, ...contentA, ...contentB, ...feedback, ...overlays];

export const COMPONENTS = GROUPS.flatMap((g) => ALL.filter((c) => c.group === g));
