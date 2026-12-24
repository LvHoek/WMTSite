(() => {
  const $ = (id) => document.getElementById(id);
  const cfg = window.WMT_CONFIG || {};
  const configured = cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY &&
    !cfg.SUPABASE_URL.includes('VUL_HIER') && !cfg.SUPABASE_ANON_KEY.includes('VUL_HIER');
  let db = null, currentUser = null, currentProfile = null, currentCategory = null, currentTopic = null;

  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const date = (value) => new Date(value).toLocaleString('nl-NL', {dateStyle:'short', timeStyle:'short'});
  const show = (id) => $(id).classList.remove('hidden');
  const hide = (id) => $(id).classList.add('hidden');
  const toast = (message) => { $('toast').textContent = message; show('toast'); setTimeout(() => hide('toast'), 3200); };
  const err = (id, message) => { $(id).textContent = message; };

  function navigate(view) {
    ['welcome','forumView','topicView','threadView','helpView'].forEach(id => hide(id));
    show(view);
    $('crumb').textContent = view === 'forumView' ? ' » Forumindex' : view === 'topicView' ? ' » ' + (currentCategory?.title || 'Onderwerpen') : view === 'threadView' ? ' » ' + (currentTopic?.title || 'Onderwerp') : view === 'helpView' ? ' » Help' : ' » Welkom';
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
      $('navUser').innerHTML = `Je bent niet aangemeld. <button id="joinTop" class="small-button">Doe mee</button>`;
      $('joinTop').addEventListener('click', openJoin);
      $('replyIdentity').textContent = 'Kies eerst een nickname om te reageren.';
    }
  }
  async function loadIdentity() {
    const { data: { session } } = await db.auth.getSession();
    currentUser = session?.user || null;
    if (currentUser) {
      const { data } = await db.from('profiles').select('user_id,nickname,expires_at').eq('user_id', currentUser.id).maybeSingle();
      if (data && new Date(data.expires_at) > new Date()) currentProfile = data;
      else if (data) { currentProfile = null; toast('Je tijdelijke account is verlopen.'); }
    }
    updateIdentity();
  }
  async function loadCategories() {
    const body = $('categoryRows');
    const { data, error } = await db.from('categories').select('id,title:name,description,slug,position:sort_order,is_active').order('sort_order');
    if (error) { body.innerHTML = `<tr><td colspan="5" class="empty">Forumgegevens konden niet worden geladen. ${esc(error.message)}</td></tr>`; return; }
    const ids = (data || []).map(x => x.id);
    let topics = [], posts = [];
    if (ids.length) {
      const t = await db.from('topics').select('id,category_id,title,created_at').in('category_id', ids);
      topics = t.data || [];
      if (topics.length) {
        const p = await db.from('posts').select('id,topic_id,created_at,author_id').in('topic_id', topics.map(x => x.id)).order('created_at', {ascending:false});
        posts = p.data || [];
      }
    }
    body.innerHTML = data.length ? data.map(c => {
      const ct = topics.filter(t => t.category_id === c.id);
      const cp = posts.filter(p => ct.some(t => t.id === p.topic_id));
      const last = cp[0]; const latestTopic = last && ct.find(t => t.id === last.topic_id);
      return `<tr><td class="forum-icon">▤</td><td><a class="category-name" href="#category-${c.id}" data-category="${c.id}">${esc(c.title)}</a><div class="category-desc">${esc(c.description || '')}</div></td><td class="count">${ct.length}</td><td class="count">${cp.length}</td><td class="last-post">${last ? `${esc(latestTopic?.title || 'Onderwerp')}<div class="subline">${date(last.created_at)}</div>` : '<span class="small-note">Nog geen berichten</span>'}</td></tr>`;
    }).join('') : '<tr><td colspan="5" class="empty">Er zijn nog geen forumonderdelen.</td></tr>';
    body.querySelectorAll('[data-category]').forEach(a => a.addEventListener('click', () => openCategory(a.dataset.category, data)));
  }
  async function openCategory(id, categoriesCache) {
    const { data: category, error } = await db.from('categories').select('id,title:name,description,slug,position:sort_order,is_active').eq('id', id).single();
    if (error) return toast('Forumonderdeel kon niet worden geopend.');
    currentCategory = category;
    $('topicSectionTitle').textContent = category.title;
    const { data: topics, error: topicError } = await db.from('topics').select('id,title,author_id,created_at').eq('category_id', id).order('created_at', {ascending:false});
    if (topicError) return toast('Onderwerpen konden niet worden geladen.');
    const topicIds = (topics || []).map(t => t.id);
    let posts = [];
    if (topicIds.length) { const result = await db.from('posts').select('topic_id,created_at').in('topic_id', topicIds).order('created_at', {ascending:false}); posts = result.data || []; }
    $('topicRows').innerHTML = topics.length ? topics.map(t => {
      const replies = posts.filter(p => p.topic_id === t.id).length;
      return `<tr><td><a class="category-name" href="#topic-${t.id}" data-topic="${t.id}">${esc(t.title)}</a></td><td class="count">${Math.max(0,replies-1)}</td><td class="last-post">${date(t.created_at)}</td></tr>`;
    }).join('') : '<tr><td colspan="3" class="empty">Nog geen onderwerpen. Begin het gesprek!</td></tr>';
    $('topicRows').querySelectorAll('[data-topic]').forEach(a => a.addEventListener('click', () => openThread(a.dataset.topic)));
    $('newTopic').onclick = () => { if (!requireIdentity()) return; err('topicError',''); $('topicName').value=''; $('topicBody').value=''; show('topicModal'); };
    navigate('topicView');
  }
  async function openThread(id) {
    const { data: topic, error } = await db.from('topics').select('*').eq('id', id).single();
    if (error) return toast('Onderwerp kon niet worden geopend.');
    currentTopic = topic; $('threadTitle').textContent = topic.title;
    const { data: posts, error: postError } = await db.from('posts').select('id,body,author_id,created_at').eq('topic_id', id).order('created_at');
    if (postError) return toast('Berichten konden niet worden geladen.');
    const authors = [...new Set((posts || []).map(p => p.author_id))];
    const { data: profiles } = authors.length ? await db.from('profiles').select('user_id,nickname').in('user_id', authors) : {data:[]};
    const names = Object.fromEntries((profiles || []).map(p => [p.user_id,p.nickname]));
    $('posts').innerHTML = (posts || []).map((p,i) => `<article class="post"><aside class="post-author"><strong>${esc(names[p.author_id] || 'Voormalig lid')}</strong><span class="small-note">Forumgebruiker</span></aside><div class="post-body"><div class="post-meta">Bericht #${i+1} · ${date(p.created_at)}</div>${esc(p.body).replace(/\n/g,'<br>')}</div></article>`).join('') || '<div class="empty">Nog geen berichten.</div>';
    $('sendReply').onclick = sendReply;
    navigate('threadView');
  }
  function requireIdentity() { if (currentProfile) return true; openJoin(); return false; }
  function openJoin() { err('joinError',''); $('nickname').value=''; show('joinModal'); $('nickname').focus(); }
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
      const expires = new Date(Date.now() + 30*24*60*60*1000).toISOString();
      const { data, error } = await db.from('profiles').insert({user_id:user.id,nickname,expires_at:expires}).select('user_id,nickname,expires_at').single();
      if (error) throw error;
      currentProfile = data; updateIdentity(); hide('joinModal'); toast(`Welkom, ${nickname}! Je kunt nu posten.`);
      if (currentCategory) openCategory(currentCategory.id);
      if (currentTopic) openThread(currentTopic.id);
    } catch (e) {
      const msg = e.message || 'Onbekende fout';
      err('joinError', msg.includes('duplicate') || msg.includes('unique') ? 'Deze nickname is al in gebruik. Kies een andere.' : msg);
    } finally { $('createGuest').disabled = false; }
  }
  async function createTopic() {
    if (!requireIdentity()) return;
    const title = $('topicName').value.trim(), body = $('topicBody').value.trim();
    if (title.length < 3 || body.length < 3) return err('topicError','Vul een onderwerp en een bericht in (minimaal 3 tekens).');
    $('createTopic').disabled = true; err('topicError','Onderwerp wordt geplaatst…');
    const { data: topic, error } = await db.from('topics').insert({category_id:currentCategory.id,author_id:currentUser.id,title}).select('id').single();
    if (error) { err('topicError',error.message); $('createTopic').disabled=false; return; }
    const { error: postError } = await db.from('posts').insert({topic_id:topic.id,author_id:currentUser.id,body});
    $('createTopic').disabled=false;
    if (postError) { err('topicError',postError.message); return; }
    hide('topicModal'); toast('Onderwerp geplaatst.'); await openThread(topic.id);
  }
  async function sendReply() {
    if (!requireIdentity()) return;
    const body = $('replyBody').value.trim();
    if (body.length < 2) return toast('Schrijf eerst een reactie.');
    $('sendReply').disabled = true;
    const { error } = await db.from('posts').insert({topic_id:currentTopic.id,author_id:currentUser.id,body});
    $('sendReply').disabled = false;
    if (error) return toast(error.message);
    $('replyBody').value=''; await openThread(currentTopic.id); toast('Reactie geplaatst.');
  }

  document.querySelectorAll('.backHome').forEach(b => b.addEventListener('click', () => { navigate('forumView'); if(db) loadCategories(); }));
  document.querySelectorAll('.backCategory').forEach(b => b.addEventListener('click', () => currentCategory && openCategory(currentCategory.id)));
  $('joinTop').addEventListener('click', openJoin); $('joinMain').addEventListener('click', openJoin);
  $('closeJoin').addEventListener('click', () => hide('joinModal')); $('createGuest').addEventListener('click', createGuest);
  $('closeTopic').addEventListener('click', () => hide('topicModal')); $('createTopic').addEventListener('click', createTopic);
  $('nickname').addEventListener('keydown', e => { if(e.key==='Enter') createGuest(); });
  $('navHelp').addEventListener('click', e => { e.preventDefault(); navigate('helpView'); });

  if (!configured || !window.supabase) {
    show('setupWarning'); $('categoryRows').innerHTML='<tr><td colspan="5" class="empty">Koppel Supabase om het forum te activeren. De vormgeving is klaar.</td></tr>';
    navigate('forumView'); return;
  }
  db = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY);
  (async () => { await loadIdentity(); await loadCategories(); navigate('forumView'); })();
})();
