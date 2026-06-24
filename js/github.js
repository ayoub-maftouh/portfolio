window.GitHubService = {
  async fetchRepositories(username, limit = 6) {
    const response = await fetch(`https://api.github.com/users/${username}/repos?sort=updated&per_page=100`, {
      headers: {
        Accept: 'application/vnd.github+json'
      }
    });

    if (!response.ok) {
      throw new Error('Failed to load repositories');
    }

    const repositories = await response.json();
    return repositories
      .filter((repository) => !repository.fork)
      .sort((left, right) => new Date(right.updated_at) - new Date(left.updated_at))
      .slice(0, limit);
  }
};