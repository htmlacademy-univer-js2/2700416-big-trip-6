import MainPresenter from './presenter/main-presenter.js';
import FilterPresenter from './presenter/filter-presenter.js';
import TripCostPresenter from './presenter/trip-cost-presenter.js';
import PointsModel from './model/points-model.js';
import FilterModel from './model/filter-model.js';
import NewEventButtonView from './view/new-event-button-view.js';
import PointsApiService from './points-api-service.js';
import {render} from './framework/render.js';

const END_POINT = 'https://24.objects.htmlacademy.pro/big-trip';
const AUTHORIZATION = 'Basic 16255ab7a4a2ee7eec90dc49038c88b1';

const tripEventsContainer = document.querySelector('.trip-events');
const filtersContainer = document.querySelector('.trip-controls__filters');
const tripMainContainer = document.querySelector('.trip-main');

const pointsApiService = new PointsApiService(
  END_POINT,
  AUTHORIZATION
);

const pointsModel = new PointsModel({pointsApiService});
const filterModel = new FilterModel();

const filterPresenter = new FilterPresenter({
  container: filtersContainer,
  filterModel,
  pointsModel
});

const tripCostPresenter = new TripCostPresenter({
  container: tripMainContainer,
  pointsModel
});

const mainPresenter = new MainPresenter({
  container: tripEventsContainer,
  pointsModel,
  filterModel,
  onNewPointDestroy: newPointDestroyHandler
});

const newEventButtonComponent = new NewEventButtonView({
  onClick: newPointButtonClickHandler
});

function newPointDestroyHandler() {
  newEventButtonComponent.setDisabled(false);
}

function newPointButtonClickHandler() {
  mainPresenter.createPoint();
  newEventButtonComponent.setDisabled(true);
}

filterPresenter.init();
mainPresenter.init();

render(newEventButtonComponent, tripMainContainer);

newEventButtonComponent.setDisabled(true);

pointsModel.init().then(() => {
  tripCostPresenter.init();
  newEventButtonComponent.setDisabled(pointsModel.isLoadFailed);
});
