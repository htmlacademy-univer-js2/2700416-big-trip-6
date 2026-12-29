import dayjs from 'dayjs';
import TripCostView from '../view/trip-cost-view.js';
import {
  render,
  replace,
  remove,
  RenderPosition
} from '../framework/render.js';
import {UpdateType} from '../const.js';
import {sortByDay} from '../utils/sort.js';

const MAX_VISIBLE_CITIES = 3;

export default class TripCostPresenter {
  #container = null;
  #pointsModel = null;
  #costComponent = null;

  constructor({container, pointsModel}) {
    this.#container = container;
    this.#pointsModel = pointsModel;

    this.#pointsModel.addObserver(this.#modelEventHandler);
  }

  init() {
    const points = [...this.#pointsModel.points].sort(sortByDay);

    if (this.#pointsModel.isLoadFailed || points.length === 0) {
      remove(this.#costComponent);
      this.#costComponent = null;
      return;
    }

    const previousCostComponent = this.#costComponent;

    this.#costComponent = new TripCostView({
      routeTitle: this.#getRouteTitle(points),
      tripDates: this.#getTripDates(points),
      totalCost: this.#getTotalCost(points)
    });

    if (previousCostComponent === null) {
      render(
        this.#costComponent,
        this.#container,
        RenderPosition.AFTERBEGIN
      );
      return;
    }

    replace(this.#costComponent, previousCostComponent);
    remove(previousCostComponent);
  }

  #getRouteTitle(points) {
    const cities = points.map((point) =>
      this.#pointsModel.getDestinationsById(
        point.destination
      ).name
    );

    if (cities.length > MAX_VISIBLE_CITIES) {
      return `${cities[0]} — ... — ${cities[cities.length - 1]}`;
    }

    return cities.join(' — ');
  }

  #getTripDates(points) {
    const startDate = dayjs(points[0].dateFrom);

    const endDate = dayjs(
      points[points.length - 1].dateTo
    );

    if (startDate.isSame(endDate, 'day')) {
      return startDate.format('D MMM');
    }

    if (startDate.isSame(endDate, 'month')) {
      return `${startDate.format('D')} — ${endDate.format('D MMM')}`;
    }

    return `${startDate.format('D MMM')} — ${endDate.format('D MMM')}`;
  }

  #getTotalCost(points) {
    return points.reduce((total, point) => {
      const offers = this.#pointsModel.getOffersById(
        point.offers,
        point.type
      );

      const offersCost = offers.reduce(
        (sum, offer) => sum + offer.price,
        0
      );

      return total + point.basePrice + offersCost;
    }, 0);
  }

  #modelEventHandler = (updateType) => {
    if (
      updateType !== UpdateType.PATCH &&
      updateType !== UpdateType.INIT
    ) {
      this.init();
    }
  };
}
