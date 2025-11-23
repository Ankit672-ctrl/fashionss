/* app.js - handles show/hide password, OTP flow, signup/login simulation,
   real-time posting, search and profile loading. Works entirely client-side.
*/

(() => {
  // Basic simulated user store (localStorage-backed)
  const STORAGE_KEY = 'fch_users_v1';
  const FEED_KEY = 'fch_feed_v1';
  const SESSION_KEY = 'fch_session';
  const OTP_KEY = 'fch_otp';

  // Utility
  const $ = sel => document.querySelector(sel);
  const $$ = sel => Array.from(document.querySelectorAll(sel));

  function saveUsers(users){ localStorage.setItem(STORAGE_KEY, JSON.stringify(users)); }
  function loadUsers(){ return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); }
  function saveFeed(feed){ localStorage.setItem(FEED_KEY, JSON.stringify(feed)); }
  function loadFeed(){ return JSON.parse(localStorage.getItem(FEED_KEY) || '[]'); }
  function setSession(user){ localStorage.setItem(SESSION_KEY, JSON.stringify(user)); }
  function getSession(){ return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null'); }
  function clearSession(){ localStorage.removeItem(SESSION_KEY); }
  function setOtp(obj){ localStorage.setItem(OTP_KEY, JSON.stringify(obj)); }
  function getOtp(){ return JSON.parse(localStorage.getItem(OTP_KEY) || 'null'); }

  // Create sample users if none
  function ensureSampleUsers(){
    if (loadUsers().length === 0){
      const sample = [
        {id: 'u1', firstName:'Sofia', lastName:'Dev', email:'sofia@example.com', category:'Designer', bio:'Minimalist designer. Slow fashion lover.', avatar:'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=400&auto=format&fit=crop&ixlib=rb-4.0.3&s=placeholder', followers:1200, following:240, likes:890},
        {id: 'u2', firstName:'Arjun', lastName:'K', email:'arjun@example.com', category:'Photographer', bio:'Editorial & street photographer.', avatar:'https://images.unsplash.com/photo-1519340333755-91b68d7be3b6?q=80&w=400&auto=format&fit=crop&ixlib=rb-4.0.3&s=placeholder', followers:880, following:180, likes:472},
        {id: 'u3', firstName:'Priya', lastName:'S', email:'priya@example.com', category:'Model', bio:'Runway & lookbook model.', avatar:'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?q=80&w=400&auto=format&fit=crop&ixlib=rb-4.0.3&s=placeholder', followers:620, following:150, likes:312}
      ];
      saveUsers(sample);
    }
    if (loadFeed().length === 0){
      const feedSample = [
        {id:'p1', authorId:'u2', authorName:'Arjun K', avatar:'https://images.unsplash.com/photo-1519340333755-91b68d7be3b6?q=80&w=400&auto=format&fit=crop&ixlib=rb-4.0.3&s=placeholder', text:'Golden hour editorial shot', media:'https://images.unsplash.com/photo-1517095948261-3aeb012f8ac2?q=80&w=1200&auto=format&fit=crop&ixlib=rb-4.0.3&s=placeholder', mediaType:'image', likes:12, created:Date.now()-1000*60*60},
        {id:'p2', authorId:'u1', authorName:'Sofia Dev', avatar:'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=400&auto=format&fit=crop&ixlib=rb-4.0.3&s=placeholder', text:'Sketches for upcoming capsule', media:'https://images.unsplash.com/photo-1503341455253-b2e723bb3dbb?q=80&w=1200&auto=format&fit=crop&ixlib=rb-4.0.3&s=placeholder', mediaType:'image', likes:31, created:Date.now()-1000*60*60*2}
      ];
      saveFeed(feedSample);
    }
  }

  // Show/hide password toggles across pages
  function initShowToggles(){
    $$('button.show-toggle').forEach(btn=>{
      btn.addEventListener('click', e=>{
        const targetId = btn.dataset.target;
        const input = document.getElementById(targetId);
        if (!input) return;
        if (input.type === 'password'){ input.type='text'; btn.textContent='Hide'; }
        else { input.type='password'; btn.textContent='Show'; }
      });
    });
  }

  // Signup handling
  function initSignup(){
    const form = $('#signupForm');
    if (!form) return;
    form.addEventListener('submit', e=>{
      e.preventDefault();
      const users = loadUsers();
      const id = 'u'+(Math.random().toString(36).slice(2,9));
      const user = {
        id,
        firstName:$('#firstName').value||'New',
        lastName:$('#lastName').value||'User',
        email:$('#signupEmail').value||`user${Date.now()}@example.com`,
        dob:$('#dob').value||'',
        gender:$('#gender').value||'',
        category:$('#signupCategory').value||'Other',
        bio:'',
        avatar:''
      };

      const photoFile = $('#profilePhoto').files && $('#profilePhoto').files[0];
      if (photoFile){
        const url = URL.createObjectURL(photoFile);
        user.avatar = url;
      } else {
        // placeholder avatar
        user.avatar = 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=400&auto=format&fit=crop&ixlib=rb-4.0.3&s=placeholder';
      }

      users.push(user);
      saveUsers(users);
      setSession(user);
      // redirect to dashboard
      location.href = 'dashboard.html';
    });

    // preview photo
    const photo = $('#profilePhoto');
    const preview = $('#photoPreview');
    photo.addEventListener('change', e=>{
      const f = photo.files[0];
      if (!f) { preview.innerHTML=''; return; }
      const img = document.createElement('img');
      img.src = URL.createObjectURL(f);
      preview.innerHTML = '';
      preview.appendChild(img);
    });
  }

  // Login handling (simple)
  function initLogin(){
    const form = $('#loginForm');
    if (!form) return;
    form.addEventListener('submit', e=>{
      e.preventDefault();
      // simplistic: find user by email or create temp
      const email = $('#loginEmail').value.trim();
      let users = loadUsers();
      let user = users.find(u=>u.email && u.email.toLowerCase()===email.toLowerCase());
      if (!user){
        // create a lightweight session user (demo)
        user = {id:'sess_'+Date.now(), firstName:email.split('@')[0], lastName:'', email, category:$('#loginCategory').value, avatar:'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=400&auto=format&fit=crop&ixlib=rb-4.0.3&s=placeholder', followers:0, following:0, likes:0};
      }
      setSession(user);
      location.href = 'dashboard.html';
    });

    // Forgot password
    const forgotLink = $('#forgotLink');
    if (forgotLink){
      forgotLink.addEventListener('click', e=>{
        e.preventDefault();
        $('#loginForm').classList.add('hidden');
        $('#forgotStep1').classList.remove('hidden');
      });
    }

    // Step1: send code
    $('#sendCodeBtn')?.addEventListener('click', ()=>{
      const phone = $('#forgotPhone').value.trim();
      // simulate code
      const code = String(Math.floor(100000 + Math.random()*900000));
      setOtp({phone, code, created:Date.now()});
      // for demo show code in console (in real app this would be SMS)
      console.info('OTP for demo:', code);
      $('#forgotStep1').classList.add('hidden');
      $('#forgotStep2').classList.remove('hidden');
      $('#otpError').classList.add('hidden');
      alert('A verification code was (simulated) sent — check console for code in this demo.');
    });

    // verify OTP
    $('#verifyOtpBtn')?.addEventListener('click', ()=>{
      const entered = $('#otpInput').value.trim();
      const otp = getOtp();
      if (!otp){ $('#otpError').classList.remove('hidden'); $('#otpError').textContent='No code generated'; return; }
      if (entered === otp.code){
        $('#forgotStep2').classList.add('hidden');
        $('#forgotStep3').classList.remove('hidden');
        $('#otpError').classList.add('hidden');
      } else {
        $('#otpError').classList.remove('hidden');
        $('#otpError').textContent = 'Incorrect Code';
      }
    });

    $('#resendOtp')?.addEventListener('click', ()=>{
      // simple resend
      const otp = getOtp();
      if (!otp) { alert('No OTP session. Click Send Code again.'); return; }
      const code = String(Math.floor(100000 + Math.random()*900000));
      setOtp({phone:otp.phone, code, created:Date.now()});
      console.info('Resent OTP for demo:', code);
      alert('Code resent (simulated). Check console for code.');
    });

    $('#setNewPassBtn')?.addEventListener('click', ()=>{
      const np = $('#newPass').value, cp = $('#confirmNewPass').value;
      if (!np || np !== cp){ alert('Passwords do not match'); return; }
      alert('Password reset simulated — now you can log in with your account (demo).');
      localStorage.removeItem(OTP_KEY);
      $('#forgotStep3').classList.add('hidden');
      $('#loginForm').classList.remove('hidden');
    });

    // cancellation
    $('#cancelForgot1')?.addEventListener('click', ()=>{ $('#forgotStep1').classList.add('hidden'); $('#loginForm').classList.remove('hidden'); });
    $('#cancelForgot2')?.addEventListener('click', ()=>{ $('#forgotStep2').classList.add('hidden'); $('#loginForm').classList.remove('hidden'); });
    $('#cancelForgot3')?.addEventListener('click', ()=>{ $('#forgotStep3').classList.add('hidden'); $('#loginForm').classList.remove('hidden'); });
  }

  // Dashboard feed and posting
  function initDashboard(){
    if (!document.body.classList.contains('dashboard-page')) return;
    ensureSampleUsers();
    initShowToggles();

    const feedListEl = $('#feedList');
    const feedTemplate = $('#postTemplate');
    const postBtn = $('#postBtn');
    const postText = $('#postText');
    const postMedia = $('#postMedia');
    const postMediaURL = $('#postMediaURL');

    function renderFeed(){
      const feed = loadFeed().sort((a,b)=>b.created - a.created);
      feedListEl.innerHTML = '';
      feed.forEach(item=>{
        const node = feedTemplate.content.cloneNode(true);
        node.querySelector('.post-card').dataset.id = item.id;
        node.querySelector('.post-avatar').src = item.avatar;
        node.querySelector('.post-author').textContent = item.authorName;
        node.querySelector('.post-meta').textContent = timeAgo(item.created);
        node.querySelector('.post-text').textContent = item.text||'';
        const mediaWrap = node.querySelector('.post-media');
        if (item.media){
          if (item.mediaType && item.mediaType.startsWith('video')){
            const v = document.createElement('video'); v.src = item.media; v.controls=true; v.loop=false; v.muted=true; v.playsInline=true; v.style.maxHeight='420px';
            mediaWrap.appendChild(v);
          } else {
            const img = document.createElement('img'); img.src = item.media; mediaWrap.appendChild(img);
          }
        }
        node.querySelector('.like-count').textContent = item.likes || 0;
        // events
        node.querySelector('.like-btn').addEventListener('click', (e)=>{
          item.likes = (item.likes||0) + 1;
          saveFeedRawUpdate(item.id, {likes:item.likes});
          renderFeed();
        });
        node.querySelector('.follow-btn').addEventListener('click', ()=>{
          alert('Followed ' + item.authorName + ' (simulated).');
        });
        node.querySelector('.view-profile').addEventListener('click', ()=>{
          // open profile of author
          location.href = 'profile.html?uid=' + item.authorId;
        });
        feedListEl.appendChild(node);
      });
    }

    function saveFeedRawUpdate(id, updates){
      const feed = loadFeed();
      const idx = feed.findIndex(f=>f.id===id);
      if (idx===-1) return;
      feed[idx] = {...feed[idx], ...updates};
      saveFeed(feed);
    }

    function timeAgo(ts){
      const s = Math.floor((Date.now()-ts)/1000);
      if (s < 60) return `${s}s`;
      if (s < 3600) return `${Math.floor(s/60)}m`;
      if (s < 86400) return `${Math.floor(s/3600)}h`;
      return `${Math.floor(s/86400)}d`;
    }

    // Post
    postBtn?.addEventListener('click', async ()=>{
      const text = postText.value.trim();
      let mediaUrl = postMediaURL.value.trim();
      let mediaType = '';
      // if file chosen, create object URL
      if (postMedia.files && postMedia.files[0]){
        const file = postMedia.files[0];
        mediaType = file.type;
        mediaUrl = URL.createObjectURL(file);
      }
      const session = getSession() || {firstName:'You', id:'you', avatar:'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=400&auto=format&fit=crop&ixlib=rb-4.0.3&s=placeholder'};
      const post = {
        id: 'p_'+Math.random().toString(36).slice(2,9),
        authorId: session.id,
        authorName: session.firstName + (session.lastName?(' '+session.lastName):''),
        avatar: session.avatar,
        text,
        media: mediaUrl || '',
        mediaType: mediaType,
        likes: 0,
        created: Date.now()
      };
      const feed = loadFeed();
      feed.push(post);
      saveFeed(feed);
      // clear inputs
      postText.value=''; postMedia.value=''; postMediaURL.value='';
      renderFeed();
      // scroll to top of feed
      window.scrollTo({top:0, behavior:'smooth'});
    });

    // initial feed render
    renderFeed();

    // search
    $('#searchBtn')?.addEventListener('click', handleSearch);
    $('#globalSearch')?.addEventListener('keydown', e=>{ if (e.key==='Enter') handleSearch();});
    function handleSearch(){
      const q = $('#globalSearch').value.trim().toLowerCase();
      if (!q) return;
      const users = loadUsers();
      const matches = users.filter(u => (u.firstName + ' ' + (u.lastName||'')).toLowerCase().includes(q) || (u.email||'').toLowerCase().includes(q));
      const resultsEl = $('#searchResults');
      resultsEl.innerHTML = '';
      if (matches.length===0){
        resultsEl.innerHTML = '<div class="result muted">No results</div>';
        resultsEl.classList.remove('hidden');
        return;
      }
      matches.forEach(u=>{
        const div = document.createElement('div'); div.className='result';
        div.innerHTML = `<img src="${u.avatar}" /><div><strong>${u.firstName} ${u.lastName||''}</strong><div class="muted">${u.category||''}</div></div>`;
        div.addEventListener('click', ()=>{ location.href = 'profile.html?uid=' + u.id; });
        resultsEl.appendChild(div);
      });
      resultsEl.classList.remove('hidden');
    }

    // mini profile avatar
    const sess = getSession();
    if (sess){
      $('#miniAvatar').src = sess.avatar || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=400&auto=format&fit=crop&ixlib=rb-4.0.3&s=placeholder';
      $('.mini-name').textContent = sess.firstName || 'You';
    }

    // logout button
    $('#logoutBtn')?.addEventListener('click', ()=>{ clearSession(); location.href = 'index.html'; });
  }

  // Profile page rendering
  function initProfile(){
    if (!document.body.classList.contains('profile-page')) return;
    initShowToggles();
    ensureSampleUsers();

    // parse uid from query
    const params = new URLSearchParams(location.search);
    let uid = params.get('uid');
    const users = loadUsers();
    let user = null;
    if (uid) user = users.find(u=>u.id===uid);
    if (!user){
      // if no uid, use session
      user = getSession() || users[0];
    }

    // fill profile info
    $('#profileName').textContent = (user.firstName || '') + (user.lastName?(' ' + user.lastName):'');
    $('#profileCategory').textContent = user.category || 'Creative';
    $('#profileBio').textContent = user.bio || 'Passionate about fashion and creative collaborations.';
    $('#profileAvatar').src = user.avatar || '';
    $('#profileCover').src = 'https://images.unsplash.com/photo-1519681393784-d120267933ba?q=80&w=1400&auto=format&fit=crop&ixlib=rb-4.0.3&s=placeholder';
    $('#profileFollowers').textContent = user.followers || 0;
    $('#profileFollowing').textContent = user.following || 0;
    $('#profileLikes').textContent = user.likes || 0;

    // load some sample gallery items (from feed authored by this user)
    const feed = loadFeed().filter(f => f.authorId === user.id);
    const gallery = $('#gallery');
    gallery.innerHTML = '';
    // if no feed items, add some placeholders
    if (feed.length === 0){
      const placeholders = [
        'https://images.unsplash.com/photo-1520975918368-0c8b9f03b6a2?q=80&w=1200&auto=format&fit=crop&ixlib=rb-4.0.3&s=placeholder',
        'https://images.unsplash.com/photo-1522881451255-f59ad836fdfb?q=80&w=1200&auto=format&fit=crop&ixlib=rb-4.0.3&s=placeholder',
        'https://images.unsplash.com/photo-1503342217505-b0a15d1b8f0d?q=80&w=1200&auto=format&fit=crop&ixlib=rb-4.0.3&s=placeholder'
      ];
      placeholders.forEach(src=>{
        const el = document.createElement('img'); el.src = src;
        gallery.appendChild(el);
      });
    } else {
      feed.forEach(item=>{
        if (item.mediaType && item.mediaType.startsWith('video')){
          const v = document.createElement('video'); v.src = item.media; v.controls=true;
          gallery.appendChild(v);
        } else {
          const img = document.createElement('img'); img.src = item.media;
          gallery.appendChild(img);
        }
      });
    }

    // follow button
    $('#followProfileBtn')?.addEventListener('click', ()=>{
      alert('Following ' + (user.firstName || 'this user') + ' (simulated).');
      // increment display count
      const cur = parseInt($('#profileFollowers').textContent || '0') + 1;
      $('#profileFollowers').textContent = cur;
    });
  }

  // Initialize common features on all pages
  function initCommon(){
    initShowToggles();
    ensureSampleUsers();
    // wire up getStarted on welcome
    const getStarted = document.getElementById('getStartedBtn');
    if (getStarted) getStarted.addEventListener('click', ()=>{ /* navigation handled by anchor */ });

    // make elements with class '.hidden' actually hidden from a11y if needed
    document.querySelectorAll('.hidden').forEach(el => el.setAttribute('aria-hidden','true'));
  }

  // Run initializers depending on page
  document.addEventListener('DOMContentLoaded', ()=>{
    initCommon();
    initSignup();
    initLogin();
    initDashboard();
    initProfile();
  });

})();
