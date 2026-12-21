
const $=s=>document.querySelector(s),q=$('header input'),list=$('#results'),out=$('output')
const icons={search:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0M16 16l6 6',bookmark:'M6 3h12v18l-6-4-6 4Z',group:'M3 4h13v12H3z M8 20h13V9',clock:'M4 7a9 9 0 1 1-1 8M3 3v5h5M12 7v5l4 2',folder:'M2 5h8l2 3h10v12H2Z',enter:'M20 5v10H4m5-5-5 5 5 5',time:'M12 3a9 9 0 1 1 0 18 9 9 0 1 1 0-18M12 7v5l3 2',grid:'M4 4h16v16H4ZM4 10h16M4 15h16M10 4v16',uni:'M2 9l10-5 10 5-10 5ZM6 12v5q6 5 12 0v-5M22 9v7',support:'M4 15v-3a8 8 0 0 1 16 0v5h-4v-6h4M4 11h4v6H4ZM20 17q0 4-8 4',lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3'}
const svg=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[k]+'"/></svg>'
$('#lens').innerHTML=svg('search')
function highlight(i){if(!rows.length)return;idx=(i+rows.length)%rows.length;list.querySelectorAll('button').forEach((b,j)=>{b.classList.toggle('active',j===idx);b.lastElementChild.style.visibility=j===idx?'visible':'hidden'});list.querySelector('.active')?.scrollIntoView({block:'nearest'})}
const narrow=matchMedia('(max-width:540px)')
function layout(){
 q.placeholder=filter>=0?'Search '+categories[filter]:narrow.matches?'Search Google':'Search Google, bookmarks and tabs'
 q.setAttribute('aria-label',q.placeholder)
}

const categories=['Bookmarks','Tab Groups','Recent']
const symbols=['bookmark','group','clock']
let filter=-1,idx=0,rows=[],data=[],revision=0
narrow.addEventListener('change',layout);layout()
let suggestions=[],pending,requestController
function google(text,title=text){
 return {type:3,title,url:'https://www.google.com/search?q='+encodeURIComponent(text)}
}
function updateSearch(event){
 layout()
 clearTimeout(pending)
 requestController?.abort()
 suggestions=[]
 draw(false)
 const term=q.value.trim()
 if(filter>=0 || event?.isComposing || term.length<2 || term.length>200 || /:\/\/|@/.test(term))return
 pending=setTimeout(async()=>{
  const controller=requestController=new AbortController()
  const timeout=setTimeout(()=>controller.abort(),2500)
  try{
   const url=new URL('https://suggestqueries.google.com/complete/search')
   url.search=new URLSearchParams({client:'firefox',q:term,oe:'utf-8'})
   const response=await fetch(url,{signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',redirect:'error'})
   if(!response.ok)return
   const result=await response.json()
   if(controller.signal.aborted || filter>=0 || q.value.trim()!==term || !Array.isArray(result?.[1]))return
   const seen=new Set([term.toLowerCase()])
   for(const value of result[1]){
    if(typeof value!=='string' || !value.trim() || seen.has(value.trim().toLowerCase()))continue
    seen.add(value.trim().toLowerCase())
    suggestions.push(google(value.trim()))
    if(suggestions.length===5)break
   }
   if(suggestions.length)draw()
  }catch{
   // The typed query and local results remain usable offline.
  }finally{clearTimeout(timeout)}
 },220)
}
function rowKey(item){
 return item && [item.type,item.group?.id ?? item.session ?? item.url,item.title,item.section].join('\n')
}
async function refresh(){
 const request=++revision
 const [tree,groups,sessions,tabs]=await Promise.all([
  chrome.bookmarks.getTree(),chrome.tabGroups.query({}),
  chrome.sessions.getRecentlyClosed({maxResults:25}),chrome.tabs.query({})
 ])
 if(request!==revision)return
 const items=[]
 function visit(node,path){
  if(node.url){
   if(/^https?:/i.test(node.url))items.push({type:0,title:node.title||node.url,url:node.url,section:path.join(' / ')||'Bookmarks'})
  }else for(const child of node.children||[])visit(child,node.title?[...path,node.title]:path)
 }
 visit(tree[0],[])
 for(const group of groups){
  const members=tabs.filter(t=>t.groupId===group.id)
  if(members.length)items.push({type:1,title:group.title||'Untitled group',section:'Tab Groups',group,tab:members.find(t=>t.active)||members[0]})
 }
 for(const {tab} of sessions)if(tab?.sessionId&&/^https?:/i.test(tab.url))items.push({type:2,title:tab.title||tab.url,url:tab.url,section:'Recently closed',session:tab.sessionId})
 data=items
 draw()
}
async function choose(i,newTab){
 const item=rows[i]
 if(!item)return
 try{
  if(item.group){
   await chrome.tabGroups.update(item.group.id,{collapsed:false})
   await chrome.tabs.update(item.tab.id,{active:true})
   await chrome.windows.update(item.tab.windowId,{focused:true})
  }else if(item.session)await chrome.sessions.restore(item.session)
  else if(newTab)await chrome.tabs.create({url:item.url})
  else location.assign(item.url)
 }catch{out.textContent='Could not open that item. Try again.';reload()}
}
function draw(preserve=true){
 const selected=preserve?rowKey(rows[idx]):null
 const term=q.value.trim().toLowerCase()
 list.replaceChildren()
 rows=[]
 $('nav').querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',i===filter))
 if(!term&&filter<0)return
 if(term&&filter<0){
  const heading=document.createElement('h2')
  heading.textContent='Google'
  list.append(heading)
  add(google(q.value.trim(),'Search Google for “'+q.value.trim()+'”'))
  for(const suggestion of suggestions)add(suggestion)
 }
 let section=''
 for(const r of data){
  if(filter>=0&&filter!==r.type)continue
  if(![r.title,r.section,r.url||''].join(' ').toLowerCase().includes(term))continue
  if(section!==r.section){
   section=r.section
   const h=document.createElement('h2')
   h.innerHTML=svg(r.type===0?'folder':symbols[r.type])
   h.append(section)
   list.append(h)
  }
  add(r)
 }
 if(!rows.length)list.innerHTML='<p>No matches</p>'
 highlight(selected?Math.max(0,rows.findIndex(row=>rowKey(row)===selected)):0)
}
function add(r){
 const i=rows.push(r)-1,b=document.createElement('button')
 b.innerHTML='<span class="logo" style="--c:#565786">'+svg(symbols[r.type]||'search')+'</span><span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis"></span>'+svg('enter')
 b.children[1].textContent=r.title
 b.title=r.title
 b.onclick=e=>choose(i,e.metaKey)
 list.append(b)
}
categories.forEach((name,i)=>{
 const b=document.createElement('button')
 b.innerHTML=svg(symbols[i])+name
 b.onclick=()=>{filter=filter===i?-1:i;q.value='';updateSearch();q.focus()}
 $('nav').append(b)
})
function clearSearch(){q.value='';filter=-1;updateSearch();q.focus()}
$('#clear').onclick=clearSearch
q.oninput=updateSearch
q.oncompositionend=()=>updateSearch()
q.onkeydown=e=>{
 if(e.isComposing||!['ArrowUp','ArrowDown','Escape','Enter'].includes(e.key))return
 e.preventDefault()
 if(e.key==='Escape')clearSearch()
 else if(e.key==='Enter')choose(idx,e.metaKey)
 else highlight(idx+(e.key==='ArrowDown'?1:-1))
}
function reload(){refresh().catch(()=>out.textContent='Chrome data unavailable.')}
for(const api of [chrome.bookmarks,chrome.sessions,chrome.tabGroups,chrome.tabs]){
 for(const event of ['onCreated','onRemoved','onChanged','onMoved','onUpdated'])api[event]?.addListener((id,change)=>{
  if(api!==chrome.tabs||event!=='onUpdated'||change.groupId!==undefined)reload()
 })
}
draw()
reload()
