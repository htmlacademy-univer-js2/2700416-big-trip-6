import CreateFormView from '../view/create-form-view.js';
import {render, remove, RenderPosition} from '../framework/render.js';
import {UserAction, UpdateType} from '../const.js';

export default class NewPointPresenter {
  #container = null;
  #pointsModel = null;
  #handleDataChange = null;
  #handleDestroy = null;
  #formComponent = null;
  #isRequestPending = false;

  constructor({
    container,
    pointsModel,
    onDataChange,
    onDestroy
  }) {
    this.#container = container;
    this.#pointsModel = pointsModel;
    this.#handleDataChange = onDataChange;
    this.#handleDestroy = onDestroy;
  }

  get isActive() {
    return this.#formComponent !== null;
  }

  init() {
    if (this.isActive) {
      return;
    }

    this.#formComponent = new CreateFormView({
      destinations: this.#pointsModel.destinations,
      offers: this.#pointsModel.offers,
      onFormSubmit: this.#formSubmitHandler,
      onCloseClick: this.#closeClickHandler
    });

    render(
      this.#formComponent,
      this.#container.element,
      RenderPosition.AFTERBEGIN
    );

    document.addEventListener(
      'keydown',
      this.#escKeyDownHandler
    );
  }

  destroy() {
    if (!this.isActive) {
      return;
    }

    remove(this.#formComponent);
    this.#formComponent = null;
    this.#isRequestPending = false;

    document.removeEventListener(
      'keydown',
      this.#escKeyDownHandler
    );

    this.#handleDestroy();
  }

  setSaving() {
    this.#isRequestPending = true;

    this.#formComponent?.setRequestState({
      isSaving: true
    });
  }

  setAborting() {
    this.#isRequestPending = false;

    if (this.#formComponent !== null) {
      this.#formComponent.setRequestState();
      this.#formComponent.shake();
    }
  }

  #formSubmitHandler = (point) => {
    if (this.#isRequestPending) {
      return;
    }

    this.#handleDataChange(
      UserAction.ADD_POINT,
      UpdateType.MINOR,
      point
    );
  };

  #closeClickHandler = () => {
    if (!this.#isRequestPending) {
      this.destroy();
    }
  };

  #escKeyDownHandler = (evt) => {
    if (evt.key === 'Escape' && !this.#isRequestPending) {
      evt.preventDefault();
      this.destroy();
    }
  };
}
