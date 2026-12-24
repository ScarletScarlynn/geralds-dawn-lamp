export function formatIncidentEntry(incident) {
  const when = Math.round(incident.timestamp || 0);
  if (incident.type === 'wrong-lamp') {
    return `Gerald bonked lamp ${incident.lampIndex} while the next lamp was ${incident.expected} · ${when}s`;
  }
  if (incident.type === 'rope-bump') {
    return `Gerald bumped a rope · ${when}s`;
  }
  if (incident.type === 'wobble') {
    return `a wobbly moment · ${when}s`;
  }
  return `sleepy mishap · ${when}s`;
}

export function getCrumbLabel(count) {
  return `${count} crumb${count === 1 ? '' : 's'}`;
}
