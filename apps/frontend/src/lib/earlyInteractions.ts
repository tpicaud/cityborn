export const hydratedEventName: string = 'hydrated';

function replayEarlyInteractions(hydratedEvent: string): void {
  let clicked: { button: HTMLButtonElement; pulse: Animation } | undefined;

  const holdClick: (event: MouseEvent) => void = (event) => {
    const button: HTMLButtonElement | null =
      event.target instanceof Element ? event.target.closest('button') : null;
    if (!button) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    clicked?.pulse.cancel();
    const pulse: Animation = button.animate(
      { opacity: [1, 0.6] },
      { duration: 500, direction: 'alternate', iterations: Infinity },
    );
    clicked = { button, pulse };
  };

  const replayTyping: (input: HTMLInputElement) => void = (input) => {
    const typedValue: string = input.value;
    if (typedValue === input.defaultValue) return;
    input.value = input.defaultValue;
    input.setRangeText(typedValue, 0, input.value.length, 'end');
    input.dispatchEvent(new Event('input', { bubbles: true }));
  };

  document.addEventListener('click', holdClick, true);
  document.addEventListener(
    hydratedEvent,
    () => {
      document.removeEventListener('click', holdClick, true);
      document.querySelectorAll('input').forEach(replayTyping);
      clicked?.pulse.cancel();
      clicked?.button.click();
    },
    { once: true },
  );
}

export const earlyInteractionsScript: string = `(${replayEarlyInteractions.toString()})('${hydratedEventName}')`;
