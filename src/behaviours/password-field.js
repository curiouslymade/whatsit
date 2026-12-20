// Password field: the Show and Hide button, and the password strength meter.
export function setup(root = document) {
  for (const field of root.querySelectorAll('.password-field')) {
    const input = field.querySelector('input');
    const toggle = field.querySelector('.password-field__toggle');
    const meter = field.querySelector('.password-field__strength');

    // The button shows words ("Show" and "Hide") or two eye icons.
    const showIcon = toggle?.querySelector('.password-field__show');
    const hideIcon = toggle?.querySelector('.password-field__hide');
    if (hideIcon) hideIcon.style.display = 'none';

    toggle?.addEventListener('click', () => {
      const show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      if (showIcon && hideIcon) {
        showIcon.style.display = show ? 'none' : '';
        hideIcon.style.display = show ? '' : 'none';
      } else {
        toggle.textContent = show ? 'Hide' : 'Show';
      }
      toggle.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
    });

    meter && input.addEventListener('input', () => {
      const value = input.value;
      let score = 0;
      if (value.length >= 8) score += 1;
      if (value.length >= 12) score += 1;
      if (/[a-z]/.test(value) && /[A-Z]/.test(value)) score += 1;
      if (/\d/.test(value) && /[^A-Za-z0-9]/.test(value)) score += 1;
      if (value && score === 0) score = 1;
      meter.dataset.strength = String(score);
      const words = ['', 'Weak', 'Fair', 'Good', 'Strong'];
      meter.querySelector('.password-field__strength-text').textContent = score ? `Strength: ${words[score]}` : '';
    });
  }
}
