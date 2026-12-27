# صيدلية الأميرات — Al-Amirat Pharmacy, Karbala

An Arabic (RTL) e-commerce store for Al-Amirat Pharmacy, with an admin page where the pharmacist adds products from his phone.

| File | What it is |
|---|---|
| `index.html` | **Main store** (marketplace-style, no animation libraries): search-first header with delivery strip and category bar, hero slider, today's deals with countdown, category cards, best sellers, new arrivals, shop by need, product pages (`#p/<id>`), filtered lists with sorting (`#list?cat=…&sub=…&sort=…`), categories page, cart with WhatsApp checkout |
| `intro.html` | Introduction page about Dr. Adil Ahmed (the original animated site, with its 3 themes and soft music) |
| `vendor/` | Animation libraries used by `intro.html`: GSAP 3.15 + ScrollTrigger, Swiper 14 |
| `admin.html` | Admin page: create username/password, photograph a medicine, choose its brand, set its price |
| `store.js` | Shared data layer (Firebase, or this browser in demo mode) |
| `config.js` | Settings: Firebase keys, WhatsApp number, delivery fee |
| `assets/` | Logo and the pharmacist's photos |

## Using the admin page

1. Open `admin.html` (there's also a small "🔒 دخول الإدارة" link in the store's footer).
2. The first visit asks him to **create a username and password**. After that, the page only shows a login screen.
3. Tap **📷 الكاميرا** to photograph the medicine (or **🖼️ من المعرض** to pick a photo), choose the **brand**, the **section** and the **price**, then tap **حفظ ونشر في المتجر**.
4. The product shows up in the store. Each product can be edited, marked out of stock, or deleted.

Photos are resized and compressed on the phone (about 250 KB at most) before they're saved.

While the admin hasn't added any products, the store shows the demo products. Once he adds one, only his products are shown.

## Demo mode vs. live mode

**Demo mode (now):** `config.js` has no Firebase keys, so the account and the products are saved **only in the browser that added them**. This is good for showing him how it works on his phone, but customers won't see those products.

**Live mode:** connect a free Firebase project so products are saved online and every visitor sees them:

1. Go to <https://console.firebase.google.com> → **Add project** (the free Spark plan is enough).
2. **Build → Authentication → Get started → Sign-in method → Email/Password → Enable.**
3. **Build → Firestore Database → Create database** (production mode, any nearby region).
4. **Firestore → Rules:** replace the rules with the block below, then **Publish**.
5. **Project settings (⚙) → Your apps → Web `</>`** → register an app → copy `apiKey`, `authDomain`, `projectId` and `appId` into `config.js`.
6. **Authentication → Settings → Authorized domains → Add domain:** `xferidx.github.io` (and any custom domain later).
7. Open `admin.html` and create the admin account. Only that first account can add or change products.

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function isAdmin() {
      return request.auth != null
        && exists(/databases/$(database)/documents/meta/admin)
        && get(/databases/$(database)/documents/meta/admin).data.uid == request.auth.uid;
    }
    // who the admin is; can be set only once, by the first account
    match /meta/admin {
      allow read: if true;
      allow create: if request.auth != null
        && !exists(/databases/$(database)/documents/meta/admin)
        && request.resource.data.uid == request.auth.uid;
      allow update, delete: if false;
    }
    // everyone can see products; only the admin can change them
    match /products/{id} {
      allow read: if true;
      allow write: if isAdmin();
    }
  }
}
```

The keys in `config.js` are meant to be public in a web page; the rules above are what protect the data.

**If he forgets his password:** in the Firebase console, open **Authentication → Users** and reset it there. Or delete the user together with the `meta/admin` document so the setup screen appears again.

## Store extras

- **Themes:** the 🎨 button cycles through الأزرق الليلي (navy), النهاري (light) and الملكي (royal). On a keyboard, press **T** to cycle, or **Alt+1 / Alt+2 / Alt+3** to pick one. The choice is remembered.
- **Soft music:** the 🎵 button, or the **M** key. The music is generated live in the browser (warm chords with soft bells), so there are no audio files and nothing copyrighted. It never starts on its own.
