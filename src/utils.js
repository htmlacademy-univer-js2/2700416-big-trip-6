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
  return new Date(value).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric'
  }).toUpperCase();
}

function formatTime(value) {
  return new Date(value).toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit'
  });
}

function formatFormDate(value) {
  if (!value) {
    return '';
  }

  const date = new Date(value);

  const formattedDate = date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: '2-digit',
    year: '2-digit'
  });

  return `${formattedDate} ${formatTime(value)}`;
}

function getDuration(dateFrom, dateTo) {
  const totalMinutes = Math.floor(
    (new Date(dateTo) - new Date(dateFrom)) / 60000
  );

  const days = Math.floor(totalMinutes / 1440);
  const hours = Math.floor((totalMinutes % 1440) / 60);
  const minutes = totalMinutes % 60;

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
