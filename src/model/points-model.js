import Observable from '../framework/observable.js';
import {getRandomPoints} from '../mock/points.js';
import {mockDestinations} from '../mock/destinations.js';
import {mockOffers} from '../mock/offers.js';
import {UpdateType} from '../const.js';

export default class PointsModel extends Observable {
  #points = getRandomPoints();
  #destinations = mockDestinations;
  #offers = mockOffers;

  get points() {
    return this.#points;
  }

  set points(points) {
    this.#points = [...points];
    this._notify(UpdateType.MINOR);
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

  updatePoint(updateType, updatedPoint) {
    const index = this.#points.findIndex(
      (point) => point.id === updatedPoint.id
    );

    if (index === -1) {
      throw new Error('Cannot update a non-existing point');
    }

    this.#points = [
      ...this.#points.slice(0, index),
      updatedPoint,
      ...this.#points.slice(index + 1)
    ];

    this._notify(updateType, updatedPoint);
  }

  addPoint(updateType, point) {
    this.#points = [...this.#points, point];
    this._notify(updateType, point);
  }

  deletePoint(updateType, point) {
    const index = this.#points.findIndex(
      (item) => item.id === point.id
    );

    if (index === -1) {
      throw new Error('Cannot delete a non-existing point');
    }

    this.#points = [
      ...this.#points.slice(0, index),
      ...this.#points.slice(index + 1)
    ];

    this._notify(updateType);
  }
}
