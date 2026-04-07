/**
 * lib/dataService.js — 100% localStorage, zero fetch(). Works on any hosting.
 * v5 — Added: Lead tracking system, Archive system, Enhanced analytics stats
 */
const DataService = (() => {
  const API_STATE = '/api/state';
  const KEY_CACHE_STATE='mt_cache_state';
  const KEY_CACHE_TS='mt_cache_ts';
  const KEY_MIGRATED='mt_json_db_migrated_v1';
  const KEY_ROTATION='mt_rotation_seed';

  const LEGACY_KEYS = {
    init: 'mt_initialized',
    teachers: 'mt_teachers',
    posts: 'mt_posts',
    config: 'mt_config',
    leads: 'mt_leads',
    teacherCounter: 'mt_teacher_id_counter',
    postCounter: 'mt_post_id_counter',
    leadCounter: 'mt_lead_id_counter',
  };

  let _teachers=[], _posts=[], _config={}, _leads=[];
  let _counters = { teacher: 1000, post: 1000, lead: 0 };
  let _saveTimer = null;
  let _readyResolve;
  const _ready = new Promise(r => { _readyResolve = r; });

  function ready(){ return _ready; }

  function _readLocal(k){try{const v=localStorage.getItem(k);return v?JSON.parse(v):null;}catch(e){return null;}}
  function _writeLocal(k,d){try{localStorage.setItem(k,JSON.stringify(d));}catch(e){}}

  function _snapshot(){
    return {
      teachers: _teachers,
      posts: _posts,
      config: _config,
      leads: _leads,
      counters: _counters,
      updatedAt: _now(),
      version: 1
    };
  }

  function _applyState(s){
    _teachers = Array.isArray(s?.teachers) ? s.teachers : [];
    _posts    = Array.isArray(s?.posts) ? s.posts : [];
    _config   = s?.config && typeof s.config === 'object' ? s.config : {};
    _leads    = Array.isArray(s?.leads) ? s.leads : [];
    const c   = s?.counters || {};
    _counters = {
      teacher: Number(c.teacher || 1000),
      post: Number(c.post || 1000),
      lead: Number(c.lead || 0),
    };
    _teachers=_teachers.map(t=>({pinnedToTop:false,isVerified:false,isPremium:false,...t}));
    _posts=_posts.map(p=>({
      jobStatus:p.jobStatus||'pending',
      archived:p.archived||false,
      isExpired:false,
      createdAt:p.createdAt||_now(),
      ...p
    }));
  }

  async function _fetchJson(url, opts){
    const res = await fetch(url, opts);
    if(!res.ok) throw new Error('http_'+res.status);
    return await res.json();
  }

  async function _loadRemoteState(){
    return await _fetchJson(API_STATE, { headers: { 'Accept':'application/json' } });
  }

  async function _saveRemoteState(state){
    await _fetchJson(API_STATE, {
      method:'PUT',
      headers:{ 'Content-Type':'application/json', 'Accept':'application/json' },
      body: JSON.stringify(state)
    });
  }

  function _cacheState(){
    _writeLocal(KEY_CACHE_STATE, _snapshot());
    _writeLocal(KEY_CACHE_TS, Date.now());
  }

  function _scheduleSave(){
    if(_saveTimer) clearTimeout(_saveTimer);
    _saveTimer = setTimeout(async () => {
      _saveTimer = null;
      const state = _snapshot();
      _cacheState();
      try { await _saveRemoteState(state); } catch(e) {}
    }, 250);
  }

  async function flush(){
    if(_saveTimer){ clearTimeout(_saveTimer); _saveTimer = null; }
    const state = _snapshot();
    _cacheState();
    try { await _saveRemoteState(state); return true; }
    catch(e){ return false; }
  }
  
  function _nextTeacherId(){
    const maxExisting = _teachers.length ? Math.max(..._teachers.map(x=>Number(x.id)||0)) : 0;
    const nextId = Math.max(Number(_counters.teacher||1000) + 1, maxExisting + 1, 1001);
    _counters.teacher = nextId;
    _scheduleSave();
    return nextId;
  }
  
  function _nextPostId(){
    const maxExisting = _posts.length ? Math.max(..._posts.map(x=>Number(x.id)||0)) : 0;
    const nextId = Math.max(Number(_counters.post||1000) + 1, maxExisting + 1, 1001);
    _counters.post = nextId;
    _scheduleSave();
    return nextId;
  }

  function _nextLeadId(){
    const maxExisting = _leads.length ? Math.max(..._leads.map(x=>Number(x.id)||0)) : 0;
    const nextId = Math.max(Number(_counters.lead||0) + 1, maxExisting + 1, 1);
    _counters.lead = nextId;
    _scheduleSave();
    return nextId;
  }
  
  function _now(){return new Date().toISOString();}

  async function init(){
    let remote = null;
    try { remote = await _loadRemoteState(); } catch(e) { remote = null; }

    if (remote && typeof remote === 'object' && (remote.teachers || remote.posts || remote.config)) {
      _applyState(remote);
      _cacheState();
      if (_readyResolve) _readyResolve(true);
      return true;
    }

    const legacyTeachers = _readLocal(LEGACY_KEYS.teachers);
    const legacyPosts = _readLocal(LEGACY_KEYS.posts);
    const legacyConfig = _readLocal(LEGACY_KEYS.config);
    const legacyLeads = _readLocal(LEGACY_KEYS.leads);
    const alreadyMigrated = _readLocal(KEY_MIGRATED) === 1;

    if (!alreadyMigrated && (Array.isArray(legacyTeachers) || Array.isArray(legacyPosts) || legacyConfig || Array.isArray(legacyLeads))) {
      const state = {
        teachers: Array.isArray(legacyTeachers) ? legacyTeachers : _seedTeachers(),
        posts: Array.isArray(legacyPosts) ? legacyPosts : _seedPosts(),
        config: legacyConfig && typeof legacyConfig === 'object' ? legacyConfig : _seedConfig(),
        leads: Array.isArray(legacyLeads) ? legacyLeads : [],
        counters: {
          teacher: Number(_readLocal(LEGACY_KEYS.teacherCounter) || 1000),
          post: Number(_readLocal(LEGACY_KEYS.postCounter) || 1000),
          lead: Number(_readLocal(LEGACY_KEYS.leadCounter) || 0),
        },
        updatedAt: _now(),
        version: 1
      };
      _applyState(state);
      _cacheState();
      try { await _saveRemoteState(_snapshot()); _writeLocal(KEY_MIGRATED, 1); } catch(e) {}
      if (_readyResolve) _readyResolve(true);
      return true;
    }

    const cache = _readLocal(KEY_CACHE_STATE);
    if (cache && typeof cache === 'object') {
      _applyState(cache);
      if (_readyResolve) _readyResolve(true);
      return true;
    }

    _teachers=_seedTeachers();
    _posts=_seedPosts();
    _config=_seedConfig();
    _leads=[];
    _counters = {
      teacher: _teachers.length ? Math.max(..._teachers.map(t=>Number(t.id)||1000)) : 1000,
      post: _posts.length ? Math.max(..._posts.map(p=>Number(p.id)||1000)) : 1000,
      lead: 0
    };
    _cacheState();
    try { await _saveRemoteState(_snapshot()); } catch(e) {}
    if (_readyResolve) _readyResolve(true);
    return true;
  }

  const ROTATION_INTERVAL = 5 * 60 * 60 * 1000;

  function _getRotationSeed() {
    const now = Date.now();
    const stored = _readLocal(KEY_ROTATION);
    if (stored && stored.ts && (now - stored.ts) < ROTATION_INTERVAL) return stored.seed;
    const seed = Math.floor(Math.random() * 1000000);
    _writeLocal(KEY_ROTATION, { seed, ts: now });
    return seed;
  }

  const POST_EXPIRY_DAYS = 30;

  function _isPostExpired(post) {
    if (!post || !post.createdAt) return false;
    const createdDate = new Date(post.createdAt);
    const expiryDate = new Date(createdDate.getTime() + POST_EXPIRY_DAYS * 24 * 60 * 60 * 1000);
    return new Date() > expiryDate;
  }

  function _seededShuffle(arr, seed) {
    const a = [...arr];
    let s = seed;
    function rand() { s = (s * 9301 + 49297) % 233280; return s / 233280; }
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function getRotatedTeachers(approvedOnly=true) {
    let list = approvedOnly ? _teachers.filter(t=>t.status==='approved') : [..._teachers];
    
    const pinned   = list.filter(t=>t.pinnedToTop);
    const premium  = list.filter(t=>!t.pinnedToTop && t.isPremium);
    const featured = list.filter(t=>!t.pinnedToTop && !t.isPremium && t.featured);
    const normal   = list.filter(t=>!t.pinnedToTop && !t.isPremium && !t.featured);

    const seed = _getRotationSeed();
    
    return [
      ...pinned,
      ..._seededShuffle(premium, seed + 1), // Different seed for premium rotation
      ..._seededShuffle(featured, seed),
      ..._seededShuffle(normal, seed + 2) // Different seed for normal rotation
    ];
  }

  function getAllTeachers(){return[..._teachers];}
  function getApprovedTeachers(){return _teachers.filter(t=>t.status==='approved');}
  function getPendingTeachers(){return _teachers.filter(t=>t.status==='pending');}
  function getRejectedTeachers(){return _teachers.filter(t=>t.status==='rejected');}
  function getFeaturedTeachers(){
    const featured = _teachers.filter(t=>t.status==='approved'&&t.featured);
    const pinned   = featured.filter(t=>t.pinnedToTop);
    const rest     = featured.filter(t=>!t.pinnedToTop);
    return [...pinned, ..._seededShuffle(rest, _getRotationSeed())];
  }
  function getTeacherById(id){return _teachers.find(t=>t.id===id);}

  function filterTeachers({area,query,subject,cls,version,avail,featured,isVerified,isPremium}={}){
    return getRotatedTeachers(true).filter(t=>{
      if(area&&area!=='সব'&&t.area!==area)return false;
      if(version&&version!=='সব'&&t.version!==version)return false;
      if(avail==='available'&&!t.avail)return false;
      if(avail==='busy'&&t.avail)return false;
      if(featured==='featured'&&!t.featured)return false;
      if(isVerified==='verified'&&!t.isVerified)return false;
      if(isPremium==='premium'&&!t.isPremium)return false;
      if(cls&&cls!=='সব'&&!(t.classes||'').includes(cls))return false;
      if(subject&&subject!=='সব'&&!(t.subjects||[]).join(' ').includes(subject))return false;
      if(query){const q=query.toLowerCase();const hay=[t.name,t.area,...(t.subjects||[]),t.qual||'',t.bio||''].join(' ').toLowerCase();if(!hay.includes(q))return false;}
      return true;
    });
  }

  function addTeacher(data){
    const t={
      id:_nextTeacherId(),name:data.name||'',initial:(data.name||'অ')[0],
      qual:data.qual||'',area:data.area||'',
      subjects:(data.subjects||'').split(/[,،]+/).map(s=>s.trim()).filter(Boolean),
      classes:data.classes||'',exp:data.exp||'',fee:data.fee||'',
      version:data.version||'বাংলা',avail:true,featured:false,pinnedToTop:false,
      isVerified:data.isVerified||false,isPremium:data.isPremium||false,
      bio:data.bio||'',whatsapp:data.whatsapp||'',image:data.image||null,
      status:'pending',gender:data.gender||'',address:data.address||'',
      tier:data.tier||'free',createdAt:_now()
    };
    _teachers.push(t);_scheduleSave();return t;
  }

  function updateTeacher(id,data){
    const idx=_teachers.findIndex(t=>t.id===id);if(idx===-1)return false;
    const t=_teachers[idx];Object.assign(t,data);
    if(data.subjects&&typeof data.subjects==='string')
      t.subjects=data.subjects.split(/[,،]+/).map(s=>s.trim()).filter(Boolean);
    if(data.name&&!data.initial)t.initial=data.name[0];
    _teachers[idx]=t;_scheduleSave();return true;
  }

  function deleteTeacher(id){_teachers=_teachers.filter(t=>t.id!==id);_scheduleSave();}
  function deleteTeacherReq(id){deleteTeacher(id);}
  function approveTeacher(id){return updateTeacher(id,{status:'approved'});}
  function rejectTeacher(id){return updateTeacher(id,{status:'rejected'});}
  function togglePin(id){
    const t=getTeacherById(id);if(!t)return false;
    return updateTeacher(id,{pinnedToTop:!t.pinnedToTop});
  }
  function toggleVerified(id){
    const t=getTeacherById(id);if(!t)return false;
    return updateTeacher(id,{isVerified:!t.isVerified});
  }
  function togglePremium(id){
    const t=getTeacherById(id);if(!t)return false;
    return updateTeacher(id,{isPremium:!t.isPremium});
  }

  function getAllPosts(){return[..._posts];}
  function getApprovedPosts(){return _posts.filter(p=>p.status==='approved'&&!p.archived&&!_isPostExpired(p));}
  function getPendingPosts(){return _posts.filter(p=>p.status==='pending');}
  function getRejectedPosts(){return _posts.filter(p=>p.status==='rejected');}
  function getArchivedPosts(){return _posts.filter(p=>p.archived===true);}
  function getExpiredPosts(){return _posts.filter(p=>!p.archived&&_isPostExpired(p));}
  function getRecentPosts(n=3){return _posts.filter(p=>p.status==='approved'&&!p.archived&&!_isPostExpired(p)).slice(0,n);}
  function getPostById(id){return _posts.find(p=>p.id===id);}

  function filterPosts({area,query,cls,subject,version,jobStatus,archived,expired}={}){
    return _posts.filter(p=>{
      // Priority: Archived > Completed > Expired > Assigned > Pending
      
      // 1. Archive Filter
      if (archived === 'only') {
        if (!p.archived) return false;
      } else if (p.archived) {
        return false; // Hide archived from everywhere else
      }

      // 2. Job Status (Completed takes precedence over Expired)
      const isCompleted = p.jobStatus === 'completed';
      const isActuallyExpired = _isPostExpired(p) && !isCompleted;

      // 3. Expired Filter
      if (expired === 'only') {
        if (!isActuallyExpired) return false;
      } else if (expired === 'no' || !expired) {
        // By default, hide expired from active lists unless explicitly requested
        if (isActuallyExpired) return false;
      }

      // 4. Other Status Filters
      if (archived !== 'only' && expired !== 'only') {
        if(p.status!=='approved')return false;
        if(jobStatus&&jobStatus!=='সব'&&p.jobStatus!==jobStatus)return false;
      }

      // 5. Search & Meta Filters
      if(area&&area!=='সব'&&p.area!==area)return false;
      if(version&&version!=='সব'&&p.version!==version)return false;
      if(cls&&cls!=='সব'&&p.cls!==cls)return false;
      if(subject&&subject!=='সব'&&!(p.subject||'').includes(subject))return false;
      if(query){const q=query.toLowerCase();const hay=[p.title,p.area,p.subject,p.cls,p.note||''].join(' ').toLowerCase();if(!hay.includes(q))return false;}
      return true;
    });
  }

  function addPost(data){
    const p={
      id:_nextPostId(),
      title:data.title||`${data.cls||''} শ্রেণির জন্য শিক্ষক দরকার`,
      cls:data.cls||'',subject:data.subject||'',area:data.area||'',
      days:data.days||'',budget:data.budget||'',version:data.version||'বাংলা',
      note:data.note||'',date:'এইমাত্র',contact:data.contact||'',
      studentName:data.studentName||'',gender:data.gender||'',
      address:data.address||'',status:'pending',
      jobStatus:'pending',archived:false,isExpired:false,createdAt:_now()
    };
    _posts.push(p);_scheduleSave();return p;
  }

  function updatePost(id,data){
    const idx=_posts.findIndex(p=>p.id===id);if(idx===-1)return false;
    Object.assign(_posts[idx],data);_scheduleSave();return true;
  }

  function deletePost(id){_posts=_posts.filter(p=>p.id!==id);_scheduleSave();}
  function deletePostReq(id){deletePost(id);}
  function approvePost(id){return updatePost(id,{status:'approved',jobStatus:'pending'});}
  function rejectPost(id){return updatePost(id,{status:'rejected'});}

  function setJobStatus(postId, jobStatus){
    const validStatuses = ['pending','assigned','completed'];
    if(!validStatuses.includes(jobStatus)) return false;
    return updatePost(postId, {jobStatus});
  }

  // Archive System
  function archivePost(id){return updatePost(id,{archived:true});}
  function unarchivePost(id){return updatePost(id,{archived:false});}

  // Expiry System
  function expirePost(id){return updatePost(id,{isExpired:true});}
  function renewPost(id){return updatePost(id,{isExpired:false, createdAt:_now()});}

  // Lead Tracking System
  function trackLead({source, teacherId, postId, teacherName, postTitle, area, contact}={}){
    const now = _now();
    // Simple duplicate check: same source, same target ID, in the last 1 minute
    const isDuplicate = _leads.some(l => {
      const isSameSource = l.source === source;
      const isSameTarget = (teacherId && l.teacherId === teacherId) || (postId && l.postId === postId);
      const isRecent = (new Date(now) - new Date(l.createdAt)) < 60000;
      return isSameSource && isSameTarget && isRecent;
    });

    if (isDuplicate) return null;

    const lead = {
      id: _nextLeadId(),
      source: source || 'unknown',
      teacherId: teacherId || null,
      postId: postId || null,
      teacherName: teacherName || undefined,
      postTitle: postTitle || undefined,
      area: area || undefined,
      contact: contact || undefined,
      status: 'new',
      note: '',
      createdAt: now
    };
    _leads.push(lead);
    _scheduleSave();
    return lead;
  }

  function getAllLeads(){return[..._leads].reverse();}
  function getLeadById(id){return _leads.find(l=>l.id===id);}

  function updateLead(id, data){
    const idx = _leads.findIndex(l=>l.id===id);
    if(idx===-1) return false;
    Object.assign(_leads[idx], data);
    _scheduleSave();
    return true;
  }

  function deleteLead(id){
    _leads = _leads.filter(l=>l.id!==id);
    _scheduleSave();
  }

  function filterLeads({status, source, query}={}){
    return [..._leads].reverse().filter(l=>{
      if(status && status!=='সব' && l.status!==status) return false;
      if(source && source!=='সব' && l.source!==source) return false;
      if(query){
        const q=query.toLowerCase();
        const hay=[l.teacherName||'',l.postTitle||'',l.area||'',l.contact||''].join(' ').toLowerCase();
        if(!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function getConfig(){return{..._config};}
  function getAppMeta(){return{...(_config.app||{})};}
  function getAreas(){return[...(_config.areas||[])];}
  function getMediums(){return[...(_config.mediums||[])];}
  function getClasses(){return[...(_config.classes||[])];}
  function getSubjects(){return[...(_config.subjects||[])];}
  function getWeeklyDays(){return[...(_config.weeklyDays||[])];}
  function getWhyCards(){return[...(_config.whyCards||[])];}
  function getWhatsApp(){return(_config.app||{}).whatsapp||'';}
  function getFacebook(){return(_config.app||{}).facebook||'';}

  function updateConfig(data){
    if(data.app)Object.assign(_config.app,data.app);
    _scheduleSave();
  }

  function getPublicStats(){
    const bn=n=>String(n).split('').map(d=>'০১২৩৪৫৬৭৮৯'[d]||d).join('');
    const ap=_teachers.filter(t=>t.status==='approved');
    const pp=_posts.filter(p=>p.status==='approved'&&!p.archived&&!_isPostExpired(p));
    return{totalTeachers:bn(ap.length),totalPosts:bn(pp.length),activePosts:bn(pp.length)};
  }

  function getAdminStats(){
    const bn=n=>String(n).split('').map(d=>'০১২৩৪৫৬৭৮৯'[d]||d).join('');
    
    // Base collections for accurate counting
    const approvedList = _posts.filter(p=>p.status==='approved');
    const archivedPosts = approvedList.filter(p=>p.archived);
    const nonArchivedApproved = approvedList.filter(p=>!p.archived);
    
    const jobCompleted = nonArchivedApproved.filter(p=>p.jobStatus==='completed');
    const expiredPosts = nonArchivedApproved.filter(p=>p.jobStatus!=='completed' && _isPostExpired(p));
    const activeApproved = nonArchivedApproved.filter(p=>p.jobStatus!=='completed' && !_isPostExpired(p));

    const newLeads=_leads.filter(l=>l.status==='new').length;
    const convertedLeads = _leads.filter(l=>l.status==='converted').length;
    const sevenDaysAgo = new Date(Date.now() - 7*24*60*60*1000).toISOString();
    const recentTeachers = _teachers.filter(t=>t.status==='approved'&&t.createdAt>sevenDaysAgo).slice(-5).reverse();
    const recentPosts = activeApproved.filter(p=>p.createdAt>sevenDaysAgo).slice(-5).reverse();
    const recentLeads = [..._leads].reverse().slice(0,5);

    return{
      approvedTeachers:_teachers.filter(t=>t.status==='approved').length,
      pendingTeachers:_teachers.filter(t=>t.status==='pending').length,
      rejectedTeachers:_teachers.filter(t=>t.status==='rejected').length,
      
      approvedPosts: activeApproved.length + jobCompleted.length, // Total "active" approved posts (non-archived, non-expired)
      pendingPosts:_posts.filter(p=>p.status==='pending').length,
      rejectedPosts:_posts.filter(p=>p.status==='rejected').length,
      archivedPosts:archivedPosts.length,
      expiredPosts:expiredPosts.length,
      
      featuredTeachers:_teachers.filter(t=>t.status==='approved'&&t.featured).length,
      verifiedTeachers:_teachers.filter(t=>t.status==='approved'&&t.isVerified).length,
      premiumTeachers:_teachers.filter(t=>t.status==='approved'&&t.isPremium).length,
      pinnedTeachers:_teachers.filter(t=>t.status==='approved'&&t.pinnedToTop).length,
      availableTeachers:_teachers.filter(t=>t.status==='approved'&&t.avail).length,
      
      activePosts: activeApproved.length, // Specifically those seeking teachers
      jobPending: activeApproved.filter(p=>p.jobStatus==='pending').length,
      jobAssigned: activeApproved.filter(p=>p.jobStatus==='assigned').length,
      jobCompleted: jobCompleted.length,
      
      totalLeads:_leads.length,
      newLeads,
      convertedLeads,
      recentTeachers,
      recentPosts,
      recentLeads,
      totalData:_teachers.length+_posts.length,
      bn
    };
  }

  function exportBackup(){return JSON.stringify({teachers:_teachers,posts:_posts,config:_config,leads:_leads},null,2);}
  function importBackup(json){
    try{const d=JSON.parse(json);
      if(d.teachers){_teachers=d.teachers;}
      if(d.posts){_posts=d.posts;}
      if(d.config){_config=d.config;}
      if(d.leads){_leads=d.leads;}
      _scheduleSave();
      return true;
    }catch(e){return false;}
  }
  function resetToSeed(){
    _teachers=_seedTeachers();
    _posts=_seedPosts();
    _config=_seedConfig();
    _leads=[];
    _counters = {
      teacher: _teachers.length ? Math.max(..._teachers.map(t=>Number(t.id)||1000)) : 1000,
      post: _posts.length ? Math.max(..._posts.map(p=>Number(p.id)||1000)) : 1000,
      lead: 0
    };
    _cacheState();
    _scheduleSave();
  }

  function clearPendingRequests(){
    _teachers=_teachers.filter(t=>t.status!=='pending');
    _posts=_posts.filter(p=>p.status!=='pending');
    _scheduleSave();
  }

  function _seedTeachers(){return[
    {id:1001,name:'মো. রাশেদুল ইসলাম',initial:'র',qual:'বিএস (অনার্স), ঢাকা বিশ্ববিদ্যালয়',area:'সদর',subjects:['গণিত','পদার্থ','রসায়ন'],classes:'৯ম - ১২শ',exp:'৫ বছর',fee:'২৫০০-৩৫০০',version:'বাংলা',avail:true,featured:true,pinnedToTop:true,isVerified:true,isPremium:true,bio:'অভিজ্ঞ শিক্ষক। বিজ্ঞান বিভাগে পারদর্শী।',whatsapp:'01711000001',image:null,status:'approved',gender:'পুরুষ',tier:'premium',createdAt:'2024-01-01T00:00:00.000Z'},
    {id:1002,name:'সুমাইয়া আক্তার',initial:'স',qual:'এমএ, জাতীয় বিশ্ববিদ্যালয়',area:'শিবচর',subjects:['বাংলা','ইংরেজি'],classes:'১ম - ৮ম',exp:'৩ বছর',fee:'১৫০০-২০০০',version:'বাংলা',avail:true,featured:true,pinnedToTop:false,isVerified:true,isPremium:true,bio:'শিশুদের পড়ানোয় বিশেষ দক্ষতা।',whatsapp:'01711000002',image:null,status:'approved',gender:'মহিলা',tier:'premium',createdAt:'2024-01-02T00:00:00.000Z'},
    {id:1003,name:'আরিফ হোসেন',initial:'আ',qual:'বিএ, রাজশাহী বিশ্ববিদ্যালয়',area:'কালকিনি',subjects:['গণিত','ICT'],classes:'৬ষ্ঠ - ১০ম',exp:'৪ বছর',fee:'২০০০-২৫০০',version:'ইংরেজি',avail:false,featured:true,pinnedToTop:false,isVerified:false,isPremium:true,bio:'ইংরেজি মিডিয়ামে বিশেষ দক্ষতা।',whatsapp:'01711000003',image:null,status:'approved',gender:'premium',createdAt:'2024-01-03T00:00:00.000Z'},
    {id:1004,name:'নাসরিন বেগম',initial:'ন',qual:'বিএড, ঢাকা',area:'রাজৈর',subjects:['বিজ্ঞান','গণিত'],classes:'৩য় - ৬ষ্ঠ',exp:'৬ বছর',fee:'১২০০-১৮০০',version:'বাংলা',avail:true,featured:false,pinnedToTop:false,isVerified:true,isPremium:false,bio:'প্রাইমারি লেভেলে অভিজ্ঞ।',whatsapp:'01711000004',image:null,status:'approved',gender:'মহিলা',createdAt:'2024-01-04T00:00:00.000Z'},
    {id:1005,name:'হাফেজ আবদুল্লাহ',initial:'হ',qual:'দাওরা হাদিস, মাদ্রাসা',area:'ডাসার',subjects:['আরবি','কুরআন','হাদিস'],classes:'সব শ্রেণি',exp:'৮ বছর',fee:'১০০০-১৫০০',version:'মাদ্রাসা',avail:true,featured:false,pinnedToTop:false,isVerified:false,isPremium:false,bio:'ইসলামিক শিক্ষায় বিশেষজ্ঞ।',whatsapp:'01711000005',image:null,status:'approved',gender:'পুরুষ',createdAt:'2024-01-05T00:00:00.000Z'},
    {id:1006,name:'তানভীর আহমেদ',initial:'ত',qual:'বিএসসি (অনার্স)',area:'সদর',subjects:['পদার্থ','গণিত'],classes:'১০ম - ১২শ',exp:'২ বছর',fee:'২০০০-৩০০০',version:'বাংলা',avail:true,featured:false,pinnedToTop:false,isVerified:false,isPremium:false,bio:'উচ্চ মাধ্যমিকে বিশেষ দক্ষতা।',whatsapp:'01711000006',image:null,status:'approved',gender:'পুরুষ',createdAt:'2024-01-06T00:00:00.000Z'}
  ];}

  function _seedPosts(){return[
    {id:1001,title:'৯ম শ্রেণির জন্য গণিত শিক্ষক দরকার',cls:'৯ম',subject:'গণিত, পদার্থ',area:'সদর',days:'৩ দিন',budget:'২০০০ টাকা',version:'বাংলা',note:'ছেলে শিক্ষক পছন্দ',date:'২ দিন আগে',contact:'01800000001',isNew:true,status:'approved',jobStatus:'pending',archived:false,createdAt:'2024-01-10T00:00:00.000Z'},
    {id:1002,title:'৫ম শ্রেণির জন্য গৃহ শিক্ষক',cls:'৫ম',subject:'সব বিষয়',area:'শিবচর',days:'৫ দিন',budget:'১২০০ টাকা',version:'বাংলা',note:'বাড়িতে এসে পড়াতে হবে',date:'৩ দিন আগে',contact:'01800000002',isNew:true,status:'approved',jobStatus:'assigned',archived:false,createdAt:'2024-01-09T00:00:00.000Z'},
    {id:1003,title:'HSC বিজ্ঞান বিভাগ — ইংরেজি মিডিয়াম',cls:'একাদশ',subject:'পদার্থ, রসায়ন',area:'সদর',days:'৪ দিন',budget:'৩৫০০ টাকা',version:'ইংরেজি',note:'অভিজ্ঞ শিক্ষক চাই',date:'৫ দিন আগে',contact:'01800000003',isNew:false,status:'approved',jobStatus:'completed',archived:false,createdAt:'2024-01-07T00:00:00.000Z'},
    {id:1004,title:'আরবি ও কুরআন শিক্ষক প্রয়োজন',cls:'প্রাথমিক',subject:'কুরআন, আরবি',area:'কালকিনি',days:'৬ দিন',budget:'৮০০ টাকা',version:'মাদ্রাসা',note:'মহিলা শিক্ষক পছন্দনীয়',date:'৭ দিন আগে',contact:'01800000004',isNew:false,status:'approved',jobStatus:'pending',archived:false,createdAt:'2024-01-05T00:00:00.000Z'},
    {id:1005,title:'৮ম শ্রেণি — বাংলা ও ইংরেজি',cls:'৮ম',subject:'বাংলা, ইংরেজি',area:'রাজৈর',days:'৩ দিন',budget:'১৫০০ টাকা',version:'বাংলা',note:'শিক্ষার্থী দুজন',date:'১০ দিন আগে',contact:'01800000005',isNew:false,status:'approved',jobStatus:'pending',archived:false,createdAt:'2024-01-02T00:00:00.000Z'}
  ];}

  function _seedConfig(){return{
    app:{name:'মাদারীপুর টিউশন',subtitle:'শিক্ষক খুঁজুন সহজে',heroTitle:'সেরা শিক্ষক খুঁজুন মাদারীপুরে',heroSubtitle:'অভিজ্ঞ ও যাচাইকৃত শিক্ষকদের সাথে সংযুক্ত হোন — সম্পূর্ণ বিনামূল্যে',featuredTitle:'ফিচার্ড শিক্ষক',whatsapp:'01712345678',facebook:'https://www.facebook.com/groups/madaripur.tuition',themeColor:'#0F766E',
      web3formsKey:'',adminEmail:'admin@madaripur-tuition.com',
      dbEnabled:false,dbBase:'',dbKey:'',dbTeachers:'',dbPosts:'',dbLeads:'',dbConfig:''
    },
    areas:['সব','সদর','শিবচর','কালকিনি','রাজৈর','ডাসার'],
    mediums:['বাংলা','ইংরেজি','মাদ্রাসা'],
    subjects:['গণিত','বাংলা','ইংরেজি','পদার্থ','রসায়ন','বিজ্ঞান','ICT','আরবি','কুরআন','হাদিস','সব বিষয়'],
    classes:['১ম','২য়','৩য়','৪র্থ','৫ম','৬ষ্ঠ','৭ম','৮ম','৯ম','১০ম','একাদশ','দ্বাদশ','প্রাথমিক','সব শ্রেণি'],
    weeklyDays:['২ দিন','৩ দিন','৪ দিন','৫ দিন','৬ দিন'],
    whyCards:[
      {icon:'✅',title:'বিশ্বস্ত শিক্ষক',desc:'সকল শিক্ষক যাচাইকৃত এবং অভিজ্ঞ'},
      {icon:'🆓',title:'সম্পূর্ণ বিনামূল্যে',desc:'কোনো চার্জ ছাড়াই সেবা নিন'},
      {icon:'⚡',title:'দ্রুত যোগাযোগ',desc:'সরাসরি শিক্ষকের সাথে যোগাযোগ করুন'},
      {icon:'🏅',title:'স্থানীয় বিশেষজ্ঞ',desc:'মাদারীপুরের সেরা শিক্ষকরা এখানে'}
    ]
  };}

  return{
    init,
    flush,ready,
    getAllTeachers,getApprovedTeachers,getPendingTeachers,getRejectedTeachers,
    getFeaturedTeachers,getTeacherById,filterTeachers,getRotatedTeachers,
    addTeacher,updateTeacher,deleteTeacher,deleteTeacherReq,
    approveTeacher,rejectTeacher,togglePin,toggleVerified,togglePremium,
    getAllPosts,getApprovedPosts,getPendingPosts,getRejectedPosts,
    getArchivedPosts,getExpiredPosts,getRecentPosts,getPostById,filterPosts,
    addPost,updatePost,deletePost,deletePostReq,
    approvePost,rejectPost,setJobStatus,
    archivePost,unarchivePost,expirePost,renewPost,
    trackLead,getAllLeads,getLeadById,updateLead,deleteLead,filterLeads,
    getConfig,getAppMeta,getAreas,getMediums,getClasses,getSubjects,
    getWeeklyDays,getWhyCards,getWhatsApp,getFacebook,updateConfig,
    getPublicStats,getAdminStats,
    exportBackup,importBackup,resetToSeed,clearPendingRequests
  };
})();
