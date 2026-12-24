import AbstractView from '../framework/view/abstract-view.js';

function createNewEventButtonTemplate() {
  return `
    <button
      class="trip-main__event-add-btn btn btn--big btn--yellow"
      type="button">
      New event
    </button>
  `;
}

export default class NewEventButtonView extends AbstractView {
  #handleClick = null;

  constructor({onClick}) {
    super();

    this.#handleClick = onClick;

    this.element.addEventListener(
      'click',
      this.#clickHandler
    );
  }

  get template() {
    return createNewEventButtonTemplate();
  }

  get disabled() {
    return this.element.disabled;
  }

  set disabled(value) {
    this.element.disabled = value;
  }

  #clickHandler = () => {
    this.#handleClick();
  };
}
