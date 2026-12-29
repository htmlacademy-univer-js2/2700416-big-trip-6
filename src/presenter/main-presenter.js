import EmptyListView from '../view/empty-list-view.js';
import LoadingView from '../view/loading-view.js';
import FailedLoadView from '../view/failed-load-view.js';
import SortView from '../view/sort-view.js';
import PointsListView from '../view/points-list-view.js';
import PointPresenter from './point-presenter.js';
import NewPointPresenter from './new-point-presenter.js';
import UiBlocker from '../framework/ui-blocker/ui-blocker.js';
import {render, remove} from '../framework/render.js';
import {FilterType, filter} from '../utils/filter.js';
import {UserAction, UpdateType} from '../const.js';
import {
  SortType,
  sortByDay,
  sortByTime,
  sortByPrice
} from '../utils/sort.js';

const TimeLimit = {
  LOWER_LIMIT: 1,
  UPPER_LIMIT: 300
};

export default class MainPresenter {
  #container = null;
  #pointsModel = null;
  #filterModel = null;
  #handleNewPointDestroy = null;
  #pointsListComponent = new PointsListView();
  #loadingComponent = new LoadingView();
  #sortComponent = null;
  #emptyListComponent = null;
  #newPointPresenter = null;
  #pointPresenters = new Map();
  #currentSortType = SortType.DAY;
  #isRequestPending = false;

  #uiBlocker = new UiBlocker({
    lowerLimit: TimeLimit.LOWER_LIMIT,
    upperLimit: TimeLimit.UPPER_LIMIT
  });

  constructor({
    container,
    pointsModel,
    filterModel,
    onNewPointDestroy
  }) {
    this.#container = container;
    this.#pointsModel = pointsModel;
    this.#filterModel = filterModel;
    this.#handleNewPointDestroy = onNewPointDestroy;

    this.#newPointPresenter = new NewPointPresenter({
      container: this.#pointsListComponent,
      pointsModel: this.#pointsModel,
      onDataChange: this.#dataChangeHandler,
      onDestroy: this.#newPointDestroyHandler
    });

    this.#pointsModel.addObserver(this.#modelEventHandler);
    this.#filterModel.addObserver(this.#modelEventHandler);
  }

  init() {
    render(this.#loadingComponent, this.#container);
  }

  createPoint() {
    if (this.#newPointPresenter.isActive) {
      return;
    }

    this.#currentSortType = SortType.DAY;

    this.#filterModel.setFilter(
      UpdateType.MAJOR,
      FilterType.EVERYTHING
    );

    if (this.#emptyListComponent !== null) {
      remove(this.#emptyListComponent);
      this.#emptyListComponent = null;

      render(this.#pointsListComponent, this.#container);
    }

    this.#newPointPresenter.init();
  }

  #renderSort() {
    this.#sortComponent = new SortView({
      currentSortType: this.#currentSortType,
      onSortTypeChange: this.#sortTypeChangeHandler
    });

    render(this.#sortComponent, this.#container);
  }

  #getSortedPoints() {
    const filterType = this.#filterModel.filter;
    const points = [
      ...filter[filterType](this.#pointsModel.points)
    ];

    switch (this.#currentSortType) {
      case SortType.TIME:
        return points.sort(sortByTime);

      case SortType.PRICE:
        return points.sort(sortByPrice);

      default:
        return points.sort(sortByDay);
    }
  }

  #renderRoute() {
    const points = this.#getSortedPoints();

    if (points.length === 0) {
      this.#emptyListComponent = new EmptyListView({
        filterType: this.#filterModel.filter
      });

      render(this.#emptyListComponent, this.#container);
      return;
    }

    this.#renderSort();

    render(this.#pointsListComponent, this.#container);

    points.forEach((point) => {
      this.#renderPoint(point);
    });
  }

  #clearPoints() {
    this.#pointPresenters.forEach((presenter) => {
      presenter.destroy();
    });

    this.#pointPresenters.clear();
  }

  #clearRoute() {
    this.#newPointPresenter.destroy();

    this.#clearPoints();

    remove(this.#sortComponent);
    remove(this.#emptyListComponent);
    remove(this.#pointsListComponent);

    this.#sortComponent = null;
    this.#emptyListComponent = null;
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

    this.#clearRoute();
    this.#renderRoute();
  };

  #dataChangeHandler = async (actionType, updateType, point) => {
    if (this.#isRequestPending) {
      return;
    }

    this.#isRequestPending = true;
    this.#uiBlocker.block();

    const presenter = actionType === UserAction.ADD_POINT
      ? this.#newPointPresenter
      : this.#pointPresenters.get(point.id);

    try {
      switch (actionType) {
        case UserAction.UPDATE_POINT:
          presenter.setSaving();

          await this.#pointsModel.updatePoint(
            updateType,
            point
          );
          break;

        case UserAction.ADD_POINT:
          presenter.setSaving();

          await this.#pointsModel.addPoint(
            updateType,
            point
          );
          break;

        case UserAction.DELETE_POINT:
          presenter.setDeleting();

          await this.#pointsModel.deletePoint(
            updateType,
            point
          );
          break;
      }
    } catch {
      presenter.setAborting();
    } finally {
      this.#isRequestPending = false;
      this.#uiBlocker.unblock();
    }
  };

  #modelEventHandler = (updateType, data) => {
    switch (updateType) {
      case UpdateType.INIT:
        remove(this.#loadingComponent);

        if (this.#pointsModel.isLoadFailed) {
          render(new FailedLoadView(), this.#container);
          return;
        }

        this.#renderRoute();
        break;

      case UpdateType.PATCH:
        this.#pointPresenters.get(data.id)?.init(data);
        break;

      case UpdateType.MINOR:
        this.#clearRoute();
        this.#renderRoute();
        break;

      case UpdateType.MAJOR:
        this.#currentSortType = SortType.DAY;
        this.#clearRoute();
        this.#renderRoute();
        break;
    }
  };

  #modeChangeHandler = () => {
    this.#newPointPresenter.destroy();

    this.#pointPresenters.forEach((presenter) => {
      presenter.resetView();
    });
  };

  #newPointDestroyHandler = () => {
    this.#handleNewPointDestroy();

    if (
      this.#pointsModel.points.length === 0 &&
      this.#emptyListComponent === null
    ) {
      remove(this.#pointsListComponent);

      this.#emptyListComponent = new EmptyListView({
        filterType: this.#filterModel.filter
      });

      render(this.#emptyListComponent, this.#container);
    }
  };
}
