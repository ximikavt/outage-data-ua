const emergencyPattern = /екстрен\S*\s+(?:відключен|знеструмлен)/iu;
const negationPattern = /уникн|запобіг|не допуст|щоб не\b|скасован|відмінен|завершен|припинен/iu;
const suspendedPattern = /графік\S*[^.]{0,60}?не\s+діють/iu;

export function emergencyAnnouncement(text) {
  if (typeof text !== 'string' || !text.trim()) return null;
  const lines = text.split('\n').map(line => line.trim()).filter(Boolean);
  const sentences = lines.flatMap(line =>
    line.split(/(?<=[.!?])(?<!(?:^|\s)[а-яіїєґ']{1,4}\.)\s+(?=[А-ЯІЇЄҐA-Z«"])/u),
  );
  const summary = sentences.find(sentence =>
    emergencyPattern.test(sentence) && !negationPattern.test(sentence),
  );
  return summary ? { summary, schedulesSuspended: suspendedPattern.test(text) } : null;
}

export function renderEmergencyNotice(data, { day = 'today', compact = false } = {}) {
  if (day === 'tomorrow') return;
  const announcement = emergencyAnnouncement(data?.attention?.text);
  const container = document.querySelector('.container');
  if (!announcement || !container || container.querySelector('.emergency-notice')) return;

  const notice = document.createElement('section');
  notice.className = 'emergency-notice' + (compact ? ' emergency-notice-compact' : '');
  notice.setAttribute('role', 'alert');

  const title = document.createElement('strong');
  title.className = 'emergency-notice-title';
  title.textContent = announcement.schedulesSuspended
    ? '⚠ Екстрені відключення — графіки не діють'
    : '⚠ Діють екстрені відключення';
  notice.append(title);

  if (!compact) {
    const summary = document.createElement('span');
    summary.className = 'emergency-notice-text';
    summary.textContent = announcement.summary;
    notice.append(summary);
  }

  const summaryTitle = compact && container.querySelector('.summary-title');
  const header = container.querySelector(':scope > header');
  const anchor = document.getElementById('lastUpdated') || container.querySelector('h1');
  if (summaryTitle) summaryTitle.after(notice);
  else if (header) header.after(notice);
  else if (anchor) anchor.after(notice);
  else container.prepend(notice);
}
