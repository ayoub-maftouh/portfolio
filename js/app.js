const PROJECTS_CONTAINER = document.getElementById('projects-grid');
const FILTERS_CONTAINER = document.getElementById('project-filters');
const COLLABORATION_CONTAINER = document.getElementById('collaboration-grid');
const REPOSITORY_OWNER = 'ayoub-maftouh';
const HIDDEN_REPOSITORIES = new Set(['tp-linux']);
const COLLABORATION_REPOSITORIES = [
  {
    name: 'Collaboration repo 1',
    description: 'Replace this placeholder with a repository you contributed to but do not own.',
    language: 'Collaboration',
    html_url: '#',
    updated_at: '2026-01-01T00:00:00Z'
  },
  {
    name: 'Collaboration repo 2',
    description: 'Add another collaborative project here when you are ready.',
    language: 'Collaboration',
    html_url: '#',
    updated_at: '2026-01-01T00:00:00Z'
  }
];
const FILTERS = ['All', 'Web Development', 'Databases', 'Java', 'JavaScript', 'Python', 'Other'];
const CATEGORY_MATCHERS = {
  'Web Development': ['react', 'frontend', 'backend', 'web', 'html', 'css', 'node', 'express', 'api', 'full-stack'],
  Databases: ['database', 'databases', 'postgres', 'postgresql', 'mysql', 'sqlite', 'supabase', 'neon', 'sql'],
  Java: ['java'],
  JavaScript: ['javascript', 'js'],
  Python: ['python']
};

let currentFilter = 'All';

const formatDate = (value) => {
  const date = new Date(value);
  return new Intl.DateTimeFormat('en', { month: 'short', year: 'numeric' }).format(date);
};

const normalizeText = (value) => `${value || ''}`.toLowerCase();

const getRepositoryCategory = (repository) => {
  const text = normalizeText([
    repository.name,
    repository.description,
    repository.language,
    ...(repository.topics || [])
  ].join(' '));

  return Object.entries(CATEGORY_MATCHERS).find(([, keywords]) => keywords.some((keyword) => text.includes(keyword)))?.[0] || 'Other';
};

const getRepositoryTags = (repository) => {
  const tags = new Set([getRepositoryCategory(repository)]);

  if (repository.language) {
    tags.add(repository.language);
  }

  (repository.topics || []).slice(0, 3).forEach((topic) => tags.add(topic));

  return [...tags];
};

const createProjectCard = (repository, kind = 'personal') => {
  const language = repository.language || 'Code';
  const description = repository.description || 'A repository from my GitHub profile.';
  const label = kind === 'collaboration' ? 'Collaborative Repo' : 'GitHub Repo';
  const topics = repository.topics || [];

  return `
    <article class="project-card" data-kind="${kind}">
      <div class="project-meta">
        <span class="tag tag-accent">${label}</span>
        <span class="tag">${language}</span>
        ${getRepositoryTags(repository).map((tag) => `<span class="tag">${tag}</span>`).join('')}
      </div>
      <h3>${repository.name}</h3>
      <p>${description}</p>
      ${topics.length ? `<p class="section-note">Topics: ${topics.slice(0, 4).join(', ')}</p>` : ''}
      <p class="section-note">Updated ${formatDate(repository.updated_at)}</p>
      <div class="project-links">
        <a class="button button-secondary" href="${repository.html_url}" target="_blank" rel="noreferrer">Open repository</a>
      </div>
    </article>
  `;
};

const createFilterButton = (filter) => {
  const isActive = filter === currentFilter;

  return `
    <button class="filter-button ${isActive ? 'is-active' : ''}" type="button" data-filter="${filter}">
      ${filter}
    </button>
  `;
};

const renderProjects = (repositories, container, kind = 'personal') => {
  if (!container) {
    return;
  }

  if (!repositories.length) {
    container.innerHTML = '<p class="content-card">No repositories were found.</p>';
    return;
  }

  container.innerHTML = repositories.map((repository) => createProjectCard(repository, kind)).join('');
};

const renderFilters = () => {
  if (!FILTERS_CONTAINER) {
    return;
  }

  FILTERS_CONTAINER.innerHTML = FILTERS.map(createFilterButton).join('');

  FILTERS_CONTAINER.querySelectorAll('[data-filter]').forEach((button) => {
    button.addEventListener('click', () => {
      currentFilter = button.dataset.filter || 'All';
      applyCurrentFilter(window.__portfolioRepositories || []);
      renderFilters();
    });
  });
};

const applyCurrentFilter = (repositories) => {
  if (!PROJECTS_CONTAINER) {
    return;
  }

  const visibleRepositories = currentFilter === 'All'
    ? repositories
    : repositories.filter((repository) => getRepositoryCategory(repository) === currentFilter);

  renderProjects(visibleRepositories, PROJECTS_CONTAINER, 'personal');
};

const loadProjects = async () => {
  try {
    const repositories = await window.GitHubService.fetchRepositories(REPOSITORY_OWNER, 6);
    const filteredRepositories = repositories.filter((repository) => !HIDDEN_REPOSITORIES.has(repository.name));
    window.__portfolioRepositories = filteredRepositories;
    renderFilters();
    applyCurrentFilter(filteredRepositories);
    renderProjects(COLLABORATION_REPOSITORIES, COLLABORATION_CONTAINER, 'collaboration');
  } catch (error) {
    if (PROJECTS_CONTAINER) {
      PROJECTS_CONTAINER.innerHTML = `
      <article class="project-card">
        <h3>GitHub projects unavailable</h3>
        <p>Repository data could not be loaded right now. The site structure is still ready for your projects.</p>
      </article>
    `;
    }

    renderFilters();
    renderProjects(COLLABORATION_REPOSITORIES, COLLABORATION_CONTAINER, 'collaboration');
  }
};

const setupRevealObserver = () => {
  const sections = document.querySelectorAll('.reveal');

  if (!('IntersectionObserver' in window)) {
    sections.forEach((section) => section.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.18 });

  sections.forEach((section) => observer.observe(section));
};

const setupActiveNav = () => {
  const links = document.querySelectorAll('.site-nav a');
  const sections = [...document.querySelectorAll('main section[id]')];

  if (!('IntersectionObserver' in window)) {
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) {
        return;
      }

      links.forEach((link) => {
        const active = link.getAttribute('href') === `#${entry.target.id}`;
        link.style.color = active ? '#17212e' : '';
        link.style.background = active ? 'var(--panel-soft)' : '';
        link.style.borderColor = active ? '#1c2633' : 'transparent';
      });
    });
  }, { threshold: 0.4 });

  sections.forEach((section) => observer.observe(section));
};

document.addEventListener('DOMContentLoaded', () => {
  setupRevealObserver();
  setupActiveNav();
  loadProjects();
});