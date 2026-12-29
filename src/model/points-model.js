import Observable from '../framework/observable.js';
import {UpdateType} from '../const.js';
import {adaptToClient} from '../utils/point-adapter.js';

export default class PointsModel extends Observable {
  #pointsApiService = null;
  #points = [];
  #destinations = [];
  #offers = [];
  #isLoadFailed = false;

  constructor({pointsApiService}) {
    super();
    this.#pointsApiService = pointsApiService;
  }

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

  get isLoadFailed() {
    return this.#isLoadFailed;
  }

  async init() {
    try {
      const [points, destinations, offers] = await Promise.all([
        this.#pointsApiService.points,
        this.#pointsApiService.destinations,
        this.#pointsApiService.offers
      ]);

      this.#points = points.map(adaptToClient);
      this.#destinations = destinations;
      this.#offers = offers;
    } catch {
      this.#points = [];
      this.#destinations = [];
      this.#offers = [];
      this.#isLoadFailed = true;
    }

    this._notify(UpdateType.INIT);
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

  async updatePoint(updateType, updatedPoint) {
    const index = this.#points.findIndex(
      (item) => item.id === updatedPoint.id
    );

    if (index === -1) {
      throw new Error('Cannot update a non-existing point');
    }

    const response = await this.#pointsApiService.updatePoint(
      updatedPoint
    );

    const point = adaptToClient(response);

    this.#points = [
      ...this.#points.slice(0, index),
      point,
      ...this.#points.slice(index + 1)
    ];

    this._notify(updateType, point);
  }

  async addPoint(updateType, point) {
    const response = await this.#pointsApiService.addPoint(point);
    const newPoint = adaptToClient(response);

    this.#points = [...this.#points, newPoint];

    this._notify(updateType, newPoint);
  }

  async deletePoint(updateType, point) {
    const index = this.#points.findIndex(
      (item) => item.id === point.id
    );

    if (index === -1) {
      throw new Error('Cannot delete a non-existing point');
    }

    await this.#pointsApiService.deletePoint(point.id);

    this.#points = this.#points.filter(
      (item) => item.id !== point.id
    );

    this._notify(updateType);
  }
}
