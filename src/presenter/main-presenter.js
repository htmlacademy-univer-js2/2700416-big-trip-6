import EmptyListView from '../view/empty-list-view.js';
import FilterView from '../view/filter-view.js';
import SortView from '../view/sort-view.js';
import PointsListView from '../view/points-list-view.js';
import PointPresenter from './point-presenter.js';
import {render} from '../framework/render.js';
import {generateFilters} from '../utils/filter.js';

export default class MainPresenter {
  #container = null;
  #pointsModel = null;
  #pointsListComponent = new PointsListView();
  #pointPresenters = new Map();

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
    render(this.#pointsListComponent, this.#container);

    points.forEach((point) => {
      this.#renderPoint(point);
    });
  }

  #renderPoint(point) {
    const pointPresenter = new PointPresenter({
      container: this.#pointsListComponent.element,
      pointsModel: this.#pointsModel,
      onDataChange: this.#dataChangeHandler,
      onModeChange: this.#modeChangeHandler
    });

    pointPresenter.init(point);

    this.#pointPresenters.set(point.id, pointPresenter);
  }

  #dataChangeHandler = (updatedPoint) => {
    this.#pointsModel.updatePoint(updatedPoint);

    this.#pointPresenters
      .get(updatedPoint.id)
      .init(updatedPoint);
  };

  #modeChangeHandler = () => {
    this.#pointPresenters.forEach((presenter) => {
      presenter.resetView();
    });
  };
}
