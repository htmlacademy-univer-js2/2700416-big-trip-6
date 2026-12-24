import AbstractStatefulView from '../framework/view/abstract-stateful-view.js';
import flatpickr from 'flatpickr';
import {
  formatFormDate,
  capitalize,
  escapeHtml
} from '../utils.js';
import 'flatpickr/dist/flatpickr.min.css';

const DATE_PICKER_OPTIONS = {
  enableTime: true,
  dateFormat: 'd/m/y H:i',
  'time_24hr': true,
  disableMobile: true
};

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
        ${escapeHtml(capitalize(type))}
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
  isNew,
  startDateInput,
  endDateInput,
  priceInput,
  destinationInput
}) {
  const {
    type,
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
              ${escapeHtml(capitalize(type))}
            </label>

            <input
              class="event__input event__input--destination"
              id="event-destination-${formId}"
              type="text"
              name="event-destination"
              value="${escapeHtml(destinationInput)}"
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
              value="${escapeHtml(startDateInput)}">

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
              value="${escapeHtml(endDateInput)}">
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
              inputmode="numeric"
              pattern="[0-9]+"
              required
              value="${escapeHtml(priceInput)}">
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

export default class EditFormView extends AbstractStatefulView {
  #destinations = [];
  #offers = [];
  #isNew = false;
  #handleFormSubmit = null;
  #handleCloseClick = null;
  #handleDeleteClick = null;
  #startDatePicker = null;
  #endDatePicker = null;

  constructor({
    point = EMPTY_POINT,
    destinations = [],
    offers = [],
    isNew = false,
    onFormSubmit,
    onCloseClick,
    onDeleteClick
  } = {}) {
    super();

    this.#destinations = destinations;
    this.#offers = offers;
    this.#isNew = isNew;
    this.#handleFormSubmit = onFormSubmit;
    this.#handleCloseClick = onCloseClick;
    this.#handleDeleteClick = onDeleteClick;

    const destination = this.#destinations.find(
      (item) => item.id === point.destination
    );

    this._setState({
      point,
      startDateInput: formatFormDate(point.date_from),
      endDateInput: formatFormDate(point.date_to),
      priceInput: String(point.base_price),
      destinationInput: destination?.name ?? ''
    });

    this._restoreHandlers();
  }

  get template() {
    const {point} = this._state;

    const availableOffers = this.#offers.find(
      (item) => item.type === point.type
    )?.offers ?? [];

    return createEditFormTemplate({
      ...this._state,
      destinations: this.#destinations,
      offers: availableOffers,
      isNew: this.#isNew
    });
  }

  removeElement() {
    this.#startDatePicker?.destroy();
    this.#endDatePicker?.destroy();

    this.#startDatePicker = null;
    this.#endDatePicker = null;

    super.removeElement();
  }

  _restoreHandlers() {
    this.element
      .querySelector('form')
      .addEventListener('submit', this.#formSubmitHandler);

    this.element
      .querySelector('.event__rollup-btn')
      ?.addEventListener('click', this.#closeClickHandler);

    this.element
      .querySelector('.event__reset-btn')
      .addEventListener('click', this.#resetClickHandler);

    this.element
      .querySelector('.event__type-group')
      .addEventListener('change', this.#typeChangeHandler);

    this.element
      .querySelector('.event__input--destination')
      .addEventListener('change', this.#destinationChangeHandler);

    this.element
      .querySelector('.event__input--destination')
      .addEventListener('input', this.#destinationInputHandler);

    this.element
      .querySelector('.event__available-offers')
      ?.addEventListener('change', this.#offerChangeHandler);

    this.element
      .querySelector('.event__input--price')
      .addEventListener('input', this.#priceInputHandler);

    this.#setDatePickers();
  }

  #setDatePickers() {
    const {point} = this._state;

    this.#startDatePicker = flatpickr(
      this.element.querySelector('[name="event-start-time"]'),
      {
        ...DATE_PICKER_OPTIONS,
        defaultDate: point.date_from
          ? new Date(point.date_from)
          : undefined,
        maxDate: point.date_to
          ? new Date(point.date_to)
          : undefined,
        onChange: this.#startDateChangeHandler
      }
    );

    this.#endDatePicker = flatpickr(
      this.element.querySelector('[name="event-end-time"]'),
      {
        ...DATE_PICKER_OPTIONS,
        defaultDate: point.date_to
          ? new Date(point.date_to)
          : undefined,
        minDate: point.date_from
          ? new Date(point.date_from)
          : undefined,
        onChange: this.#endDateChangeHandler
      }
    );
  }

  #typeChangeHandler = (evt) => {
    this.updateElement({
      point: {
        ...this._state.point,
        type: evt.target.value,
        offers: []
      }
    });
  };

  #destinationChangeHandler = (evt) => {
    const destination = this.#destinations.find(
      (item) => item.name === evt.target.value
    );

    if (!destination) {
      const currentDestination = this.#destinations.find(
        (item) => item.id === this._state.point.destination
      );

      this.updateElement({
        destinationInput: currentDestination?.name ?? ''
      });

      return;
    }

    this.updateElement({
      point: {
        ...this._state.point,
        destination: destination.id
      },
      destinationInput: destination.name
    });
  };

  #destinationInputHandler = (evt) => {
    this._setState({
      destinationInput: evt.target.value
    });
  };

  #offerChangeHandler = (evt) => {
    const {value, checked} = evt.target;
    const selectedOffers = this._state.point.offers;

    const offers = checked
      ? [...selectedOffers, value]
      : selectedOffers.filter((id) => id !== value);

    this._setState({
      point: {
        ...this._state.point,
        offers
      }
    });
  };

  #startDateChangeHandler = ([selectedDate], dateString) => {
    if (!selectedDate) {
      return;
    }

    this._setState({
      point: {
        ...this._state.point,
        'date_from': selectedDate.toISOString()
      },
      startDateInput: dateString
    });

    this.#endDatePicker.set('minDate', selectedDate);
  };

  #endDateChangeHandler = ([selectedDate], dateString) => {
    if (!selectedDate) {
      return;
    }

    this._setState({
      point: {
        ...this._state.point,
        'date_to': selectedDate.toISOString()
      },
      endDateInput: dateString
    });

    this.#startDatePicker.set('maxDate', selectedDate);
  };

  #priceInputHandler = (evt) => {
    const value = evt.target.value.replace(/\D/g, '');

    evt.target.value = value;

    this._setState({
      priceInput: value
    });
  };

  #formSubmitHandler = (evt) => {
    evt.preventDefault();

    const {point, priceInput, destinationInput} = this._state;
    const price = Number(priceInput);

    const destination = this.#destinations.find(
      (item) => item.name === destinationInput
    );

    if (
      !destination ||
      !Number.isSafeInteger(price) ||
      price <= 0 ||
      !point.date_from ||
      !point.date_to ||
      new Date(point.date_from) > new Date(point.date_to)
    ) {
      this.shake();
      return;
    }

    this.#handleFormSubmit?.({
      ...point,
      destination: destination.id,
      'base_price': price
    });
  };

  #resetClickHandler = (evt) => {
    evt.preventDefault();

    if (this.#isNew) {
      this.#handleCloseClick?.();
      return;
    }

    this.#handleDeleteClick?.(this._state.point);
  };

  #closeClickHandler = (evt) => {
    evt.preventDefault();
    this.#handleCloseClick?.();
  };
}
