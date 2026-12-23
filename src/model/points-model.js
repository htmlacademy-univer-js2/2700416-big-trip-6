import {getRandomPoints} from '../mock/points.js';
import {mockDestinations} from '../mock/destinations.js';
import {mockOffers} from '../mock/offers.js';

export default class PointsModel {
  #points = getRandomPoints();
  #destinations = mockDestinations;
  #offers = mockOffers;

  get points() {
    return this.#points;
  }

  get destinations() {
    return this.#destinations;
  }

  get offers() {
    return this.#offers;
  }

  getDestinationsById(id) {
    return this.#destinations.find(
      (destination) => destination.id === id
    );
  }

  getOffersByType(type) {
    return this.#offers.find(
      (item) => item.type === type
    )?.offers ?? [];
  }

  getOffersById(itemsId, type) {
    return this.getOffersByType(type).filter(
      (item) => itemsId.includes(item.id)
    );
  }

  updatePoint(updatedPoint) {
    this.#points = this.#points.map((point) =>
      point.id === updatedPoint.id ? updatedPoint : point
    );
  }
}
