import EditFormView from './edit-form-view.js';

export default class CreateFormView extends EditFormView {
  constructor({destinations = [], offers = []} = {}) {
    super({
      destinations,
      offers,
      isNew: true
    });
  }
}
