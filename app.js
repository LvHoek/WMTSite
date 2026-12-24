(() => {
  const $ = (id) => document.getElementById(id);
  const cfg = window.WMT_CONFIG || {};
  const supabaseUrl = String(cfg.SUPABASE_URL || '').trim().replace(/\/$/, '');
  const supabaseKey = String(cfg.SUPABASE_ANON_KEY || '').trim();
  const configured = /^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(supabaseUrl) &&
    /^(sb_publishable_[A-Za-z0-9_-]+|eyJ[A-Za-z0-9._-]+)$/.test(supabaseKey);
  let db = null, currentUser = null, currentProfile = null, currentCategory = null, currentTopic = null;

  const demoMembers = ['tristov', 'bazz', 'nappie', 'jaxx', 'markieke', 'crool', 'wiske'];
  const demoCategories = [
    {name:'Algemeen',slug:'algemeen',description:'Algemene gesprekken'},
    {name:'Onzin & slap geouwehoer',slug:'onzin',description:'Voor alles en niets'},
    {name:'Muziek',slug:'muziek',description:'Muziek en bands'},
    {name:'Uitgaan',slug:'uitgaan',description:'Feestjes en afspraken'},
    {name:"Foto's",slug:'fotos',description:"Foto's en herinneringen"},
    {name:'Carnaval',slug:'carnaval',description:'Carnaval en LLLB'}
  ];
  const demoTopics = [
    {
      id:'demo-stappen',
      slug:'uitgaan',
      title:'Stappen',
      author:'jaxx',
      created_at:'1999-11-17T19:14:00Z',
      posts:[
        {
          author:'jaxx',
          created_at:'1999-11-17T19:14:00Z',
          body:'Wie heeft er zin om binnenkort weer eens te gaan stappen? Lijkt me gezellig om met een groep op pad te gaan. Wie is erbij?'
        },
        {
          author:'nappie',
          created_at:'1999-11-17T19:32:00Z',
          body:'Ik heb wel zin! We moeten alleen nog even afspreken waar en wanneer.'
        },
        {
          author:'markieke',
          created_at:'1999-11-18T10:06:00Z',
          body:'Gezellig, ik ben ook wel in. Laat maar weten wat de plannen worden.'
        }
      ]
    },
    {
      id:'demo-bands-illusion',
      slug:'algemeen',
      title:'75 bands',
      author:'nappie',
      created_at:'1999-10-17T18:00:00Z',
      posts:[
        {
          author:'nappie',
          profileLabel:'Lid sinds 1998',
          created_at:'1999-10-17T18:00:00Z',
          body:'Ik kwam een plaatje tegen waar allemaal bandnamen in verstopt zitten. Hoeveel kunnen jullie er vinden?',
          imageUrl:'https://www.teafortwo.ru/myimages/picquest/75bands.jpg',
          imageFallbacks:['https://i207.photobucket.com/albums/bb234/vurdlak8/illusions/75bands.jpg?height=525&mode=max&width=701','https://classic.dryang.org/flash/files/75_Bands_upscale_2300x1344.jpg'],
          imageAlt:'Optische puzzel met 75 verborgen bandnamen'
        }
      ]
    }
    ,{
      id:'demo-carnaval-1999',
      slug:'carnaval',
      title:'Carnaval 1999',
      author:'bazz',
      created_at:'1999-02-14T14:40:00Z',
      posts:[
        {
          author:'bazz',
          created_at:'1999-02-14T14:40:00Z',
          body:'Wat een stel bij elkaar! Volgens mij hebben we ons weer prima vermaakt. Wie heeft deze foto eigenlijk gemaakt?',
          imageUrl:'carnaval-1999.webp',
          imageAlt:'Groepsfoto tijdens carnaval 1999, met blauwe en gele ballonnen'
        },
        {
          author:'crool',
          created_at:'1999-02-14T14:52:00Z',
          body:'Haha, wat een foto. Je moet wel even zoeken voordat je iedereen gevonden hebt!'
        },
        {
          author:'wiske',
          created_at:'1999-02-14T15:08:00Z',
          body:'Deze is leuk! Die ballonnen zijn ook niet te missen. Deze foto moeten we bewaren.'
        },
        {
          author:'jaxx',
          created_at:'1999-02-14T15:21:00Z',
          body:'Volgend jaar weer zo’n club bij elkaar? Ik zeg doen!'
        }
      ]
    }
  ];

  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  // WMTsite draait op een gesimuleerde kalender. Op 24-12-2026 (Amsterdam)
  // begint de site op 24-12-1999; elke volgende Amsterdamse kalenderdag
  // schuift de WMT-kalender precies één dag vooruit.
  const TIME_ZONE = 'Europe/Amsterdam';
  const REAL_START_DAY = Date.UTC(2026, 11, 24);
  const VIRTUAL_START_DAY = Date.UTC(1999, 11, 24);
  const DAY_MS = 24 * 60 * 60 * 1000;

  function zonedParts(value) {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: TIME_ZONE, year:'numeric', month:'2-digit', day:'2-digit',
      hour:'2-digit', minute:'2-digit', second:'2-digit', hourCycle:'h23'
    }).formatToParts(value instanceof Date ? value : new Date(value));
    return Object.fromEntries(parts.filter(p => p.type !== 'literal').map(p => [p.type, Number(p.value)]));
  }

  function virtualDateFor(value) {
    const part = zonedParts(value);
    const actualDay = Date.UTC(part.year, part.month - 1, part.day);
    const dayOffset = Math.floor((actualDay - REAL_START_DAY) / DAY_MS);
    return new Date(VIRTUAL_START_DAY + dayOffset * DAY_MS +
      ((part.hour * 60 + part.minute) * 60 + part.second) * 1000);
  }

  const date = (value) => new Date(value).toLocaleString('nl-NL', {
    timeZone: TIME_ZONE, dateStyle:'short', timeStyle:'short'
  });
  const liveDate = (value) => virtualDateFor(value).toLocaleString('nl-NL', {
    timeZone:'UTC', dateStyle:'short', timeStyle:'short'
  });

  function updateSiteClock() {
    const now = virtualDateFor(new Date());
    const label = new Intl.DateTimeFormat('nl-NL', {
      timeZone:'UTC', weekday:'long', day:'numeric', month:'long', year:'numeric'
    }).format(now);
    const clock = $('siteClock');
    if (clock) clock.textContent = `Vandaag is het ${label}`;
  }
  updateSiteClock();
  setInterval(updateSiteClock, 30_000);
  const show = (id) => $(id).classList.remove('hidden');
  const hide = (id) => $(id).classList.add('hidden');
  const toast = (message) => { $('toast').textContent = message; show('toast'); setTimeout(() => hide('toast'), 4200); };
  const err = (id, message) => { $(id).textContent = message; };
  const networkHelp = 'Kan Supabase niet bereiken. Controleer of de Project URL en publishable key in config.js exact kloppen, en of het Supabase-project actief is. Open zo nodig de browserconsole voor de netwerkfout.';

  function renderDemoCategories() {
    $('categoryRows').innerHTML = demoCategories.map(c => {
      const sample = demoTopics.filter(t => t.slug === c.slug);
      const postCount = sample.reduce((n,t) => n + t.posts.length, 0);
      const latest = sample.sort((a,b) => new Date(b.created_at)-new Date(a.created_at))[0];
      const lastText = latest ? `${esc(latest.title)}<div class="subline">Voorbeeld · ${date(latest.created_at)}</div>` : '<span class="small-note">Nog geen berichten</span>';
      return `<tr><td class="forum-icon">▤</td><td><a class="category-name" href="#category-${c.slug}" data-demo-category="${c.slug}">${esc(c.name)}</a><div class="category-desc">${esc(c.description)}</div></td><td class="count">${sample.length}</td><td class="count">${postCount}</td><td class="last-post">${lastText}</td></tr>`;
    }).join('');
    $('categoryRows').querySelectorAll('[data-demo-category]').forEach(a => a.addEventListener('click', () => openDemoCategory(a.dataset.demoCategory)));
  }
  function showConnectionError(message) {
    show('setupWarning');
    $('setupMessage').textContent = message || networkHelp;
    renderDemoCategories();
  }
  function navigate(view) {
    ['welcome','forumView','topicView','threadView','helpView'].forEach(id => hide(id));
    show(view);
    $('crumb').textContent = view === 'forumView' ? ' » WMTsite-overzicht' : view === 'topicView' ? ' » ' + (currentCategory?.title || 'Onderwerpen') : view === 'threadView' ? ' » ' + (currentTopic?.title || 'Onderwerp') : view === 'helpView' ? ' » Help' : ' » Welkom';
    window.scrollTo({top:0, behavior:'smooth'});
  }
  function updateIdentity() {
    if (currentProfile) {
      $('navUser').innerHTML = `Aangemeld als <strong>${esc(currentProfile.nickname)}</strong> <span class="small-note">(tijdelijk)</span> · <button id="leaveAccount" class="small-button">Afmelden</button>`;
      $('replyIdentity').textContent = `Je reageert als ${currentProfile.nickname}.`;
      $('leaveAccount').addEventListener('click', async () => {
        if (!confirm('Afmelden? Je kunt dit tijdelijke account daarna niet opnieuw openen.')) return;
        await db.auth.signOut(); currentUser = null; currentProfile = null; updateIdentity(); toast('Je bent afgemeld.');
      });
    } else {
      $('navUser').innerHTML = 'Je bent niet aangemeld. <button id="joinTop" class="small-button">Doe mee</button>';
      $('joinTop').addEventListener('click', openJoin);
      $('replyIdentity').textContent = 'Kies eerst een nickname om te reageren.';
    }
  }
  async function loadIdentity() {
    const { data: { session }, error: sessionError } = await db.auth.getSession();
    if (sessionError) throw sessionError;
    currentUser = session?.user || null;
    if (currentUser) {
      const { data, error } = await db.from('profiles').select('user_id,nickname,expires_at').eq('user_id', currentUser.id).maybeSingle();
      if (error) throw error;
      if (data && new Date(data.expires_at) > new Date()) currentProfile = data;
      else if (data) { currentProfile = null; toast('Je tijdelijke account is verlopen.'); }
    }
    updateIdentity();
  }
  async function loadCategories() {
    const body = $('categoryRows');
    const { data, error } = await db.from('categories').select('id,name,description,slug,sort_order,is_active').eq('is_active', true).order('sort_order');
    if (error) { showConnectionError(`${networkHelp} Details: ${error.message}`); return; }
    const ids = (data || []).map(x => x.id);
    let topics = [], posts = [];
    if (ids.length) {
      const t = await db.from('topics').select('id,category_id,title,created_at').in('category_id', ids);
      if (t.error) { showConnectionError(`${networkHelp} Details: ${t.error.message}`); return; }
      topics = t.data || [];
      if (topics.length) {
        const p = await db.from('posts').select('id,topic_id,created_at,author_id').in('topic_id', topics.map(x => x.id)).order('created_at', {ascending:false});
        if (p.error) { showConnectionError(`${networkHelp} Details: ${p.error.message}`); return; }
        posts = p.data || [];
      }
    }
    hide('setupWarning');
    body.innerHTML = data.length ? data.map(c => {
      const ct = topics.filter(t => t.category_id === c.id);
      const demo = demoTopics.filter(t => t.slug === c.slug);
      const cp = posts.filter(p => ct.some(t => t.id === p.topic_id));
      const allTopicCount = ct.length + demo.length;
      const allPostCount = cp.length + demo.reduce((n,t) => n + t.posts.length, 0);
      const lastLive = cp[0]; const latestLiveTopic = lastLive && ct.find(t => t.id === lastLive.topic_id);
      const newestDemo = demo.sort((a,b) => new Date(b.created_at)-new Date(a.created_at))[0];
      const useDemoAsLast = newestDemo && (!lastLive || new Date(newestDemo.created_at) > new Date(lastLive.created_at));
      const lastText = useDemoAsLast ? `${newestDemo.title}<div class="subline">Voorbeeld · ${date(newestDemo.created_at)}</div>` : lastLive ? `${esc(latestLiveTopic?.title || 'Onderwerp')}<div class="subline">${liveDate(lastLive.created_at)}</div>` : '<span class="small-note">Nog geen berichten</span>';
      return `<tr><td class="forum-icon">▤</td><td><a class="category-name" href="#category-${c.id}" data-category="${c.id}">${esc(c.name)}</a><div class="category-desc">${esc(c.slug === 'carnaval' ? 'Carnaval en LLLB' : (c.description || ''))}</div></td><td class="count">${allTopicCount}</td><td class="count">${allPostCount}</td><td class="last-post">${lastText}</td></tr>`;
    }).join('') : '<tr><td colspan="5" class="empty">Er zijn nog geen forumonderdelen. Controleer of supabase.sql is uitgevoerd.</td></tr>';
    body.querySelectorAll('[data-category]').forEach(a => a.addEventListener('click', () => openCategory(a.dataset.category)));
  }
  async function openCategory(id) {
    const { data: category, error } = await db.from('categories').select('id,name,description,slug,sort_order,is_active').eq('id', id).single();
    if (error) return toast(`Forumonderdeel kon niet worden geopend: ${error.message}`);
    currentCategory = { ...category, title:category.name };
    $('topicSectionTitle').textContent = category.name;
    const { data: liveTopics, error: topicError } = await db.from('topics').select('id,title,author_id,created_at').eq('category_id', id).order('created_at', {ascending:false});
    if (topicError) return toast(`Onderwerpen konden niet worden geladen: ${topicError.message}`);
    const sampleTopics = demoTopics.filter(t => t.slug === category.slug);
    const merged = [...(liveTopics || []).map(t => ({...t, demo:false})), ...sampleTopics.map(t => ({...t, demo:true}))]
      .sort((a,b) => new Date(b.created_at)-new Date(a.created_at));
    $('topicRows').innerHTML = merged.length ? merged.map(t => {
      const replies = t.demo ? t.posts.length : 0;
      return `<tr><td><a class="category-name" href="#topic-${t.id}" data-topic="${t.id}" data-demo="${t.demo ? 'yes' : 'no'}">${esc(t.title)}</a></td><td class="count">${t.demo ? Math.max(0,replies-1) : '—'}</td><td class="last-post">${t.demo ? date(t.created_at) : liveDate(t.created_at)}</td></tr>`;
    }).join('') : '<tr><td colspan="3" class="empty">Nog geen onderwerpen. Begin het gesprek!</td></tr>';
    $('topicRows').querySelectorAll('[data-topic]').forEach(a => a.addEventListener('click', () => a.dataset.demo === 'yes' ? openDemoThread(a.dataset.topic) : openThread(a.dataset.topic)));
    $('newTopic').onclick = () => { if (!requireIdentity()) return; err('topicError',''); $('topicName').value=''; $('topicBody').value=''; show('topicModal'); };
    navigate('topicView');
  }
  function openDemoCategory(slug) {
    const category = demoCategories.find(c => c.slug === slug);
    if (!category) return;
    currentCategory = { ...category, id:`demo-category-${slug}`, title:category.name, demo:true };
    $('topicSectionTitle').textContent = category.name;
    const topics = demoTopics.filter(t => t.slug === slug).sort((a,b) => new Date(b.created_at)-new Date(a.created_at));
    $('topicRows').innerHTML = topics.length ? topics.map(t => `<tr><td><a class="category-name" href="#topic-${t.id}" data-topic="${t.id}">${esc(t.title)}</a></td><td class="count">${Math.max(0,t.posts.length-1)}</td><td class="last-post">${date(t.created_at)}</td></tr>`).join('') : '<tr><td colspan="3" class="empty">Nog geen voorbeeldonderwerpen.</td></tr>';
    $('topicRows').querySelectorAll('[data-topic]').forEach(a => a.addEventListener('click', () => openDemoThread(a.dataset.topic)));
    $('newTopic').onclick = () => { if (!requireIdentity()) return; err('topicError',''); $('topicName').value=''; $('topicBody').value=''; show('topicModal'); };
    navigate('topicView');
  }
  function openDemoThread(id) {
    const topic = demoTopics.find(t => t.id === id);
    if (!topic) return toast('Voorbeeldonderwerp niet gevonden.');
    currentTopic = { id:topic.id, title:topic.title, demo:true };
    $('threadTitle').textContent = topic.title;
    hide('demoThreadNotice');
    hide('replyBox');
    $('posts').innerHTML = topic.posts.map((p,i) => {
      const fallbackAttrs = p.imageFallbacks?.length ? `data-fallbacks="${esc(JSON.stringify(p.imageFallbacks))}"` : '';
      const image = p.imageUrl ? `<div class="post-image-wrap"><img class="post-image" src="${esc(p.imageUrl)}" ${fallbackAttrs} alt="${esc(p.imageAlt || 'Afbeelding bij dit bericht')}" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="const a=JSON.parse(this.dataset.fallbacks||'[]');if(a.length){this.dataset.fallbacks=JSON.stringify(a.slice(1));this.src=a[0]}else{this.onerror=null;this.alt='De puzzelafbeelding kon niet worden geladen.'}"></div>` : '';
      const memberLine = p.author === 'nappie' ? 'Lid sinds 1998' : (p.profileLabel || 'Lid');
      return `<article class="post"><aside class="post-author"><strong>${esc(p.author)}</strong><span class="small-note">${memberLine}</span></aside><div class="post-body"><div class="post-meta">Bericht #${i+1} · ${date(p.created_at)}</div>${esc(p.body).replace(/\n/g,'<br>')}${image}</div></article>`;
    }).join('');
    navigate('threadView');
  }
  async function openThread(id) {
    const { data: topic, error } = await db.from('topics').select('*').eq('id', id).single();
    if (error) return toast(`Onderwerp kon niet worden geopend: ${error.message}`);
    currentTopic = topic; $('threadTitle').textContent = topic.title;
    hide('demoThreadNotice'); show('replyBox');
    const { data: posts, error: postError } = await db.from('posts').select('id,body,author_id,created_at').eq('topic_id', id).order('created_at');
    if (postError) return toast(`Berichten konden niet worden geladen: ${postError.message}`);
    const authors = [...new Set((posts || []).map(p => p.author_id))];
    const { data: profiles, error: profileError } = authors.length ? await db.from('profiles').select('user_id,nickname').in('user_id', authors) : {data:[],error:null};
    if (profileError) return toast(`Gebruikers konden niet worden geladen: ${profileError.message}`);
    const names = Object.fromEntries((profiles || []).map(p => [p.user_id,p.nickname]));
    $('posts').innerHTML = (posts || []).map((p,i) => `<article class="post"><aside class="post-author"><strong>${esc(names[p.author_id] || 'Voormalig lid')}</strong><span class="small-note">WMTsite-lid</span></aside><div class="post-body"><div class="post-meta">Bericht #${i+1} · ${liveDate(p.created_at)}</div>${esc(p.body).replace(/\n/g,'<br>')}</div></article>`).join('') || '<div class="empty">Nog geen berichten.</div>';
    $('sendReply').onclick = sendReply;
    navigate('threadView');
  }
  function requireIdentity() { if (currentProfile) return true; openJoin(); return false; }
  function openJoin() { err('joinError',''); $('nickname').value=''; show('joinModal'); $('nickname').focus(); }
  function friendlyError(e) {
    const msg = e?.message || String(e || 'Onbekende fout');
    if (/failed to fetch|networkerror|load failed/i.test(msg)) return `${networkHelp} (De browser meldde: ${msg})`;
    if (/invalid api key|apikey/i.test(msg)) return 'Supabase herkent de API-key niet. Kopieer de volledige sb_publishable_-key opnieuw uit Project Settings → API Keys.';
    if (/anonymous.*disabled|anonymous sign-ins/i.test(msg)) return 'Anonieme aanmeldingen staan nog uit. Zet Allow anonymous sign-ins aan bij Authentication → Sign In / Providers.';
    if (/duplicate|unique/i.test(msg)) return 'Deze nickname is al in gebruik. Kies een andere.';
    return msg;
  }
  async function createGuest() {
    const nickname = $('nickname').value.trim().replace(/\s+/g,' ');
    if (!/^[\p{L}\p{N}_ -]{3,24}$/u.test(nickname)) return err('joinError','Gebruik 3–24 letters, cijfers, spaties, _ of - .');
    $('createGuest').disabled = true; err('joinError','Account wordt aangemaakt…');
    try {
      let user = currentUser;
      if (!user) {
        const { data, error } = await db.auth.signInAnonymously();
        if (error) throw error;
        user = data.user; currentUser = user;
      }
      const { data, error } = await db.from('profiles').insert({user_id:user.id,nickname}).select('user_id,nickname,expires_at').single();
      if (error) throw error;
      currentProfile = data; updateIdentity(); hide('joinModal'); toast(`Welkom op WMTsite, ${nickname}!`);
      if (currentCategory) await openCategory(currentCategory.id);
      if (currentTopic && !currentTopic.demo) await openThread(currentTopic.id);
    } catch (e) {
      err('joinError', friendlyError(e));
    } finally { $('createGuest').disabled = false; }
  }
  async function createTopic() {
    if (!requireIdentity()) return;
    const title = $('topicName').value.trim(), body = $('topicBody').value.trim();
    if (title.length < 3 || body.length < 3) return err('topicError','Vul een onderwerp en een bericht in (minimaal 3 tekens).');
    $('createTopic').disabled = true; err('topicError','Onderwerp wordt geplaatst…');
    const { data: topic, error } = await db.from('topics').insert({category_id:currentCategory.id,author_id:currentUser.id,title}).select('id').single();
    if (error) { err('topicError',friendlyError(error)); $('createTopic').disabled=false; return; }
    const { error: postError } = await db.from('posts').insert({topic_id:topic.id,author_id:currentUser.id,body});
    $('createTopic').disabled=false;
    if (postError) { err('topicError',friendlyError(postError)); return; }
    hide('topicModal'); toast('Onderwerp geplaatst.'); await openThread(topic.id);
  }
  async function sendReply() {
    if (!requireIdentity()) return;
    if (currentTopic?.demo) return toast('Dit is een alleen-lezen voorbeeldonderwerp. Maak een nieuw onderwerp om echt te posten.');
    const body = $('replyBody').value.trim();
    if (body.length < 2) return toast('Schrijf eerst een reactie.');
    $('sendReply').disabled = true;
    const { error } = await db.from('posts').insert({topic_id:currentTopic.id,author_id:currentUser.id,body});
    $('sendReply').disabled = false;
    if (error) return toast(friendlyError(error));
    $('replyBody').value=''; await openThread(currentTopic.id); toast('Reactie geplaatst.');
  }

  // Eén consistente terug-naar-startfunctie voor knoppen, logo en breadcrumbs.
  // De WMTsite-startpagina is het forumoverzicht met de forumonderdelen.
  function goHome(event) {
    if (event) event.preventDefault();
    currentCategory = null;
    currentTopic = null;
    navigate('forumView');
    if (db) loadCategories();
  }

  // Alle links met #home brengen de bezoeker terug naar het forumoverzicht.
  document.querySelectorAll('a[href="#home"]').forEach(a => {
    a.addEventListener('click', goHome);
  });
  document.querySelectorAll('.backHome').forEach(b => {
    b.addEventListener('click', goHome);
  });
  document.querySelectorAll('.backCategory').forEach(b => b.addEventListener('click', () => {
    if (!currentCategory) return;
    currentCategory.demo ? openDemoCategory(currentCategory.slug) : openCategory(currentCategory.id);
  }));
  $('joinTop').addEventListener('click', openJoin); $('joinMain').addEventListener('click', openJoin);
  $('closeJoin').addEventListener('click', () => hide('joinModal')); $('createGuest').addEventListener('click', createGuest);
  $('closeTopic').addEventListener('click', () => hide('topicModal')); $('createTopic').addEventListener('click', createTopic);
  $('nickname').addEventListener('keydown', e => { if(e.key==='Enter') createGuest(); });
  $('navHelp').addEventListener('click', e => { e.preventDefault(); navigate('helpView'); });

  // Ook als een bezoeker handmatig #home in de adresbalk gebruikt,
  // wordt het overzicht getoond in plaats van alleen naar boven te springen.
  window.addEventListener('hashchange', () => {
    if (window.location.hash === '#home') goHome();
  });

  if (!configured || !window.supabase?.createClient) {
    showConnectionError('De instellingen in config.js ontbreken of zijn ongeldig. Controleer SUPABASE_URL en dat SUPABASE_ANON_KEY begint met sb_publishable_.');
    navigate('forumView');
    return;
  }
  try {
    db = window.supabase.createClient(supabaseUrl, supabaseKey);
    (async () => {
      try { await loadIdentity(); await loadCategories(); navigate('forumView'); }
      catch (e) { showConnectionError(friendlyError(e)); navigate('forumView'); }
    })();
  } catch (e) {
    showConnectionError(friendlyError(e));
    navigate('forumView');
  }
})();
