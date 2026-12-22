import {getRandomPoints} from '../mock/points.js';
import {mockDestinations} from '../mock/destinations.js';
import {mockOffers} from '../mock/offers.js';

export default class PointsModel {
  points = getRandomPoints();
  destinations = mockDestinations;
  offers = mockOffers;

  getPoints() {
    return this.points;
  }

  getDestinations() {
    return this.destinations;
  }

  getOffers() {
    return this.offers;
  }

  getDestinationsById(id) {
    return this.destinations.find(
      (destination) => destination.id === id
    );
  }

  getOffersByType(type) {
    return this.offers.find(
      (item) => item.type === type
    )?.offers ?? [];
  }

  getOffersById(itemsId, type) {
    return this.getOffersByType(type).filter(
      (item) => itemsId.includes(item.id)
    );
  }
}