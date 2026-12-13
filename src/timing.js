function speechTiming(item) {
  const limit = item.duration?.trim() || '5-6-7';
  const match = limit.match(/^(\d+)\s*[-–—~]\s*(\d+)(?:\s*[-–—~]\s*(\d+))?\s*(?:min(?:utes?)?s?)?$/i);
  let cards;
  if (match) {
    const green = +match[1], red = +(match[3] || match[2]);
    const yellow = match[3] ? +match[2] : (green + red) / 2;
    if (green < yellow && yellow < red) cards = [green, yellow, red];
  }
  const red = cards?.[2] || Number(limit.match(/^(\d+)\s*(?:min(?:utes?)?s?)?$/i)?.[1]) || 7;
  // Allow one minute of silence and at least two for handoffs or voting.
  const minutes = Math.ceil(Math.max(red + 3, Number(item.plannedMinutes) || 0) / 5) * 5;
  return { cards, red, minutes };
}

function bufferSpeeches(agenda) {
  return agenda.map((item, i) => {
    if (!item.included) return item;
    if (item.type === 'speech') return { ...item, plannedMinutes: speechTiming(item).minutes };
    // Split the old ten-minute introductions block at the five-minute mark.
    const roles = item.type === 'roles' ? i : i - 1;
    if (agenda[roles]?.type === 'roles' && agenda[roles + 1]?.type === 'word' &&
        +agenda[roles].plannedMinutes === 8 && +agenda[roles + 1].plannedMinutes === 2) return { ...item, plannedMinutes: 5 };
    return item;
  });
}

if (typeof module !== 'undefined') module.exports = { speechTiming, bufferSpeeches };
