import EmptyListView from '../view/empty-list-view.js';
import FilterView from '../view/filter-view.js';
import SortView from '../view/sort-view.js';
import PointsListView from '../view/points-list-view.js';
import PointPresenter from './point-presenter.js';
import {render} from '../framework/render.js';
import {generateFilters} from '../utils/filter.js';
import {
  SortType,
  sortByDay,
  sortByTime,
  sortByPrice
} from '../utils/sort.js';

export default class MainPresenter {
  #container = null;
  #pointsModel = null;
  #pointsListComponent = new PointsListView();
  #pointPresenters = new Map();
  #currentSortType = SortType.DAY;

  constructor({container, pointsModel}) {
    this.#container = container;
    this.#pointsModel = pointsModel;
  }

  init() {
    const filtersContainer = document.querySelector(
      '.trip-controls__filters'
    );

    const points = this.#pointsModel.points;
    const filters = generateFilters(points);

    render(new FilterView({filters}), filtersContainer);

    if (points.length === 0) {
      render(new EmptyListView(), this.#container);
      return;
    }

    this.#renderSort();

    render(this.#pointsListComponent, this.#container);

    this.#renderPoints();
  }

  #renderSort() {
    render(new SortView({
      currentSortType: this.#currentSortType,
      onSortTypeChange: this.#sortTypeChangeHandler
    }), this.#container);
  }

  #getSortedPoints() {
    const points = [...this.#pointsModel.points];

    switch (this.#currentSortType) {
      case SortType.TIME:
        return points.sort(sortByTime);

      case SortType.PRICE:
        return points.sort(sortByPrice);

      default:
        return points.sort(sortByDay);
    }
  }

  #renderPoints() {
    this.#getSortedPoints().forEach((point) => {
      this.#renderPoint(point);
    });
  }

  #clearPoints() {
    this.#pointPresenters.forEach((presenter) => {
      presenter.destroy();
    });

    this.#pointPresenters.clear();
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

  #sortTypeChangeHandler = (sortType) => {
    if (this.#currentSortType === sortType) {
      return;
    }

    this.#currentSortType = sortType;

    this.#clearPoints();
    this.#renderPoints();
  };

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
