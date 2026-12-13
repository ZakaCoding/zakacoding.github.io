// Refresh public/data/github-contributions.json for the home page graph.
//
// Uses the GitHub CLI's own login (`gh api graphql`), so no token is read or
// printed here. When gh is missing or offline, the committed snapshot stays and
// the build carries on. Between deploys, the daily workflow on main
// (.github/workflows/github-contributions.yml) writes the same file shape to
// gh-pages; keep the two in step.
import { execFile } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { promisify } from 'node:util';

const run = promisify(execFile);
const login = process.env.GITHUB_CONTRIB_LOGIN || 'ZakaCoding';
const out = 'public/data/github-contributions.json';
const levels = { NONE: 0, FIRST_QUARTILE: 1, SECOND_QUARTILE: 2, THIRD_QUARTILE: 3, FOURTH_QUARTILE: 4 };
const query = `query($login: String!) { user(login: $login) { contributionsCollection { contributionCalendar {
  totalContributions weeks { contributionDays { date contributionCount contributionLevel } } } } } }`;

try {
  const { stdout } = await run('gh', ['api', 'graphql', '-f', `query=${query}`, '-F', `login=${login}`], { timeout: 20_000 });
  const calendar = JSON.parse(stdout).data.user.contributionsCollection.contributionCalendar;
  const weeks = calendar.weeks.map((week) => week.contributionDays.map((day) => [day.contributionCount, levels[day.contributionLevel] ?? 0]));
  const data = {
    login,
    total: calendar.totalContributions,
    start: calendar.weeks[0].contributionDays[0].date,
    updatedAt: new Date().toISOString(),
    weeks,
  };
  await mkdir('public/data', { recursive: true });
  await writeFile(out, `${JSON.stringify(data)}\n`);
  console.log(`GitHub contributions: ${data.total} in the last year (${weeks.length} weeks).`);
} catch (error) {
  console.warn(`GitHub contributions not refreshed, keeping ${out}: ${error.message.split('\n')[0]}`);
}
