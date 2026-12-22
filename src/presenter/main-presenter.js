import CreateFormView from '../view/create-form-view.js';
import EditFormView from '../view/edit-form-view.js';
import FilterView from '../view/filter-view.js';
import PointView from '../view/point-view.js';
import SortView from '../view/sort-view.js';
import PointsModel from '../model/points-model.js';

import {render} from '../render.js';

const POINT_COUNT = 3;

export default class MainPresenter {
  constructor({container}) {
    this.container = container;
    this.pointsModel = new PointsModel();
  }

  init() {
    const filtersContainer = document.querySelector(
      '.trip-controls__filters'
    );

    render(new FilterView(), filtersContainer);
    render(new SortView(), this.container);

    const pointsContainer = document.createElement('ul');
    pointsContainer.className = 'trip-events__list';

    this.container.append(pointsContainer);

    const editFormItem = document.createElement('li');
    editFormItem.className = 'trip-events__item';

    pointsContainer.append(editFormItem);
    render(new EditFormView(), editFormItem);

    for (let i = 0; i < POINT_COUNT; i++) {
      render(new PointView(), pointsContainer);
    }

    const createFormItem = document.createElement('li');
    createFormItem.className = 'trip-events__item';

    pointsContainer.append(createFormItem);
    render(new CreateFormView(), createFormItem);
  }
}