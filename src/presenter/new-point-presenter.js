import CreateFormView from '../view/create-form-view.js';
import {render, remove, RenderPosition} from '../framework/render.js';
import {UserAction, UpdateType} from '../const.js';

export default class NewPointPresenter {
  #container = null;
  #pointsModel = null;
  #handleDataChange = null;
  #handleDestroy = null;
  #formComponent = null;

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

    document.removeEventListener(
      'keydown',
      this.#escKeyDownHandler
    );

    this.#handleDestroy();
  }

  #formSubmitHandler = (point) => {
    this.#handleDataChange(
      UserAction.ADD_POINT,
      UpdateType.MINOR,
      {
        ...point,
        id: crypto.randomUUID()
      }
    );
  };

  #closeClickHandler = () => {
    this.destroy();
  };

  #escKeyDownHandler = (evt) => {
    if (evt.key === 'Escape') {
      evt.preventDefault();
      this.destroy();
    }
  };
}
