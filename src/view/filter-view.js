import AbstractView from '../framework/view/abstract-view.js';
import {FilterType} from '../utils/filter.js';
import {capitalize} from '../utils.js';

function createFilterItemTemplate({type, count}) {
  return `
    <div class="trip-filters__filter">
      <input id="filter-${type}"
        class="trip-filters__filter-input visually-hidden"
        type="radio"
        name="trip-filter"
        value="${type}"
        ${type === FilterType.EVERYTHING ? 'checked' : ''}
        ${count === 0 ? 'disabled' : ''}>
      <label class="trip-filters__filter-label"
        for="filter-${type}">${capitalize(type)}</label>
    </div>
  `;
}

function createFilterTemplate(filters) {
  return `
    <form class="trip-filters" action="#" method="get">
      ${filters.map(createFilterItemTemplate).join('')}

      <button class="visually-hidden" type="submit">
        Accept filter
      </button>
    </form>
  `;
}

export default class FilterView extends AbstractView {
  #filters = [];

  constructor({filters}) {
    super();
    this.#filters = filters;
  }

  get template() {
    return createFilterTemplate(this.#filters);
  }
}
