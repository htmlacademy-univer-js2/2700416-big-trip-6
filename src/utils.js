import dayjs from 'dayjs';
import duration from 'dayjs/plugin/duration';

const DURATION_PART_LENGTH = 2;
const DURATION_PADDING = '0';

const DateFormat = {
  DAY: 'MMM DD',
  TIME: 'HH:mm',
  FORM: 'DD/MM/YY HH:mm'
};

function formatDate(value) {
  return dayjs(value).format(DateFormat.DAY).toUpperCase();
}

function formatTime(value) {
  return dayjs(value).format(DateFormat.TIME);
}

function formatFormDate(value) {
  return value ? dayjs(value).format(DateFormat.FORM) : '';
}

function padDurationPart(value) {
  return String(value).padStart(
    DURATION_PART_LENGTH,
    DURATION_PADDING
  );
}

function getDuration(dateFrom, dateTo) {
  const difference = dayjs(dateTo).diff(dayjs(dateFrom));
  const eventDuration = dayjs.duration(difference);

  const days = Math.floor(eventDuration.asDays());
  const hours = eventDuration.hours();
  const minutes = eventDuration.minutes();

  if (days > 0) {
    return `${padDurationPart(days)}D ${padDurationPart(hours)}H ${padDurationPart(minutes)}M`;
  }

  if (hours > 0) {
    return `${padDurationPart(hours)}H ${padDurationPart(minutes)}M`;
  }

  return `${padDurationPart(minutes)}M`;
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

dayjs.extend(duration);

export {
  formatDate,
  formatTime,
  formatFormDate,
  getDuration,
  capitalize,
  escapeHtml
};
