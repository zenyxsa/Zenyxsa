// This module is only used by --live. The token never enters the SVGs.
const query = `query Profile($login: String!, $cursor: String, $first: Boolean!) {
  user(login: $login) {
    createdAt
    contributionsCollection @include(if: $first) {
      totalCommitContributions totalPullRequestContributions totalIssueContributions
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date contributionLevel } }
      }
    }
    repositories(first: 50, after: $cursor, ownerAffiliations: [OWNER],
      privacy: PUBLIC, isFork: false, orderBy: {field: PUSHED_AT, direction: DESC}) {
      pageInfo { endCursor hasNextPage }
      nodes {
        name stargazerCount primaryLanguage { name }
        defaultBranchRef { name target { ... on Commit { abbreviatedOid committedDate } } }
        languages(first: 20, orderBy: {field: SIZE, direction: DESC}) {
          edges { size node { name } }
        }
      }
    }
  }
}`;

const levels = ['NONE','FIRST_QUARTILE','SECOND_QUARTILE','THIRD_QUARTILE','FOURTH_QUARTILE'];
export const monthYear = iso => new Date(iso).toLocaleDateString('en-US',
  { month:'short',year:'numeric',timeZone:'UTC' });

function splitLanguages(repos) {
  const bytes = new Map();
  for (const repo of repos) for (const {node,size} of repo.languages.edges)
    bytes.set(node.name, (bytes.get(node.name) || 0)+size);
  const sorted = [...bytes].sort((a,b) => b[1]-a[1]);
  const total = sorted.reduce((sum,v)=>sum+v[1],0);
  if (!total) return [];
  if (sorted.length>4) {
    const rest = sorted.splice(3).reduce((sum,v)=>sum+v[1],0);
    sorted.push(['Other',rest]);
  }
  // Largest remainders ensure the chart always contains exactly 100 tiles.
  const parts = sorted.map(([name,amt])=>[name,100*amt/total]);
  let left = 100 - parts.reduce((sum,v)=>sum+Math.floor(v[1]),0);
  const order = parts.map(([,n],i)=>[i,n%1]).sort((a,b)=>b[1]-a[1]);
  for (const [i] of order.slice(0,left)) parts[i][1] += 1;
  return parts.map(([k,v])=>[k,Math.floor(v)]).filter(([,n])=>n>0);
}

export async function fetchProfile(profile,token) {
  if (!token) throw Error('Set GITHUB_TOKEN to refresh, or omit --live to build offline.');
  const repos = [];
  let cursor = null, stats, since;
  do {
    const res = await fetch('https://api.github.com/graphql', {
      method:'POST', signal:AbortSignal.timeout(30000),
      headers:{Authorization:'Bearer '+token,'Content-Type':'application/json','User-Agent':'profile-squares'},
      body:JSON.stringify({query,variables:{login:profile.username,cursor,first:cursor===null}})
    });
    if (!res.ok) throw Error('GitHub returned HTTP '+res.status);
    const {data,errors} = await res.json();
    if (errors?.length) throw Error(errors.map(e=>e.message).join(' | '));
    const u = data?.user;
    if (!u) throw Error('GitHub could not find '+profile.username);
    stats ??= u.contributionsCollection;
    since = u.createdAt.slice(0,4);
    repos.push(...u.repositories.nodes);
    const page = u.repositories.pageInfo;
    cursor = page.hasNextPage ? page.endCursor : null;
  } while (cursor);
  const days = stats.contributionCalendar.weeks.flatMap(w=>w.contributionDays);
  if (!days.length) throw Error('Empty contribution calendar from GitHub.');
  const current = repos.filter(r=> r.name.toLowerCase()!==profile.username.toLowerCase()
    && r.defaultBranchRef?.target?.committedDate)
    .sort((a,b)=> b.defaultBranchRef.target.committedDate.localeCompare(a.defaultBranchRef.target.committedDate))
    .slice(0,3);
  const recent = current.map(({name,defaultBranchRef:{target}})=>
    [target.abbreviatedOid, name, monthYear(target.committedDate)]);
  const projects = profile.projects.map(p=>{
    const r = repos.find(r=>r.name.toLowerCase()===p.name.toLowerCase());
    return r ? {...p,language:r.primaryLanguage?.name || p.language,stars:r.stargazerCount} : p;
  });
  return {
    recent, since, projects, branch:current[0]?.defaultBranchRef.name || 'main',
    counters:[stats.totalCommitContributions,stats.totalPullRequestContributions,
      stats.totalIssueContributions,repos.reduce((n,r)=>n+r.stargazerCount,0),repos.length],
    languages:splitLanguages(repos),
    total:stats.contributionCalendar.totalContributions, through:days.at(-1).date,
    from:days[0].date,
    activity:Object.fromEntries(days.map(d=>[d.date,levels.indexOf(d.contributionLevel)]).filter(([,n])=>n>0))
  };
}

const DAY = 86400000;
const dateKey = d => new Date(d).toISOString().slice(0,10);
export function calendar({activity,through,from}) {
  const end = Date.parse(through), start = from ? Date.parse(from) : end - DAY*364;
  const firstSunday = start-new Date(start).getUTCDay()*DAY;
  const days = [];
  let run=0, longest=0, bestEnd=-1;
  for(let t=firstSunday;t<=end;t+=DAY) {
    const key = dateKey(t), value = t>=start ? activity[key] || 0 : 0;
    days.push({key,value});
    run = value ? run+1 : 0;
    if (run>0 && run>=longest) {longest=run; bestEnd=days.length-1;}
  }
  const best = bestEnd<0 ? [] : days.slice(bestEnd+1-longest,bestEnd+1).map(d=>d.key);
  return {days, current:run, longest, best};
}
