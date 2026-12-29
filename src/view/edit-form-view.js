import AbstractStatefulView from '../framework/view/abstract-stateful-view.js';
import flatpickr from 'flatpickr';
import {formatFormDate} from '../utils.js';
import {createEditFormTemplate} from './edit-form-template.js';
import 'flatpickr/dist/flatpickr.min.css';

const DATE_PICKER_OPTIONS = {
  enableTime: true,
  dateFormat: 'd/m/y H:i',
  'time_24hr': true,
  disableMobile: true
};

const EMPTY_POINT = {
  type: 'flight',
  basePrice: 0,
  dateFrom: null,
  dateTo: null,
  destination: null,
  offers: [],
  isFavorite: false
};

export default class EditFormView extends AbstractStatefulView {
  #destinations = [];
  #offers = [];
  #isNew = false;
  #handleFormSubmit = null;
  #handleCloseClick = null;
  #handleDeleteClick = null;
  #startDatePicker = null;
  #endDatePicker = null;
  #isRequestPending = false;
  #saveButtonElement = null;
  #resetButtonElement = null;
  #inputElements = [];
  #buttonElements = [];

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
      startDateInput: formatFormDate(point.dateFrom),
      endDateInput: formatFormDate(point.dateTo),
      priceInput: String(point.basePrice),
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

    this.#saveButtonElement = null;
    this.#resetButtonElement = null;
    this.#inputElements = [];
    this.#buttonElements = [];

    super.removeElement();
  }

  _restoreHandlers() {
    const formElement = this.element.querySelector('form');

    const destinationInputElement = this.element.querySelector(
      '.event__input--destination'
    );

    this.#saveButtonElement = this.element.querySelector(
      '.event__save-btn'
    );

    this.#resetButtonElement = this.element.querySelector(
      '.event__reset-btn'
    );

    formElement.addEventListener(
      'submit',
      this.#formSubmitHandler
    );

    this.element
      .querySelector('.event__rollup-btn')
      ?.addEventListener('click', this.#closeClickHandler);

    this.#resetButtonElement.addEventListener(
      'click',
      this.#resetClickHandler
    );

    this.element
      .querySelector('.event__type-group')
      .addEventListener('change', this.#typeChangeHandler);

    destinationInputElement.addEventListener(
      'change',
      this.#destinationChangeHandler
    );

    destinationInputElement.addEventListener(
      'input',
      this.#destinationInputHandler
    );

    this.element
      .querySelector('.event__available-offers')
      ?.addEventListener('change', this.#offerChangeHandler);

    this.element
      .querySelector('.event__input--price')
      .addEventListener('input', this.#priceInputHandler);

    this.#setDatePickers();

    this.#inputElements = this.element.querySelectorAll('input');
    this.#buttonElements = this.element.querySelectorAll('button');
  }

  setRequestState({isSaving = false, isDeleting = false} = {}) {
    this.#isRequestPending = isSaving || isDeleting;

    const resetButtonText = this.#isNew ? 'Cancel' : 'Delete';

    this.#saveButtonElement.textContent = isSaving
      ? 'Saving...'
      : 'Save';

    this.#resetButtonElement.textContent = isDeleting
      ? 'Deleting...'
      : resetButtonText;

    this.#inputElements.forEach((inputElement) => {
      inputElement.disabled = this.#isRequestPending;
    });

    this.#buttonElements.forEach((buttonElement) => {
      buttonElement.setAttribute(
        'aria-disabled',
        String(this.#isRequestPending)
      );
    });
  }

  #setDatePickers() {
    const {point} = this._state;

    this.#startDatePicker = flatpickr(
      this.element.querySelector('[name="event-start-time"]'),
      {
        ...DATE_PICKER_OPTIONS,
        defaultDate: point.dateFrom
          ? new Date(point.dateFrom)
          : undefined,
        maxDate: point.dateTo
          ? new Date(point.dateTo)
          : undefined,
        onChange: this.#startDateChangeHandler
      }
    );

    this.#endDatePicker = flatpickr(
      this.element.querySelector('[name="event-end-time"]'),
      {
        ...DATE_PICKER_OPTIONS,
        defaultDate: point.dateTo
          ? new Date(point.dateTo)
          : undefined,
        minDate: point.dateFrom
          ? new Date(point.dateFrom)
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
        dateFrom: selectedDate.toISOString()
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
        dateTo: selectedDate.toISOString()
      },
      endDateInput: dateString
    });

    this.#startDatePicker.set('maxDate', selectedDate);
  };

  #priceInputHandler = (evt) => {
    const value = evt.target.value.replace(/\D/g, '');

    if (evt.target.value !== value) {
      evt.target.value = value;
    }

    this._setState({
      priceInput: value
    });
  };

  #formSubmitHandler = (evt) => {
    evt.preventDefault();

    if (this.#isRequestPending) {
      return;
    }

    const {point, priceInput, destinationInput} = this._state;
    const price = Number(priceInput);

    const destination = this.#destinations.find(
      (item) => item.name === destinationInput
    );

    if (
      !destination ||
      !Number.isSafeInteger(price) ||
      price <= 0 ||
      !point.dateFrom ||
      !point.dateTo ||
      new Date(point.dateFrom) > new Date(point.dateTo)
    ) {
      this.shake();
      return;
    }

    this.#handleFormSubmit?.({
      ...point,
      destination: destination.id,
      basePrice: price
    });
  };

  #resetClickHandler = (evt) => {
    evt.preventDefault();

    if (this.#isRequestPending) {
      return;
    }

    if (this.#isNew) {
      this.#handleCloseClick?.();
      return;
    }

    this.#handleDeleteClick?.(this._state.point);
  };

  #closeClickHandler = (evt) => {
    evt.preventDefault();

    if (this.#isRequestPending) {
      return;
    }

    this.#handleCloseClick?.();
  };
}
