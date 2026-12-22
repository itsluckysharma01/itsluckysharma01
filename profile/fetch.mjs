import {readFile,writeFile,mkdir} from 'node:fs/promises'
const token=process.env.GITHUB_TOKEN
if(!token){
  console.log('No GITHUB_TOKEN. Keeping cached data or labelled samples.')
  process.exit(0)
}
const {username}=JSON.parse(await readFile('profile/config.json'))
async function query(fields,variables={}){
  const response=await fetch('https://api.github.com/graphql',{
    method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
    body:JSON.stringify({query:'query { user(login:'+JSON.stringify(username)+'){'+fields+'} }',variables})
  })
  const {data,errors}=await response.json()
  if(!response.ok||errors||!data?.user) throw Error(JSON.stringify(errors||response.status))
  return data.user
}
const {followers,contributionsCollection:c}=await query(`
 followers{totalCount}
 contributionsCollection{
 totalCommitContributions totalPullRequestContributions totalIssueContributions
 contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}
 }`)
const result={username,followers:followers.totalCount,commits:c.totalCommitContributions,
  prs:c.totalPullRequestContributions,issues:c.totalIssueContributions,stars:0,repos:0,
  languages:{},total:c.contributionCalendar.totalContributions,
  days:c.contributionCalendar.weeks.flatMap(w=>w.contributionDays.map(d=>[d.date,d.contributionCount]))}
const page='pageInfo{hasNextPage endCursor}'
const langs=cursor=>`languages(first:100,after:${JSON.stringify(cursor)}){edges{size node{name}} ${page}}`
let cursor=null
do {
  const {repositories:r}=await query(`repositories(first:30,privacy:PUBLIC,ownerAffiliations:[OWNER],after:${JSON.stringify(cursor)}){
    totalCount nodes{name stargazerCount isFork ${langs(null)}} ${page}}`)
  result.repos=r.totalCount
  for(const repo of r.nodes){
    result.stars+=repo.stargazerCount
    if(repo.isFork) continue
    let l=repo.languages
    while(l){
      for(const {node,size} of l.edges) result.languages[node.name]=(result.languages[node.name]||0)+size
      if(!l.pageInfo.hasNextPage) break
      l=(await query(`repository(name:${JSON.stringify(repo.name)}){${langs(l.pageInfo.endCursor)}}`)).repository.languages
    }
  }
  cursor=r.pageInfo.hasNextPage?r.pageInfo.endCursor:null
} while(cursor)
await mkdir('profile/data',{recursive:true})
await writeFile('profile/data/github.json',JSON.stringify(result,null,2))
