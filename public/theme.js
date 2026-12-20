// Sets the theme before the page draws, so it does not flash the wrong colours.
// The page loads this file in <head> without "defer". It is a file, not an inline script,
// so the Content Security Policy can stay at script-src 'self'.
// "day" or "night" comes from the reader's choice (localStorage "theme"). The page starts in "day".
(function () {
  var theme = null;
  try { theme = localStorage.getItem('theme'); } catch (e) { /* storage blocked */ }
  if (theme !== 'day' && theme !== 'night') theme = 'day';
  document.documentElement.setAttribute('data-theme', theme);
  // The list on the left can be folded. Set it now too, so the page does not jump.
  var side = null;
  try { side = localStorage.getItem('sidebar'); } catch (e) { /* storage blocked */ }
  if (side === 'folded') document.documentElement.setAttribute('data-sidebar', 'folded');
})();
