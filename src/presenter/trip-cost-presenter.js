import TripCostView from '../view/trip-cost-view.js';
import {
  render,
  replace,
  remove,
  RenderPosition
} from '../framework/render.js';
import {UpdateType} from '../const.js';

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
    if (this.#pointsModel.isLoadFailed) {
      return;
    }

    const previousCostComponent = this.#costComponent;

    this.#costComponent = new TripCostView({
      totalCost: this.#getTotalCost()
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

  #getTotalCost() {
    return this.#pointsModel.points.reduce((total, point) => {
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
