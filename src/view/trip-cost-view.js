import AbstractView from '../framework/view/abstract-view.js';
import {escapeHtml} from '../utils.js';

function createTripCostTemplate({
  routeTitle,
  tripDates,
  totalCost
}) {
  return `
    <section class="trip-main__trip-info trip-info">
      <div class="trip-info__main">
        <h1 class="trip-info__title">
          ${escapeHtml(routeTitle)}
        </h1>

        <p class="trip-info__dates">
          ${escapeHtml(tripDates)}
        </p>
      </div>

      <p class="trip-info__cost">
        Total: &euro;&nbsp;<span class="trip-info__cost-value">${escapeHtml(totalCost)}</span>
      </p>
    </section>
  `;
}

export default class TripCostView extends AbstractView {
  #routeTitle = '';
  #tripDates = '';
  #totalCost = 0;

  constructor({
    routeTitle,
    tripDates,
    totalCost
  }) {
    super();

    this.#routeTitle = routeTitle;
    this.#tripDates = tripDates;
    this.#totalCost = totalCost;
  }

  get template() {
    return createTripCostTemplate({
      routeTitle: this.#routeTitle,
      tripDates: this.#tripDates,
      totalCost: this.#totalCost
    });
  }
}
