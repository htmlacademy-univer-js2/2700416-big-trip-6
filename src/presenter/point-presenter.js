import PointView from '../view/point-view.js';
import EditFormView from '../view/edit-form-view.js';
import {render, replace, remove} from '../framework/render.js';
import {UserAction, UpdateType} from '../const.js';

export default class PointPresenter {
  #container = null;
  #pointsModel = null;
  #point = null;
  #pointComponent = null;
  #editFormComponent = null;
  #handleDataChange = null;
  #handleModeChange = null;

  constructor({
    container,
    pointsModel,
    onDataChange,
    onModeChange
  }) {
    this.#container = container;
    this.#pointsModel = pointsModel;
    this.#handleDataChange = onDataChange;
    this.#handleModeChange = onModeChange;
  }

  init(point) {
    this.resetView();

    this.#point = point;

    const previousPointComponent = this.#pointComponent;

    this.#pointComponent = new PointView({
      point: this.#point,
      destination: this.#pointsModel.getDestinationsById(
        this.#point.destination
      ),
      offers: this.#pointsModel.getOffersById(
        this.#point.offers,
        this.#point.type
      ),
      onEditClick: this.#editClickHandler,
      onFavoriteClick: this.#favoriteClickHandler
    });

    if (previousPointComponent === null) {
      render(this.#pointComponent, this.#container);
      return;
    }

    replace(this.#pointComponent, previousPointComponent);
    remove(previousPointComponent);
  }

  resetView() {
    if (this.#editFormComponent !== null) {
      this.#replaceFormToPoint();
    }
  }

  destroy() {
    this.resetView();

    remove(this.#pointComponent);

    this.#pointComponent = null;
  }

  #replacePointToForm() {
    this.#handleModeChange();

    this.#editFormComponent = new EditFormView({
      point: this.#point,
      destinations: this.#pointsModel.destinations,
      offers: this.#pointsModel.offers,
      onFormSubmit: this.#formSubmitHandler,
      onCloseClick: this.#closeClickHandler,
      onDeleteClick: this.#deleteClickHandler
    });

    replace(this.#editFormComponent, this.#pointComponent);

    document.addEventListener(
      'keydown',
      this.#escKeyDownHandler
    );
  }

  #replaceFormToPoint() {
    replace(this.#pointComponent, this.#editFormComponent);

    remove(this.#editFormComponent);
    this.#editFormComponent = null;

    document.removeEventListener(
      'keydown',
      this.#escKeyDownHandler
    );
  }

  #editClickHandler = () => {
    this.#replacePointToForm();
  };

  #favoriteClickHandler = () => {
    this.#handleDataChange(
      UserAction.UPDATE_POINT,
      UpdateType.PATCH,
      {
        ...this.#point,
        'is_favorite': !this.#point.is_favorite
      }
    );
  };

  #formSubmitHandler = (updatedPoint) => {
    this.#handleDataChange(
      UserAction.UPDATE_POINT,
      UpdateType.MINOR,
      updatedPoint
    );
  };

  #deleteClickHandler = () => {
    this.#handleDataChange(
      UserAction.DELETE_POINT,
      UpdateType.MINOR,
      this.#point
    );
  };

  #closeClickHandler = () => {
    this.#replaceFormToPoint();
  };

  #escKeyDownHandler = (evt) => {
    if (evt.key === 'Escape') {
      evt.preventDefault();
      this.#replaceFormToPoint();
    }
  };
}
