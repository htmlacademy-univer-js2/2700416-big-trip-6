import EditFormView from '../view/edit-form-view.js';
import EmptyListView from '../view/empty-list-view.js';
import FilterView from '../view/filter-view.js';
import PointView from '../view/point-view.js';
import SortView from '../view/sort-view.js';
import {render, replace} from '../framework/render.js';
import {generateFilters} from '../utils/filter.js';

export default class MainPresenter {
  #container = null;
  #pointsModel = null;
  #pointsContainer = null;
  #closeActiveForm = null;

  constructor({container, pointsModel}) {
    this.#container = container;
    this.#pointsModel = pointsModel;
  }

  init() {
    const filtersContainer = document.querySelector(
      '.trip-controls__filters'
    );

    const points = [...this.#pointsModel.points].sort(
      (first, second) =>
        new Date(first.date_from) - new Date(second.date_from)
    );

    const filters = generateFilters(points);

    render(new FilterView({filters}), filtersContainer);

    if (points.length === 0) {
      render(new EmptyListView(), this.#container);
      return;
    }

    render(new SortView(), this.#container);

    this.#pointsContainer = document.createElement('ul');
    this.#pointsContainer.className = 'trip-events__list';
    this.#container.append(this.#pointsContainer);

    points.forEach((point) => {
      this.#renderPoint(point);
    });
  }

  #renderPoint(point) {
    const destination = this.#pointsModel.getDestinationsById(point.destination);
    const offers = this.#pointsModel.getOffersById(point.offers, point.type);
    const destinations = this.#pointsModel.destinations;

    let pointComponent = null;
    let editFormComponent = null;
    let escKeyDownHandler = null;

    const replaceFormToPoint = () => {
      if (!editFormComponent) {
        return;
      }

      replace(pointComponent, editFormComponent);
      editFormComponent = null;
      this.#closeActiveForm = null;

      document.removeEventListener('keydown', escKeyDownHandler);
    };

    escKeyDownHandler = (evt) => {
      if (evt.key === 'Escape') {
        evt.preventDefault();
        replaceFormToPoint();
      }
    };

    const replacePointToForm = () => {
      this.#closeActiveForm?.();

      editFormComponent = new EditFormView({
        point,
        destinations,
        offers: this.#pointsModel.getOffersByType(point.type),
        onFormSubmit: replaceFormToPoint,
        onCloseClick: replaceFormToPoint
      });

      replace(editFormComponent, pointComponent);

      this.#closeActiveForm = replaceFormToPoint;

      document.addEventListener('keydown', escKeyDownHandler);
    };

    pointComponent = new PointView({
      point,
      destination,
      offers,
      onEditClick: replacePointToForm
    });

    render(pointComponent, this.#pointsContainer);
  }
}
