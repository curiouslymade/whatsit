// Code block: the Copy button copies the code, then says "Copied" for 2 seconds.
export function setup(root = document) {
  for (const block of root.querySelectorAll('.code-block')) {
    const button = block.querySelector('.code-block__copy');
    const status = block.querySelector('.code-block__status');
    if (!button) continue;
    let timer = 0;

    // Each line is its own block, so join the lines with line breaks.
    const codeText = () => {
      const lines = [...block.querySelectorAll('.code-block__line')];
      return lines.length ? lines.map((line) => line.textContent).join('\n') : block.querySelector('code').textContent;
    };

    const tell = (buttonText, message) => {
      button.textContent = buttonText;
      if (status) status.textContent = message;
      clearTimeout(timer);
      timer = setTimeout(() => {
        button.textContent = 'Copy';
        if (status) status.textContent = '';
      }, 2000);
    };

    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(codeText());
        tell('Copied', 'Code copied');
      } catch {
        tell('Copy', 'Copy failed. Select the code and copy it.');
      }
    });
  }
}
