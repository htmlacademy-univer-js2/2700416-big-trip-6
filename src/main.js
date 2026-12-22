import MainPresenter from './presenter/main-presenter.js';
import PointsModel from './model/points-model.js';

const tripEventsContainer = document.querySelector('.trip-events');

const pointsModel = new PointsModel();

const mainPresenter = new MainPresenter({
  container: tripEventsContainer,
  pointsModel
});

mainPresenter.init();
