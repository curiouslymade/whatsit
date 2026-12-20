// Colour picker: keeps the swatch, the hex code field and the preset swatches in step.
export function setup(root = document) {
  for (const picker of root.querySelectorAll('.colour-picker')) {
    const swatch = picker.querySelector('.colour-picker__swatch');
    const hex = picker.querySelector('.colour-picker__hex');
    const radios = [...picker.querySelectorAll('.colour-picker__radio')];
    if (!swatch) continue;

    // Choose the preset with the same colour, or no preset.
    function markPreset(value) {
      for (const radio of radios) radio.checked = radio.value.toLowerCase() === value;
    }

    // A full hex code: # and 6 digits. A code without # is accepted too.
    function readHex(text) {
      const code = text.trim().toLowerCase().replace(/^#?/, '#');
      return /^#[0-9a-f]{6}$/.test(code) ? code : null;
    }

    swatch.addEventListener('input', () => {
      const value = swatch.value.toLowerCase();
      if (hex) {
        hex.value = value;
        hex.removeAttribute('aria-invalid');
      }
      markPreset(value);
    });

    hex?.addEventListener('input', () => {
      const value = readHex(hex.value);
      if (value) {
        hex.removeAttribute('aria-invalid');
        swatch.value = value;
        markPreset(value);
      } else {
        hex.setAttribute('aria-invalid', 'true');
      }
    });

    // When the field loses focus, show the code in full, or go back to the colour of the swatch.
    hex?.addEventListener('change', () => {
      hex.value = readHex(hex.value) ?? swatch.value;
      hex.removeAttribute('aria-invalid');
    });

    for (const radio of radios) {
      radio.addEventListener('change', () => {
        if (!radio.checked) return;
        swatch.value = radio.value;
        if (hex) {
          hex.value = radio.value;
          hex.removeAttribute('aria-invalid');
        }
      });
    }
  }
}
