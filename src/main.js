import './tokens.css';
import './base.css';
import './app.css';
import { showNotFoundIfUnknownPath } from './not-found.js';
import { initDock } from './dock.js';
import { initBackdrop } from './backdrop.js';
import { initGallery } from './gallery/gallery.js';

initDock();
initBackdrop();

if (!showNotFoundIfUnknownPath()) {
  initGallery();
}
