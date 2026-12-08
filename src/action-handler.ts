import { noChange } from 'lit';
import { AttributePart, directive, Directive, DirectiveParameters } from 'lit/directive.js';
import { fireEvent } from './utils';

export interface ActionHandlerOptions {
  hasHold?: boolean;
  hasDoubleClick?: boolean;
  disabled?: boolean;
}

export type ActionType = 'tap' | 'hold' | 'double_tap';

const HOLD_TIME = 500;
const DOUBLE_CLICK_TIME = 250;
// How far a pointer may travel before a press counts as a scroll or drag.
const MOVE_TOLERANCE = 10;

interface Binding {
  options: ActionHandlerOptions;
}

const bindings = new WeakMap<HTMLElement, Binding>();

/**
 * Turns pointer and keyboard input on an element into `action` events with
 * `detail.action` set to `tap`, `hold` or `double_tap`.
 */
function bind(element: HTMLElement, options: ActionHandlerOptions): void {
  const existing = bindings.get(element);
  if (existing) {
    existing.options = options;
    return;
  }

  const binding: Binding = { options };
  bindings.set(element, binding);

  let holdTimer: number | undefined;
  let held = false;
  let startX = 0;
  let startY = 0;
  let clickTimer: number | undefined;

  const cancelHold = () => {
    if (holdTimer !== undefined) {
      window.clearTimeout(holdTimer);
      holdTimer = undefined;
    }
  };
  const emit = (action: ActionType) => fireEvent(element, 'action', { action });

  element.addEventListener('pointerdown', (ev: PointerEvent) => {
    held = false;
    cancelHold();
    if (binding.options.disabled || !binding.options.hasHold || ev.button > 0) return;
    startX = ev.clientX;
    startY = ev.clientY;
    holdTimer = window.setTimeout(() => {
      holdTimer = undefined;
      held = true;
      emit('hold');
    }, HOLD_TIME);
  });

  element.addEventListener('pointermove', (ev: PointerEvent) => {
    if (holdTimer === undefined) return;
    if (Math.hypot(ev.clientX - startX, ev.clientY - startY) > MOVE_TOLERANCE) cancelHold();
  });

  for (const type of ['pointerup', 'pointercancel', 'pointerleave']) {
    element.addEventListener(type, cancelHold);
  }

  // A touch long-press would otherwise open the browser's context menu.
  element.addEventListener('contextmenu', (ev) => {
    if (held || holdTimer !== undefined) ev.preventDefault();
  });

  element.addEventListener('click', () => {
    if (binding.options.disabled) return;
    if (held) {
      held = false;
      return;
    }
    if (!binding.options.hasDoubleClick) {
      emit('tap');
      return;
    }
    if (clickTimer !== undefined) {
      window.clearTimeout(clickTimer);
      clickTimer = undefined;
      emit('double_tap');
    } else {
      clickTimer = window.setTimeout(() => {
        clickTimer = undefined;
        emit('tap');
      }, DOUBLE_CLICK_TIME);
    }
  });

  element.addEventListener('keydown', (ev: KeyboardEvent) => {
    if (binding.options.disabled || (ev.key !== 'Enter' && ev.key !== ' ')) return;
    ev.preventDefault();
    emit('tap');
  });
}

class ActionHandlerDirective extends Directive {
  update(part: AttributePart, [options]: DirectiveParameters<this>) {
    bind(part.element as HTMLElement, options ?? {});
    return noChange;
  }

  render(_options?: ActionHandlerOptions) {
    return noChange;
  }
}

export const actionHandler = directive(ActionHandlerDirective);
