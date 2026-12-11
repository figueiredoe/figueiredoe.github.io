const supervisionCategories = [
  { id: 'postdoctoral-fellows', label: 'Postdoctoral Fellows' },
  { id: 'phd-supervisions', label: 'PhD Supervisions' },
  { id: 'msc-supervisions', label: 'MSc Supervisions' },
];

const fallbackPhoto = 'labsoft/john-doe.jpg';
const ongoingGroups = document.getElementById('ongoing-supervision-groups');
const previousGroups = document.getElementById('previous-supervision-groups');

function createProfileLink(supervision) {
  const link = document.createElement('a');
  link.href = supervision.profileUrl;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.textContent = supervision.name;
  return link;
}

function createOngoingCard(supervision) {
  const card = document.createElement('article');
  card.className = 'research-card supervision-card';

  const person = document.createElement('div');
  person.className = 'supervision-person';

  const photo = document.createElement('img');
  photo.className = 'supervision-photo';
  photo.src = supervision.photo || fallbackPhoto;
  photo.alt = supervision.name;
  photo.loading = 'lazy';
  person.append(photo);

  const name = document.createElement('h3');
  name.className = 'supervision-person-name';
  name.append(createProfileLink(supervision));
  person.append(name);
  card.append(person);

  const topic = document.createElement('p');
  topic.className = 'supervision-topic';
  topic.textContent = supervision.topic;
  card.append(topic);

  const details = document.createElement('p');
  details.className = 'supervision-details';
  details.textContent = supervision.details;
  card.append(details);

  return card;
}

function createPreviousEntry(supervision) {
  const entry = document.createElement('li');
  entry.className = 'supervision-item';

  const name = document.createElement('h4');
  name.className = 'supervision-person-name';
  name.append(createProfileLink(supervision));
  entry.append(name);

  const topic = document.createElement('p');
  topic.className = 'supervision-topic';
  topic.textContent = supervision.topic;
  entry.append(topic);

  const details = document.createElement('p');
  details.className = 'supervision-details';
  details.textContent = supervision.details;
  entry.append(details);

  return entry;
}

function createCategory(status, category, supervisions) {
  const section = document.createElement('section');
  section.className = 'supervision-group';

  const heading = document.createElement('h3');
  heading.id = `${status}-${category.id}`;
  heading.textContent = category.label;
  section.setAttribute('aria-labelledby', heading.id);
  section.append(heading);

  const entries = supervisions.filter((supervision) => (
    supervision.status === status && supervision.category === category.id
  ));

  if (status === 'ongoing') {
    const grid = document.createElement('div');
    grid.className = 'supervision-grid';
    entries.forEach((supervision) => grid.append(createOngoingCard(supervision)));
    section.append(grid);
  } else {
    const list = document.createElement('ul');
    list.className = 'supervision-list';
    entries.forEach((supervision) => list.append(createPreviousEntry(supervision)));
    section.append(list);
  }

  return section;
}

function renderSupervisions(supervisions) {
  if (!Array.isArray(supervisions)) throw new Error('Supervision data must be an array.');

  const validStatuses = new Set(['ongoing', 'previous']);
  const validCategories = new Set(supervisionCategories.map(({ id }) => id));
  supervisions.forEach((supervision) => {
    if (!validStatuses.has(supervision.status) || !validCategories.has(supervision.category)) {
      throw new Error(`Unknown supervision group for "${supervision.name}".`);
    }
  });

  const ongoingFragment = document.createDocumentFragment();
  const previousFragment = document.createDocumentFragment();
  supervisionCategories.forEach((category) => {
    ongoingFragment.append(createCategory('ongoing', category, supervisions));
    previousFragment.append(createCategory('previous', category, supervisions));
  });
  ongoingGroups.replaceChildren(ongoingFragment);
  previousGroups.replaceChildren(previousFragment);
}

async function loadSupervisions() {
  const response = await fetch('supervisions.json');
  if (!response.ok) throw new Error(`Failed to load supervisions (${response.status})`);
  renderSupervisions(await response.json());
}

loadSupervisions().catch((error) => {
  ongoingGroups.textContent = 'Ongoing supervisions could not be loaded.';
  previousGroups.textContent = 'Previous supervisions could not be loaded.';
  console.error(error);
});
