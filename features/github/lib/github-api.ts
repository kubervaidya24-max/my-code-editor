// Helper to make authenticated requests to GitHub API
const githubFetch = async (
  endpoint: string,
  token: string | null,
  options: RequestInit = {}
) => {
  const headers = new Headers(options.headers || {});
  headers.set("Accept", "application/vnd.github.v3+json");
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`https://api.github.com${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    let message = response.statusText;
    try {
      const errorData = await response.json();
      message = errorData.message || message;
    } catch {}
    throw new Error(`GitHub API Error (${response.status}): ${message}`);
  }

  return response.json();
};

export const fetchTree = async (
  owner: string,
  repo: string,
  branch: string,
  token: string | null
) => {
  return githubFetch(`/repos/${owner}/${repo}/git/trees/${branch}?recursive=1`, token);
};

export const fetchBlob = async (
  owner: string,
  repo: string,
  sha: string,
  token: string | null
) => {
  const data = await githubFetch(`/repos/${owner}/${repo}/git/blobs/${sha}`, token);
  // GitHub returns base64 encoded content
  return decodeURIComponent(escape(atob(data.content)));
};

export const createBlob = async (
  owner: string,
  repo: string,
  content: string,
  token: string
) => {
  return githubFetch(`/repos/${owner}/${repo}/git/blobs`, token, {
    method: "POST",
    body: JSON.stringify({
      content: btoa(unescape(encodeURIComponent(content))),
      encoding: "base64",
    }),
  });
};

export const getRef = async (
  owner: string,
  repo: string,
  branch: string,
  token: string | null
) => {
  return githubFetch(`/repos/${owner}/${repo}/git/ref/heads/${branch}`, token);
};

export const createTree = async (
  owner: string,
  repo: string,
  baseTreeSha: string,
  tree: Array<{ path: string; mode: string; type: string; sha: string }>,
  token: string
) => {
  return githubFetch(`/repos/${owner}/${repo}/git/trees`, token, {
    method: "POST",
    body: JSON.stringify({
      base_tree: baseTreeSha,
      tree,
    }),
  });
};

export const createCommit = async (
  owner: string,
  repo: string,
  message: string,
  treeSha: string,
  parentSha: string,
  token: string
) => {
  return githubFetch(`/repos/${owner}/${repo}/git/commits`, token, {
    method: "POST",
    body: JSON.stringify({
      message,
      tree: treeSha,
      parents: [parentSha],
    }),
  });
};

export const updateReference = async (
  owner: string,
  repo: string,
  branch: string,
  commitSha: string,
  token: string
) => {
  return githubFetch(`/repos/${owner}/${repo}/git/refs/heads/${branch}`, token, {
    method: "PATCH",
    body: JSON.stringify({
      sha: commitSha,
      force: false,
    }),
  });
};
