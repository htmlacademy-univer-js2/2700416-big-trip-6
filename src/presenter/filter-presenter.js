import FilterView from '../view/filter-view.js';
import {render, replace, remove} from '../framework/render.js';
import {generateFilters} from '../utils/filter.js';
import {UpdateType} from '../const.js';

export default class FilterPresenter {
  #container = null;
  #filterModel = null;
  #pointsModel = null;
  #filterComponent = null;

  constructor({container, filterModel, pointsModel}) {
    this.#container = container;
    this.#filterModel = filterModel;
    this.#pointsModel = pointsModel;

    this.#filterModel.addObserver(this.#modelEventHandler);
    this.#pointsModel.addObserver(this.#modelEventHandler);
  }

  init() {
    const filters = generateFilters(this.#pointsModel.points);
    const previousFilterComponent = this.#filterComponent;

    this.#filterComponent = new FilterView({
      filters,
      currentFilter: this.#filterModel.filter,
      onFilterTypeChange: this.#filterTypeChangeHandler
    });

    if (previousFilterComponent === null) {
      render(this.#filterComponent, this.#container);
      return;
    }

    replace(this.#filterComponent, previousFilterComponent);
    remove(previousFilterComponent);
  }

  #modelEventHandler = (updateType) => {
    if (updateType !== UpdateType.PATCH) {
      this.init();
    }
  };

  #filterTypeChangeHandler = (filterType) => {
    if (this.#filterModel.filter === filterType) {
      return;
    }

    this.#filterModel.setFilter(UpdateType.MAJOR, filterType);
  };
}
