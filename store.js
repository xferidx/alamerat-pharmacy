/* Shared data layer for the shop (index.html) and the admin page (admin.html).
   Uses Firebase (Auth + Firestore) when config.js has a Firebase config,
   otherwise falls back to this browser's localStorage ("demo mode"). */
(function () {
  const CFG = window.AMIRAT_CONFIG || {};
  const FB = CFG.firebase || {};
  const useFirebase = !!(FB.apiKey && FB.projectId && window.firebase);

  const BRANDS = [
    'Panadol','Brufen','Augmentin','Nexium','Claritine','Voltaren','Aspirin','Zyrtec','Otrivin','Strepsils',
    'Pfizer','GSK','Novartis','Sanofi','Bayer','Abbott','AstraZeneca','MSD','Roche','Hikma','Julphar',
    'SDI سامراء','Pioneer','Centrum','Solgar','Omega 3','Vichy','La Roche-Posay','CeraVe','Bioderma',
    'Eucerin','Avène','Nivea','Aptamil','Similac','Bebelac',"Johnson's",'Sebamed','Pampers','Corega',
    'Sensodyne','Oral-B','Colgate','OMRON','Accu-Chek','Contour'
  ];
  // Main categories → subcategories. Products store `cat` (main key) and optionally `subcat` (sub key).
  const TREE = [
    {k:'meds', n:'الأدوية', e:'💊', subs:[
      {k:'pain', n:'مسكنات وخافض حرارة', e:'🤕'}, {k:'antibiotic', n:'مضادات حيوية', e:'🦠'},
      {k:'cold', n:'البرد والحساسية', e:'🤧'}, {k:'stomach', n:'المعدة والهضم', e:'🫃'},
      {k:'chronic', n:'الضغط والسكر', e:'❤️‍🩹'}]},
    {k:'vit', n:'فيتامينات ومكملات غذائية', e:'🍊', subs:[
      {k:'multi', n:'فيتامينات متعددة', e:'💊'}, {k:'vitd', n:'فيتامين د', e:'☀️'},
      {k:'omega', n:'أوميغا 3', e:'🐟'}, {k:'immune', n:'المناعة', e:'🛡️'}, {k:'iron', n:'حديد وكالسيوم', e:'🦴'}]},
    {k:'skin', n:'العناية بالبشرة', e:'🧴', subs:[
      {k:'cleanser', n:'غسول', e:'🫧'}, {k:'moist', n:'مرطبات', e:'💧'}, {k:'sun', n:'واقي شمس', e:'☀️'},
      {k:'serum', n:'سيروم', e:'✨'}, {k:'acne', n:'حب الشباب', e:'🔴'}, {k:'kbeauty', n:'الجمال الكوري', e:'🇰🇷'}]},
    {k:'beauty', n:'مستحضرات التجميل', e:'💄', subs:[
      {k:'mascara', n:'ماسكارا', e:'👁️'}, {k:'makeup', n:'مكياج', e:'🎨'}, {k:'eyeliner', n:'أقلام العين', e:'✏️'},
      {k:'lips', n:'الشفاه', e:'💋'}, {k:'nails', n:'الأظافر', e:'💅'}]},
    {k:'perfume', n:'العطور', e:'🌸', subs:[
      {k:'women', n:'عطور نسائية', e:'👩'}, {k:'men', n:'عطور رجالية', e:'👨'}, {k:'deo', n:'مزيلات العرق', e:'🌿'}]},
    {k:'hair', n:'العناية بالشعر', e:'💇', subs:[
      {k:'shampoo', n:'شامبو وبلسم', e:'🧴'}, {k:'hairloss', n:'تساقط الشعر', e:'🪮'}, {k:'oils', n:'زيوت وسيروم الشعر', e:'🫒'}]},
    {k:'baby', n:'العناية بالأم والطفل', e:'🤱', subs:[
      {k:'milk', n:'حليب الأطفال', e:'🍼'}, {k:'diapers', n:'الحفاضات', e:'🧷'},
      {k:'babycare', n:'عناية الطفل', e:'🧸'}, {k:'mom', n:'الحمل والرضاعة', e:'🤰'}]},
    {k:'oral', n:'الفم والأسنان', e:'🦷', subs:[
      {k:'paste', n:'معجون الأسنان', e:'🪥'}, {k:'brush', n:'فرش الأسنان', e:'🪥'}, {k:'dentures', n:'أطقم الأسنان', e:'😁'}]},
    {k:'dev', n:'أجهزة ومعدات طبية', e:'🩺', subs:[
      {k:'bp', n:'أجهزة الضغط', e:'💓'}, {k:'sugar', n:'أجهزة السكر', e:'🩸'},
      {k:'thermo', n:'موازين الحرارة', e:'🌡️'}, {k:'firstaid', n:'الإسعافات الأولية', e:'🩹'}]},
    {k:'food', n:'أطعمة صحية وعضوية', e:'🍯', subs:[
      {k:'honey', n:'عسل طبيعي', e:'🍯'}, {k:'sugarfree', n:'بدائل السكر', e:'🍬'}, {k:'snacks', n:'سناكس صحية', e:'🥜'}]},
  ];
  const CATS = Object.fromEntries(TREE.map(c => [c.k, c.n]));
  // "shop by need" — the admin ticks these on a product; the store's need tiles use them
  const NEEDS = [
    {k:'focus', n:'زيادة التركيز', e:'🧠', cat:'vit'}, {k:'devices', n:'أجهزة الفحص', e:'🌡️', cat:'dev'},
    {k:'elderly', n:'العناية بكبار السن', e:'👵', cat:'dev'}, {k:'hairloss', n:'مضاد تساقط الشعر', e:'💇', cat:'skin'},
    {k:'teeth', n:'العناية بالأسنان', e:'🦷', cat:'oral'}, {k:'weight', n:'خسارة الوزن', e:'⚖️', cat:'vit'},
    {k:'baby', n:'رعاية الطفل', e:'👶', cat:'baby'}, {k:'hair', n:'صحة الشعر', e:'💆', cat:'skin'},
    {k:'bones', n:'الكسور والعظام', e:'🦴', cat:'vit'}, {k:'sleep', n:'يساعد على النوم', e:'😴', cat:'meds'}
  ];
  const EMAIL_DOMAIN = '@alamerat-pharmacy.app';
  const LS_PRODUCTS = 'amirat_products', LS_ADMIN = 'amirat_admin', SS_SESSION = 'amirat_session';

  let db = null, auth = null;
  if (useFirebase) {
    firebase.initializeApp(FB);
    db = firebase.firestore();
    if (firebase.auth) auth = firebase.auth();
  }

  const cleanUser = u => String(u || '').trim().toLowerCase();
  const validUser = u => /^[a-z0-9._-]{3,30}$/.test(u);

  async function hash(text) {
    if (window.crypto && crypto.subtle) {
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
      return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
    }
    let h = 0; for (const c of text) h = (h * 31 + c.charCodeAt(0)) | 0; return 'x' + h;
  }

  function arabicAuthError(e) {
    const c = (e && e.code) || '';
    if (c.includes('wrong-password') || c.includes('invalid-credential') || c.includes('user-not-found') || c.includes('invalid-login'))
      return 'اسم المستخدم أو كلمة المرور غير صحيحة';
    if (c.includes('email-already-in-use')) return 'اسم المستخدم هذا مستخدم مسبقاً';
    if (c.includes('weak-password')) return 'كلمة المرور ضعيفة — ٦ أحرف على الأقل';
    if (c.includes('too-many-requests')) return 'محاولات كثيرة، انتظر قليلاً ثم حاول مجدداً';
    if (c.includes('network')) return 'تحقق من اتصال الإنترنت';
    if (c.includes('permission-denied')) return 'لا تملك صلاحية لهذا الإجراء';
    return (e && e.message) || 'حدث خطأ غير متوقع';
  }

  const Store = {
    mode: useFirebase ? 'firebase' : 'local',
    BRANDS, CATS, TREE, NEEDS,
    subName(cat, sub) { const c = TREE.find(x => x.k === cat); const s = c && c.subs.find(x => x.k === sub); return s ? s.n : ''; },

    /* ---------- products ---------- */
    async listProducts() {
      if (useFirebase) {
        const snap = await db.collection('products').orderBy('createdAt', 'desc').get();
        return snap.docs.map(d => ({ id: d.id, ...d.data() }));
      }
      return JSON.parse(localStorage.getItem(LS_PRODUCTS) || '[]');
    },
    async saveProduct(p) {
      const data = { ...p }; delete data.id;
      data.updatedAt = Date.now();
      if (useFirebase) {
        if (p.id) { await db.collection('products').doc(p.id).update(data); return p.id; }
        data.createdAt = Date.now();
        const ref = await db.collection('products').add(data); return ref.id;
      }
      const list = JSON.parse(localStorage.getItem(LS_PRODUCTS) || '[]');
      if (p.id) { const i = list.findIndex(x => x.id === p.id); if (i > -1) list[i] = { ...list[i], ...data, id: p.id }; }
      else { data.createdAt = Date.now(); data.id = 'p' + Date.now().toString(36); list.unshift(data); }
      try { localStorage.setItem(LS_PRODUCTS, JSON.stringify(list)); }
      catch (e) { throw new Error('امتلأت ذاكرة المتصفح (وضع التجربة). احذف بعض المنتجات أو اربط Firebase.'); }
      return p.id || data.id;
    },
    async deleteProduct(id) {
      if (useFirebase) return db.collection('products').doc(id).delete();
      const list = JSON.parse(localStorage.getItem(LS_PRODUCTS) || '[]').filter(x => x.id !== id);
      localStorage.setItem(LS_PRODUCTS, JSON.stringify(list));
    },

    /* ---------- admin account ---------- */
    async adminExists() {
      if (useFirebase) return (await db.collection('meta').doc('admin').get()).exists;
      return !!localStorage.getItem(LS_ADMIN);
    },
    async createAdmin(username, password) {
      const u = cleanUser(username);
      if (!validUser(u)) throw new Error('اسم المستخدم: ٣ أحرف إنجليزية أو أرقام على الأقل، بدون مسافات');
      if (String(password).length < 6) throw new Error('كلمة المرور يجب أن تكون ٦ أحرف على الأقل');
      if (await this.adminExists()) throw new Error('يوجد حساب مدير مسبقاً — سجّل الدخول');
      if (useFirebase) {
        try {
          const cred = await auth.createUserWithEmailAndPassword(u + EMAIL_DOMAIN, password);
          await db.collection('meta').doc('admin').set({ uid: cred.user.uid, username: u, createdAt: Date.now() });
        } catch (e) { throw new Error(arabicAuthError(e)); }
        return;
      }
      localStorage.setItem(LS_ADMIN, JSON.stringify({ username: u, pass: await hash(u + ':' + password) }));
      sessionStorage.setItem(SS_SESSION, u);
    },
    async signIn(username, password) {
      const u = cleanUser(username);
      if (useFirebase) {
        try { await auth.signInWithEmailAndPassword(u + EMAIL_DOMAIN, password); }
        catch (e) { throw new Error(arabicAuthError(e)); }
        return;
      }
      const a = JSON.parse(localStorage.getItem(LS_ADMIN) || 'null');
      if (!a || a.username !== u || a.pass !== await hash(u + ':' + password))
        throw new Error('اسم المستخدم أو كلمة المرور غير صحيحة');
      sessionStorage.setItem(SS_SESSION, u);
    },
    async changePassword(oldPass, newPass) {
      if (String(newPass).length < 6) throw new Error('كلمة المرور الجديدة يجب أن تكون ٦ أحرف على الأقل');
      if (useFirebase) {
        const user = auth.currentUser;
        try {
          const cred = firebase.auth.EmailAuthProvider.credential(user.email, oldPass);
          await user.reauthenticateWithCredential(cred);
          await user.updatePassword(newPass);
        } catch (e) { throw new Error(arabicAuthError(e)); }
        return;
      }
      const a = JSON.parse(localStorage.getItem(LS_ADMIN));
      if (a.pass !== await hash(a.username + ':' + oldPass)) throw new Error('كلمة المرور الحالية غير صحيحة');
      a.pass = await hash(a.username + ':' + newPass);
      localStorage.setItem(LS_ADMIN, JSON.stringify(a));
    },
    /* Demo mode only: forget the admin account on this device, optionally the products too.
       (Live mode: reset the password from the Firebase console — see README.) */
    resetLocal(alsoProducts) {
      if (useFirebase) throw new Error('في الوضع المباشر تتم إعادة التعيين من لوحة Firebase');
      localStorage.removeItem(LS_ADMIN); sessionStorage.removeItem(SS_SESSION);
      if (alsoProducts) localStorage.removeItem(LS_PRODUCTS);
    },
    async deleteAllProducts() {
      if (useFirebase) {
        const snap = await db.collection('products').get();
        await Promise.all(snap.docs.map(d => d.ref.delete()));
        return;
      }
      localStorage.removeItem(LS_PRODUCTS);
    },
    async signOut() {
      if (useFirebase) return auth.signOut();
      sessionStorage.removeItem(SS_SESSION);
    },
    /* calls cb(username|null) now and whenever the login state changes */
    onAuth(cb) {
      if (useFirebase) {
        auth.onAuthStateChanged(async user => {
          if (!user) return cb(null);
          // only the registered admin counts as logged in
          try {
            const m = await db.collection('meta').doc('admin').get();
            if (m.exists && m.data().uid === user.uid) cb(m.data().username);
            else { await auth.signOut(); cb(null); }
          } catch (e) { cb(null); }
        });
        return;
      }
      cb(sessionStorage.getItem(SS_SESSION));
    }
  };

  window.Store = Store;
})();
