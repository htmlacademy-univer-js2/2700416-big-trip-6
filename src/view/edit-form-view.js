import AbstractView from '../framework/view/abstract-view.js';
import {
  formatFormDate,
  capitalize,
  escapeHtml
} from '../utils.js';

const EVENT_TYPES = [
  'taxi',
  'bus',
  'train',
  'ship',
  'drive',
  'flight',
  'check-in',
  'sightseeing',
  'restaurant'
];

const EMPTY_POINT = {
  type: 'flight',
  'base_price': 0,
  'date_from': null,
  'date_to': null,
  destination: null,
  offers: [],
  'is_favorite': false
};

function createTypesTemplate(currentType, formId) {
  return EVENT_TYPES.map((type) => `
    <div class="event__type-item">
      <input
        id="event-type-${type}-${formId}"
        class="event__type-input visually-hidden"
        type="radio"
        name="event-type"
        value="${type}"
        ${type === currentType ? 'checked' : ''}>

      <label
        class="event__type-label event__type-label--${type}"
        for="event-type-${type}-${formId}">
        ${capitalize(type)}
      </label>
    </div>
  `).join('');
}

function createDestinationsTemplate(destinations) {
  return destinations.map((destination) => `
    <option value="${escapeHtml(destination.name)}"></option>
  `).join('');
}

function createOffersTemplate(offers, selectedOffers, formId) {
  if (!offers.length) {
    return '';
  }

  return `
    <section class="event__section event__section--offers">
      <h3 class="event__section-title event__section-title--offers">
        Offers
      </h3>

      <div class="event__available-offers">
        ${offers.map((offer, index) => `
          <div class="event__offer-selector">
            <input
              class="event__offer-checkbox visually-hidden"
              id="event-offer-${formId}-${index}"
              type="checkbox"
              name="event-offer"
              value="${escapeHtml(offer.id)}"
              ${selectedOffers.includes(offer.id) ? 'checked' : ''}>

            <label
              class="event__offer-label"
              for="event-offer-${formId}-${index}">
              <span class="event__offer-title">
                ${escapeHtml(offer.title)}
              </span>
              &plus;&euro;&nbsp;
              <span class="event__offer-price">
                ${offer.price}
              </span>
            </label>
          </div>
        `).join('')}
      </div>
    </section>
  `;
}

function createDestinationTemplate(destination) {
  if (!destination) {
    return '';
  }

  const {description, pictures = []} = destination;

  if (!description && !pictures.length) {
    return '';
  }

  return `
    <section class="event__section event__section--destination">
      <h3 class="event__section-title event__section-title--destination">
        Destination
      </h3>

      ${description ? `
        <p class="event__destination-description">
          ${escapeHtml(description)}
        </p>
      ` : ''}

      ${pictures.length ? `
        <div class="event__photos-container">
          <div class="event__photos-tape">
            ${pictures.map((picture) => `
              <img
                class="event__photo"
                src="${escapeHtml(picture.src)}"
                alt="${escapeHtml(picture.description)}">
            `).join('')}
          </div>
        </div>
      ` : ''}
    </section>
  `;
}

function createEditFormTemplate({
  point,
  destinations,
  offers,
  isNew
}) {
  const {
    type,
    base_price: basePrice,
    date_from: dateFrom,
    date_to: dateTo,
    destination: destinationId,
    offers: selectedOffers
  } = point;

  const formId = isNew ? 'new' : 'edit';

  const destination = destinations.find(
    (item) => item.id === destinationId
  );

  const offersTemplate = createOffersTemplate(
    offers,
    selectedOffers,
    formId
  );

  const destinationTemplate = createDestinationTemplate(
    destination
  );

  return `
    <li class="trip-events__item">
      <form class="event event--edit" action="#" method="post">
        <header class="event__header">

          <div class="event__type-wrapper">
            <label
              class="event__type event__type-btn"
              for="event-type-toggle-${formId}">
              <span class="visually-hidden">Choose event type</span>
              <img
                class="event__type-icon"
                width="17"
                height="17"
                src="img/icons/${escapeHtml(type)}.png"
                alt="Event type icon">
            </label>

            <input
              class="event__type-toggle visually-hidden"
              id="event-type-toggle-${formId}"
              type="checkbox">

            <div class="event__type-list">
              <fieldset class="event__type-group">
                <legend class="visually-hidden">Event type</legend>
                ${createTypesTemplate(type, formId)}
              </fieldset>
            </div>
          </div>

          <div class="event__field-group event__field-group--destination">
            <label
              class="event__label event__type-output"
              for="event-destination-${formId}">
              ${capitalize(type)}
            </label>

            <input
              class="event__input event__input--destination"
              id="event-destination-${formId}"
              type="text"
              name="event-destination"
              value="${escapeHtml(destination?.name)}"
              list="destination-list-${formId}">

            <datalist id="destination-list-${formId}">
              ${createDestinationsTemplate(destinations)}
            </datalist>
          </div>

          <div class="event__field-group event__field-group--time">
            <label
              class="visually-hidden"
              for="event-start-time-${formId}">
              From
            </label>

            <input
              class="event__input event__input--time"
              id="event-start-time-${formId}"
              type="text"
              name="event-start-time"
              value="${formatFormDate(dateFrom)}">

            &mdash;

            <label
              class="visually-hidden"
              for="event-end-time-${formId}">
              To
            </label>

            <input
              class="event__input event__input--time"
              id="event-end-time-${formId}"
              type="text"
              name="event-end-time"
              value="${formatFormDate(dateTo)}">
          </div>

          <div class="event__field-group event__field-group--price">
            <label
              class="event__label"
              for="event-price-${formId}">
              <span class="visually-hidden">Price</span>
              &euro;
            </label>

            <input
              class="event__input event__input--price"
              id="event-price-${formId}"
              type="text"
              name="event-price"
              value="${basePrice}">
          </div>

          <button class="event__save-btn btn btn--blue" type="submit">
            Save
          </button>

          <button class="event__reset-btn" type="reset">
            ${isNew ? 'Cancel' : 'Delete'}
          </button>

          ${isNew ? '' : `
            <button class="event__rollup-btn" type="button">
              <span class="visually-hidden">Close event</span>
            </button>
          `}
        </header>

        ${offersTemplate || destinationTemplate ? `
          <section class="event__details">
            ${offersTemplate}
            ${destinationTemplate}
          </section>
        ` : ''}
      </form>
    </li>
  `;
}

export default class EditFormView extends AbstractView {
  #point = null;
  #destinations = [];
  #offers = [];
  #isNew = false;
  #handleFormSubmit = null;
  #handleCloseClick = null;

  constructor({
    point = EMPTY_POINT,
    destinations = [],
    offers = [],
    isNew = false,
    onFormSubmit,
    onCloseClick
  } = {}) {
    super();

    this.#point = point;
    this.#destinations = destinations;
    this.#offers = offers;
    this.#isNew = isNew;
    this.#handleFormSubmit = onFormSubmit;
    this.#handleCloseClick = onCloseClick;

    this.element
      .querySelector('form')
      .addEventListener('submit', this.#formSubmitHandler);

    this.element
      .querySelector('.event__rollup-btn')
      ?.addEventListener('click', this.#closeClickHandler);
  }

  get template() {
    return createEditFormTemplate({
      point: this.#point,
      destinations: this.#destinations,
      offers: this.#offers,
      isNew: this.#isNew
    });
  }

  #formSubmitHandler = (evt) => {
    evt.preventDefault();
    this.#handleFormSubmit?.();
  };

  #closeClickHandler = (evt) => {
    evt.preventDefault();
    this.#handleCloseClick?.();
  };
}
