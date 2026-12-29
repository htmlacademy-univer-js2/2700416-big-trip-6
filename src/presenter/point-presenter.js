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
  #isRequestPending = false;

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
    this.#isRequestPending = false;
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
    this.#isRequestPending = false;
  }

  setSaving() {
    this.#isRequestPending = true;

    this.#editFormComponent?.setRequestState({
      isSaving: true
    });
  }

  setDeleting() {
    this.#isRequestPending = true;

    this.#editFormComponent?.setRequestState({
      isDeleting: true
    });
  }

  setAborting() {
    this.#isRequestPending = false;

    if (this.#editFormComponent !== null) {
      this.#editFormComponent.setRequestState();
      this.#editFormComponent.shake();
      return;
    }

    this.#pointComponent?.shake();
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
    if (!this.#isRequestPending) {
      this.#replacePointToForm();
    }
  };

  #favoriteClickHandler = () => {
    if (this.#isRequestPending) {
      return;
    }

    this.#handleDataChange(
      UserAction.UPDATE_POINT,
      UpdateType.PATCH,
      {
        ...this.#point,
        isFavorite: !this.#point.isFavorite
      }
    );
  };

  #formSubmitHandler = (updatedPoint) => {
    if (this.#isRequestPending) {
      return;
    }

    this.#handleDataChange(
      UserAction.UPDATE_POINT,
      UpdateType.MINOR,
      updatedPoint
    );
  };

  #deleteClickHandler = () => {
    if (this.#isRequestPending) {
      return;
    }

    this.#handleDataChange(
      UserAction.DELETE_POINT,
      UpdateType.MINOR,
      this.#point
    );
  };

  #closeClickHandler = () => {
    if (!this.#isRequestPending) {
      this.#replaceFormToPoint();
    }
  };

  #escKeyDownHandler = (evt) => {
    if (evt.key === 'Escape' && !this.#isRequestPending) {
      evt.preventDefault();
      this.#replaceFormToPoint();
    }
  };
}
