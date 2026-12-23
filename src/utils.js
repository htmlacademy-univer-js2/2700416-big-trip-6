import dayjs from 'dayjs';
import duration from 'dayjs/plugin/duration';

dayjs.extend(duration);

const DateFormat = {
  DAY: 'MMM DD',
  TIME: 'HH:mm',
  FORM: 'DD/MM/YY HH:mm'
};

function getRandomArrayElements(array, count) {
  const arrayCopy = [...array];
  const result = [];

  while (result.length < count && arrayCopy.length > 0) {
    const randomIndex = Math.floor(
      Math.random() * arrayCopy.length
    );

    result.push(arrayCopy[randomIndex]);
    arrayCopy.splice(randomIndex, 1);
  }

  return result;
}

function formatDate(value) {
  return dayjs(value).format(DateFormat.DAY).toUpperCase();
}

function formatTime(value) {
  return dayjs(value).format(DateFormat.TIME);
}

function formatFormDate(value) {
  return value ? dayjs(value).format(DateFormat.FORM) : '';
}

function getDuration(dateFrom, dateTo) {
  const difference = dayjs(dateTo).diff(dayjs(dateFrom));
  const eventDuration = dayjs.duration(difference);

  const days = Math.floor(eventDuration.asDays());
  const hours = eventDuration.hours();
  const minutes = eventDuration.minutes();

  const pad = (value) => String(value).padStart(2, '0');

  if (days > 0) {
    return `${pad(days)}D ${pad(hours)}H ${pad(minutes)}M`;
  }

  if (hours > 0) {
    return `${pad(hours)}H ${pad(minutes)}M`;
  }

  return `${pad(minutes)}M`;
}

function capitalize(value) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll('\'', '&#39;');
}

export {
  getRandomArrayElements,
  formatDate,
  formatTime,
  formatFormDate,
  getDuration,
  capitalize,
  escapeHtml
};
