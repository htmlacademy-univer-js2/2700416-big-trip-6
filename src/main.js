import MainPresenter from './presenter/main-presenter.js';

const tripEventsContainer = document.querySelector('.trip-events');

const mainPresenter = new MainPresenter({
  container: tripEventsContainer
});

mainPresenter.init();