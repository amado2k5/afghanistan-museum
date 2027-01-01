import { agesOfPlace } from '#engine/site/kit/parts.ts'
import { apiPage } from '#engine/site/kit/api-page.ts'
import { head } from '#engine/site/kit/head.ts'
import type { Museum } from '#engine/site/kit/museum.ts'
import { recordView } from '#engine/site/kit/views.ts'
import { apiFileOf } from '#engine/site/lib/api-address.ts'
import { typefaceCredits } from '#engine/site/lib/assets.ts'
import { guides } from '#engine/site/lib/guides.ts'
import { h, type Raw } from '#engine/site/lib/html.ts'
import { Notes, prose } from '#engine/site/lib/prose.ts'
import { raw } from "#engine/site/lib/html.ts"
import { footLinks } from '#engine/site/lib/foot-links.ts'

const giving = [["PayPal", "https://www.paypal.com/donate/?business=KHXBWQAVZK3VE&no_recurring=0&item_name=Support+islam.museum%21+An+ad-free%2C+open-source+archive+mapping+14+centuries+of+Islamic+history%2C+figures%2C+and+heritage.&currency_code=CAD"], ["GoFundMe", "https://www.gofundme.com/f/help-keep-islammuseum-free-for-everyone"], ["LaunchGood", "https://www.launchgood.com/v4/campaign/build_the_worlds_first_open_digital_museum_of_islam_islammuseum"], ["Buy Me a Coffee", "https://buymeacoffee.com/islammuseum"], ["Patreon (monthly membership)", "https://www.patreon.com/14118699/join"], ["GitHub Sponsors (monthly or once)", "https://github.com/sponsors/amado2k5"], ["Raisely (monthly or once)", "https://build-islam-museum.raiselysite.com/"]]
const help = h`<nav aria-label="Museum information"><a href="/about/">About</a><a href="/about/volunteer/">Volunteer</a><a href="https://shop.islam.museum/">Shop</a><a href="/about/donate/">Donate</a></nav>`
const nav = h`<nav aria-label="Explore">
  <a href="/story/five-traces/">Five traces</a><a href="/map/">Positions</a>
  <a href="/chronology/">Chronology</a><a href="/trace-index/monument/">Index</a>
  <a href="/search/">Find a trace</a>
</nav>`
const brand = h`<a class="brand" href="/"><img src="/emblem.svg" alt="" width="44" height="44">The Ground Line · Afghanistan</a>`

export default {
  standsFor: { period: r => '/chronology/'+r.slug+'/' },
  styles: { sheet: ['line.css','fonts.css'] },
  firstFonts: ['Bitter','Onest'],
  engineScripts: ['search-keys.js','theme.js'],
  themeColour: { dark:'#352420', light:'#F2D3CA' },
  pages(ctx) {
    const list = [...ctx.store.byId.values()].filter(r => !r.low && r.cls !== 'media')
    const byName = list.slice().sort((a,b) => a.label.localeCompare(b.label,'en'))
    const get = (id:string) => ctx.store.byId.get(id)!
    const link = (r:typeof list[number]) => h`<a href="${r.url}">${r.label}</a>`
    const links = (items:typeof list) => h`<ul>${items.map(r => h`<li>${link(r)}</li>`)}</ul>`
    const views = new Map(list.map(r => [r.id, recordView(ctx.store,r)]))
    const layout = (url:string, title:string, body:Raw) => {
      const rec = list.find(r => r.url === url)
      const view = rec ? views.get(rec.id) : undefined
      const data = apiFileOf(url)
      const pageHead = head(ctx.museum,{url,title:view?.fullTitle ?? title,early:['/assets/theme.js'],index:url!=='/404.html',...(view?{desc:view.description,jsonLd:view.jsonLd}:{})})
      return h`<!doctype html><html lang="en" dir="ltr"><head>${pageHead}</head><body>
        <a class="skip" href="#main">Skip to content</a>
        <header class="site-head">${brand}${nav}<button id="tone" type="button">Change theme</button></header>
        <main id="main" tabindex="-1">${body}${data?h`<p><a type="application/json" href="${data}">Record data (JSON)</a></p>`:''}</main>
        <footer class="site-foot">${brand}${help}<nav aria-label="Policies"><a href="/about/method/">How we read the evidence</a>
        <a href="/about/privacy/">Privacy</a><a href="/about/licences/">Licences</a><a href="/about/api/">API and MCP</a></nav><ul>${raw(footLinks())}</ul></footer><script type="module" src="/assets/tone.js"></script>
      </body></html>`.s
    }
    const page = (url:string,title:string,body:Raw,family:string) => ctx.page(url,layout(url,title,body),{family})
    ctx.notFound(layout('/404.html','Page unavailable',h`<h1>Page unavailable</h1><a href="/">Return to the line</a>`))
    page('/','The Ground Line',h`<p>Afghanistan</p><h1>The Ground Line</h1>
      <p>At Jam, a section of brick paving survives beneath river sediment. In Kabul, a garden survey counts columns and a library catalogue describes the work of preserving books.</p>
      <p><a href="/story/five-traces/">Trace the evidence</a></p>
      <h2>Start with a place</h2>${links(ctx.records('place').filter(r=>r.kind!=='province'))}
      <h2>Follow the records</h2><a href="/linked-traces/">The minaret and its builder</a>`,'home')
    page('/map/','Positions',h`<h1>Positions</h1><p>North is up. These two points show the relative positions of Jam and Kabul.</p>
      <div class="field"><span class="jam">${link(get('place/jam'))}</span><span class="kabul">${link(get('place/kabul'))}</span></div>
      <p>Use the place records for coordinates and their sources.</p>
      <h2>Provinces</h2><p>Approximate points from <a href="https://openadmindata.org/af/provinces/">Open Admin Data</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. The points mark labels.</p>
      ${links(byName.filter(r=>r.kind==='province'))}`,'map')
    page('/chronology/','Chronology',h`<h1>Chronology</h1><h2>Documentation</h2>${links(ctx.records('period'))}
      <h2>Earlier history</h2>${link(get('state/ghurids'))}`,'age-index')
    page('/linked-traces/','The minaret and its builder',h`<h1>The minaret and its builder</h1>
      <p>UNESCO attributes ${link(get('monument/jam-minaret'))} to ${link(get('person/ghiyas-al-din'))}.</p>
      <p>Read ${link(get('source/af-minaret'))} for the date and attribution.</p>`,'pair')
    const groups = [...new Set(list.map(r=>r.cls))].sort()
    for (const cls of groups) page('/trace-index/'+cls+'/','Index · '+cls,h`<h1>Index</h1>
      <nav aria-label="Classes">${groups.map(c=>h`<a href="/trace-index/${c}/">${c}</a>`)}</nav>
      <h2>${cls}</h2>${links(byName.filter(r=>r.cls===cls))}`,'by-name')
    page('/search/','Find a trace',h`<h1>Find a trace</h1>
      <form action="/search/" role="search"><label for="q">Search the evidence</label><div><input id="q" type="search" dir="auto" autocomplete="off"><button>Search</button></div></form>
      <p>Try <a href="/search/#q=Jam">Jam</a> or <a href="/search/#q=Kabul">Kabul</a>.</p>
      <nav aria-label="Subject guides" id="subjects">${guides(ctx.store).map(g=>h`<h2>${g.title}</h2><ol>${g.links.map(l=>h`<li><a href="${l.url}">${l.label}</a></li>`)}</ol>`)}</nav>
      <h2 id="find-status" data-fills="search" role="status" aria-atomic="true">All <span data-claim="records">${list.length}</span> records</h2>
      <a id="clear" hidden href="/search/">Clear</a>
      <ul id="results">${byName.map(r=>h`<li data-extra="${JSON.stringify((r.names??[]).map(n=>n.t))}"><small>${r.cls}</small> ${link(r)} <span dir="auto"></span></li>`)}</ul>
      <script type="module" src="/assets/trace-search.js"></script>`,'search')
    for (const r of list) {
      const back = h`<p><a href="/trace-index/${r.cls}/">Index · ${r.cls}</a> · <a href="/">Return to the line</a></p>`
      if (r.cls==='story') {
        const story=ctx.store.stories.get(r.slug)!
        const notes=new Notes()
        const intro=prose(story.intro,notes)
        const sections=story.parts.map(p=>h`<h2 id="s-${p.n}">${p.title}</h2>${prose(p.text,notes)}`)
        page(r.url,r.label,h`<h1>${r.label}</h1>${intro}${sections}
          <h2>Records</h2>${links(['monument/jam-paving','monument/jam-minaret','monument/topdara','place/bamiyan-valley','monument/chihilsitoon','holder/national-archives'].map(get))}
          <h2>Sources</h2><ol>${notes.list.map((n,i)=>h`<li id="src-${i+1}">${link(get(n.id))} · ${n.loc}</li>`)}</ol>${back}`,'record')
        continue
      }
      const view=views.get(r.id)!
      const related=list.filter(o=>o.id!==r.id && (o.src?.some(s=>s.id===r.id)||r.rel?.some(e=>e[1]===o.id)||o.rel?.some(e=>e[1]===r.id)))
      const refs=r.cls==='period'?view.sources:r.src?.filter(s=>s.id!==r.id)??[]
      page(r.url,r.label,h`<p>${r.cls}</p><h1>${r.label}</h1><p>${r.desc}</p>
        ${r.cls==='period'?view.account:r.x?.summary?h`<p id="h-account">${r.x.summary}</p>`:''}
        ${r.names?.map(n=>h`<p><bdi lang="${n.lang}" dir="rtl">${n.t}</bdi></p>`)}
        ${r.geo?h`<p>${r.geo[0]}° N, ${r.geo[1]}° E</p><a href="/map/">Positions</a>`:''}
        ${r.kind==='province'?h`<h2>Documentation</h2>${agesOfPlace(ctx.store,view.lines)}`:''}
        ${r.cls==='source'?h`<p><a href="${r.page}">Read the source</a></p><p>${r.src?.[0]?.loc}</p><p>${r.x?.terms}</p>`:''}
        ${r.cls==='period'?h`<h2>Events</h2>${links(ctx.records('event'))}`:''}
        ${related.length?h`<h2>Related records</h2>${links(related)}`:''}
        ${refs.length?h`<h2>Sources</h2><ol>${refs.map((s,i)=>h`<li id="src-${i+1}">${link(get(s.id))} · ${s.loc}</li>`)}</ol>`:''}${back}`,'record')
    }
    const contact=h`<a href="mailto:afghanistan@islam.museum">afghanistan@islam.museum</a>`
    page('/about/','About',h`<h1>About The Ground Line</h1><p>Read about sites and collections in Afghanistan. AI agents built this museum. No human historian has reviewed its texts. Send questions or corrections to ${contact}.</p>`,'about')
    page('/about/method/','How we read the evidence',h`<h1>How we read the evidence</h1><p>AI agents built this museum. No human historian has reviewed its texts. Follow each reference to the publisher. The report at Jam distinguishes the brickwork the team found from its interpretation of the building.</p>`,'method')
    page('/about/privacy/','Privacy',h`<h1>Privacy</h1><p>Search runs in your browser. Your theme stays in local storage. The host adds /.webmcp/bridge.js for compatible browsers. An email to ${contact} sends your address and message.</p>`,'about')
    page('/about/volunteer/','Volunteer',h`<h1>Volunteer</h1><p>Can you identify a catalogue entry for a book published in Kabul? Send its title and the catalogue reference to ${contact}. Volunteering is unpaid.</p>`,'about')
    page('/about/donate/','Donate',h`<h1>Donate</h1><p>Support islam.museum.</p><ul>${giving.map(([name,url])=>h`<li><a href="${url}">${name}</a></li>`)}</ul>`,'about')
    page('/about/licences/','Licences',h`<h1>Licences</h1><p>The museum retains rights to its original text and artwork. See each source record for its terms.</p><h2>Typefaces</h2><ul>${typefaceCredits().map(f=>h`<li>${f.family} · Cut from ${f.cutFrom} · ${f.copyright} ${f.licence?h`<a href="${f.licence}">Licence</a>`:''}</li>`)}</ul>`,'about')
    const api=apiPage(ctx.store)
    page('/about/api/',api.title,h`<h1>${api.title}</h1>${api.body}`,'about')
  }
} satisfies Museum
