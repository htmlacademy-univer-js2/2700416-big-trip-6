import MainPresenter from './presenter/main-presenter.js';
import FilterPresenter from './presenter/filter-presenter.js';
import TripCostPresenter from './presenter/trip-cost-presenter.js';
import PointsModel from './model/points-model.js';
import FilterModel from './model/filter-model.js';
import NewEventButtonView from './view/new-event-button-view.js';
import {render} from './framework/render.js';

const tripEventsContainer = document.querySelector('.trip-events');
const filtersContainer = document.querySelector('.trip-controls__filters');
const tripMainContainer = document.querySelector('.trip-main');

const pointsModel = new PointsModel();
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
  onNewPointDestroy: handleNewPointDestroy
});

const newEventButtonComponent = new NewEventButtonView({
  onClick: handleNewPointButtonClick
});

function handleNewPointDestroy() {
  newEventButtonComponent.disabled = false;
}

function handleNewPointButtonClick() {
  mainPresenter.createPoint();
  newEventButtonComponent.disabled = true;
}

filterPresenter.init();
tripCostPresenter.init();
mainPresenter.init();

render(newEventButtonComponent, tripMainContainer);
