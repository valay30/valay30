import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const configPath = path.join(__dirname, 'config.json');
const outDir = path.join(__dirname, 'data');
const outFile = path.join(outDir, 'github.json');

const token = process.env.GITHUB_TOKEN;
if (!token) {
  console.log('No GITHUB_TOKEN found; skipping GitHub data fetch. Render will use sample data.');
  process.exit(0);
}

const config = JSON.parse(await fs.readFile(configPath, 'utf8'));
const username = config.username;

const query = `
query($login: String!) {
  user(login: $login) {
    login
    name
    followers {
      totalCount
    }
    repositories(first: 100, ownerAffiliations: OWNER, isFork: false, orderBy: { field: UPDATED_AT, direction: DESC }) {
      totalCount
      nodes {
        name
        stargazerCount
        forkCount
        languages(first: 10, orderBy: { field: SIZE, direction: DESC }) {
          edges {
            size
            node {
              name
              color
            }
          }
        }
      }
    }
    pullRequests(states: [OPEN, CLOSED, MERGED]) {
      totalCount
    }
    issues(states: [OPEN, CLOSED]) {
      totalCount
    }
    contributionsCollection {
      totalCommitContributions
      totalPullRequestContributions
      totalIssueContributions
      restrictedContributionsCount
      contributionCalendar {
        totalContributions
        weeks {
          contributionDays {
            date
            contributionCount
            contributionLevel
          }
        }
      }
    }
  }
}
`;

const response = await fetch('https://api.github.com/graphql', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
    'User-Agent': `${username}-profile-cards`,
  },
  body: JSON.stringify({ query, variables: { login: username } }),
});

if (!response.ok) {
  const text = await response.text();
  throw new Error(`GitHub GraphQL API failed (${response.status}): ${text}`);
}

const payload = await response.json();
if (payload.errors?.length) {
  throw new Error(`GitHub GraphQL errors: ${JSON.stringify(payload.errors)}`);
}

const user = payload.data?.user;
if (!user) {
  throw new Error(`GitHub user "${username}" not found.`);
}

const repos = user.repositories.nodes ?? [];
const totalStars = repos.reduce((sum, r) => sum + (r.stargazerCount ?? 0), 0);

const langMap = new Map();
for (const repo of repos) {
  for (const edge of repo.languages?.edges ?? []) {
    const name = edge.node?.name;
    const size = edge.size ?? 0;
    if (!name || size <= 0) continue;
    langMap.set(name, (langMap.get(name) ?? 0) + size);
  }
}

const languages = [...langMap.entries()]
  .map(([name, size]) => ({ name, size }))
  .sort((a, b) => b.size - a.size);

const totalLangBytes = languages.reduce((sum, l) => sum + l.size, 0);
const languagesWithPct = languages.map((l) => ({
  name: l.name,
  size: l.size,
  percent: totalLangBytes > 0 ? (l.size / totalLangBytes) * 100 : 0,
}));

const calendarWeeks = user.contributionsCollection?.contributionCalendar?.weeks ?? [];
const days = calendarWeeks.flatMap((w) => w.contributionDays ?? []);

const output = {
  isSample: false,
  fetchedAt: new Date().toISOString(),
  username: user.login,
  stats: {
    commits:
      (user.contributionsCollection?.totalCommitContributions ?? 0) +
      (user.contributionsCollection?.restrictedContributionsCount ?? 0),
    prs: user.pullRequests?.totalCount ?? 0,
    issues: user.issues?.totalCount ?? 0,
    stars: totalStars,
    repos: user.repositories?.totalCount ?? 0,
    followers: user.followers?.totalCount ?? 0,
  },
  languages: languagesWithPct,
  contributions: {
    total: user.contributionsCollection?.contributionCalendar?.totalContributions ?? 0,
    weeks: calendarWeeks,
    days,
  },
};

await fs.mkdir(outDir, { recursive: true });
await fs.writeFile(outFile, JSON.stringify(output, null, 2) + '\n', 'utf8');
console.log(`Saved GitHub data for ${username} to ${path.relative(rootDir, outFile)}`);
