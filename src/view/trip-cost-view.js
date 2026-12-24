import AbstractView from '../framework/view/abstract-view.js';

function createTripCostTemplate(totalCost) {
  return `
    <section class="trip-main__trip-info trip-info">
      <p class="trip-info__cost">
        Total: &euro;&nbsp;<span class="trip-info__cost-value">${totalCost}</span>
      </p>
    </section>
  `;
}

export default class TripCostView extends AbstractView {
  #totalCost = 0;

  constructor({totalCost}) {
    super();

    this.#totalCost = totalCost;
  }

  get template() {
    return createTripCostTemplate(this.#totalCost);
  }
}
