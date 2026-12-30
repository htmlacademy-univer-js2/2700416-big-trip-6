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
const TRIP_DATE_FORMAT = 'D MMM';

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

  #getCityName(point) {
    return this.#pointsModel.getDestinationsById(
      point.destination
    ).name;
  }

  #getRouteTitle(points) {
    if (points.length > MAX_VISIBLE_CITIES) {
      const firstCity = this.#getCityName(points[0]);
      const lastCity = this.#getCityName(points[points.length - 1]);

      return `${firstCity} — ... — ${lastCity}`;
    }

    return points.map((point) => this.#getCityName(point)).join(' — ');
  }

  #getTripDates(points) {
    const startDate = dayjs(points[0].dateFrom);
    const endDate = dayjs(points[points.length - 1].dateTo);

    if (startDate.isSame(endDate, 'day')) {
      return startDate.format(TRIP_DATE_FORMAT);
    }

    return `${startDate.format(TRIP_DATE_FORMAT)} — ${endDate.format(TRIP_DATE_FORMAT)}`;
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
