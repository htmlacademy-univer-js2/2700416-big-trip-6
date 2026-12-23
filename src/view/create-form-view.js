import EditFormView from './edit-form-view.js';

export default class CreateFormView extends EditFormView {
  constructor({
    destinations = [],
    offers = [],
    onFormSubmit,
    onCloseClick
  } = {}) {
    super({
      destinations,
      offers,
      onFormSubmit,
      onCloseClick,
      isNew: true
    });
  }
}
