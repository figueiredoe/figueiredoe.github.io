const publicationTypes = {
  'journal-papers': {
    label: 'Journal paper',
    icon: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v5h5M9 12h6M9 16h6"/>',
  },
  'conference-papers': {
    label: 'Conference paper',
    icon: '<path d="M3 4h18v11H3zM12 15v5M7 20h10"/><path d="M8 8h8M8 11h5"/>',
  },
  'workshop-papers': {
    label: 'Workshop paper',
    icon: '<path d="m14 5 5 5M4 20l9-9M15 4l5 5-4 4-5-5zM3 21l4-1-3-3z"/>',
  },
  books: {
    label: 'Book',
    icon: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 1 4 17.5z"/><path d="M4 6v12M8 7h8M8 11h8"/>',
  },
  'final-projects': {
    label: 'Final course project',
    icon: '<path d="m2 9 10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5M22 9v7"/>',
  },
  'technical-reports': {
    label: 'Technical report',
    icon: '<path d="M8 4H5v17h14V4h-3M9 3h6v4H9z"/><path d="M8 11h8M8 15h8"/>',
  },
};

const quickLinks = document.querySelectorAll('[data-filter]');
const publicationYears = document.getElementById('publication-years');
const status = document.getElementById('publication-filter-status');

function appendText(parent, text) {
  parent.append(document.createTextNode(text));
}

function appendPublicationLinks(entry, publication) {
  const links = [
    { url: publication.preprint, label: 'Preprint', icon: 'figures/pdf-small.png', accessibleLabel: 'Preprint PDF' },
    { url: publication.doi, label: 'DOI', icon: 'figures/doi-small.png', accessibleLabel: 'DOI' },
  ];

  links.forEach(({ url, label, icon, accessibleLabel }) => {
    if (typeof url !== 'string' || !url.trim()) return;

    appendText(entry, ' ');

    const link = document.createElement('a');
    link.className = 'publication-link';
    link.href = url.trim();
    link.target = '_blank';
    link.rel = 'noreferrer';
    if (icon) {
      const image = document.createElement('img');
      image.className = 'publication-pdf-icon';
      image.src = icon;
      image.alt = '';
      image.setAttribute('aria-hidden', 'true');
      link.setAttribute('aria-label', accessibleLabel);
      link.title = accessibleLabel;
      link.append(image);
    } else {
      link.textContent = label;
    }
    entry.append(link);
  });
}

function createTypeIcon(category) {
  const type = publicationTypes[category];
  if (!type) throw new Error(`Unknown publication category: ${category}`);

  const wrapper = document.createElement('span');
  wrapper.className = 'publication-type-icon';
  wrapper.setAttribute('role', 'img');
  wrapper.setAttribute('aria-label', type.label);

  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  svg.innerHTML = type.icon;
  wrapper.append(svg);
  return wrapper;
}

function createPublicationEntry(publication) {
  const entry = document.createElement('li');
  entry.className = 'publication-entry';
  entry.dataset.year = publication.year;
  entry.dataset.category = publication.category;
  entry.append(createTypeIcon(publication.category));
  appendText(entry, ` ${publication.authors} `);

  const title = document.createElement('strong');
  if (publication.italicTitle) {
    const italicTitle = document.createElement('em');
    italicTitle.textContent = publication.title;
    title.append(italicTitle);
  } else {
    title.textContent = publication.title;
  }
  entry.append(title);

  const citation = publication.citation;
  if (publication.italicVenue) {
    const venueIndex = citation.indexOf(publication.italicVenue);
    if (venueIndex < 0) throw new Error(`Citation venue not found for "${publication.title}"`);
    appendText(entry, citation.slice(0, venueIndex));
    const venue = document.createElement('em');
    venue.textContent = publication.italicVenue;
    entry.append(venue);
    appendText(entry, citation.slice(venueIndex + publication.italicVenue.length));
  } else {
    appendText(entry, citation);
  }

  appendPublicationLinks(entry, publication);

  return entry;
}

function renderPublications(publications) {
  const groupedByYear = new Map();
  publications.forEach((publication) => {
    if (!groupedByYear.has(publication.year)) groupedByYear.set(publication.year, []);
    groupedByYear.get(publication.year).push(publication);
  });

  const fragment = document.createDocumentFragment();
  [...groupedByYear.keys()].sort((a, b) => b - a).forEach((year) => {
    const group = document.createElement('div');
    group.className = 'publication-year-group';
    group.dataset.yearGroup = year;

    const heading = document.createElement('h3');
    heading.className = 'publication-year';
    heading.id = `year-${year}`;
    heading.textContent = year;
    group.append(heading);

    const list = document.createElement('ol');
    list.className = 'publication-list';
    groupedByYear.get(year).forEach((publication) => {
      list.append(createPublicationEntry(publication));
    });
    group.append(list);
    fragment.append(group);
  });

  publicationYears.replaceChildren(fragment);
}

function filterPublications(filter, publications) {
  const cutoffYear = new Date().getFullYear() - 4;
  let visibleCount = 0;
  const descriptions = {
    all: 'all publications',
    recent: 'publications from the last 5 years',
    'journal-papers': 'journal papers',
    'conference-papers': 'conference papers',
    'workshop-papers': 'workshop papers',
  };

  publicationYears.querySelectorAll('.publication-entry').forEach((entry) => {
    const visible = filter === 'all'
      || entry.dataset.category === filter
      || (filter === 'recent' && Number(entry.dataset.year) >= cutoffYear);
    entry.hidden = !visible;
    if (visible) visibleCount += 1;
  });

  publicationYears.querySelectorAll('.publication-year-group').forEach((group) => {
    group.hidden = !group.querySelector('.publication-entry:not([hidden])');
  });
  quickLinks.forEach((link) => {
    if (link.dataset.filter === filter) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  });

  status.textContent = `Showing ${visibleCount} ${descriptions[filter]}.`;
}

async function loadPublications() {
  const response = await fetch('publications.json');
  if (!response.ok) throw new Error(`Failed to load publications (${response.status})`);
  const publications = await response.json();

  renderPublications(publications);
  quickLinks.forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      filterPublications(link.dataset.filter, publications);
    });
  });
  filterPublications('all', publications);
}

loadPublications().catch((error) => {
  status.textContent = 'Publications could not be loaded.';
  console.error(error);
});
