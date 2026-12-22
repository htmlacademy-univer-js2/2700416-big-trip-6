import CreateFormView from '../view/create-form-view.js';
import EditFormView from '../view/edit-form-view.js';
import FilterView from '../view/filter-view.js';
import PointView from '../view/point-view.js';
import SortView from '../view/sort-view.js';

import {render} from '../render.js';

export default class MainPresenter {
  constructor({container, pointsModel}) {
    this.container = container;
    this.pointsModel = pointsModel;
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

    const points = [...this.pointsModel.getPoints()].sort(
      (first, second) =>
        new Date(first.date_from) - new Date(second.date_from)
    );

    const destinations = this.pointsModel.getDestinations();

    if (points.length > 0) {
      const firstPoint = points[0];

      const editFormItem = document.createElement('li');
      editFormItem.className = 'trip-events__item';

      pointsContainer.append(editFormItem);

      render(
        new EditFormView({
          point: firstPoint,
          destinations,
          offers: this.pointsModel.getOffersByType(
            firstPoint.type
          )
        }),
        editFormItem
      );
    }

    points.forEach((point) => {
      const destination = this.pointsModel.getDestinationsById(
        point.destination
      );

      const offers = this.pointsModel.getOffersById(
        point.offers,
        point.type
      );

      render(
        new PointView({
          point,
          destination,
          offers
        }),
        pointsContainer
      );
    });

    const createFormItem = document.createElement('li');
    createFormItem.className = 'trip-events__item';

    pointsContainer.append(createFormItem);

    render(
      new CreateFormView({
        destinations,
        offers: this.pointsModel.getOffersByType('flight')
      }),
      createFormItem
    );
  }
}