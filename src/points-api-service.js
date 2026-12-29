import ApiService from './framework/api-service.js';
import {adaptToServer} from './utils/point-adapter.js';

export default class PointsApiService extends ApiService {
  get points() {
    return this._load({
      url: 'points'
    })
      .then(ApiService.parseResponse);
  }

  get destinations() {
    return this._load({
      url: 'destinations'
    })
      .then(ApiService.parseResponse);
  }

  get offers() {
    return this._load({
      url: 'offers'
    })
      .then(ApiService.parseResponse);
  }

  async updatePoint(point) {
    const response = await this._load({
      url: `points/${point.id}`,
      method: 'PUT',
      body: JSON.stringify(adaptToServer(point)),
      headers: new Headers({
        'Content-Type': 'application/json'
      })
    });

    return ApiService.parseResponse(response);
  }

  async addPoint(point) {
    const newPoint = adaptToServer(point);

    delete newPoint.id;

    const response = await this._load({
      url: 'points',
      method: 'POST',
      body: JSON.stringify(newPoint),
      headers: new Headers({
        'Content-Type': 'application/json'
      })
    });

    return ApiService.parseResponse(response);
  }

  deletePoint(pointId) {
    return this._load({
      url: `points/${pointId}`,
      method: 'DELETE'
    });
  }
}
