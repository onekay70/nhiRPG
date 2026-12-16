# Changelog — Enhance Pass (v1.1)

## Round 12 - Event Krismas (Neon Xmas)
- `js/event.js`: sistem event bermusim berasaskan tarikh (`Event.LIST`). Neon Xmas aktif 16 Dis 2026 - 2 Jan 2027: menang battle = token (boss +2, arena +1), kedai event 6 item dengan had belian, salji hiasan di skrin (dimatikan jika reduced-motion).
- Tab Daily papar kedai + baki hari. Bila event tamat: kedai dan salji hilang, token reset untuk event seterusnya. Event baharu cukup ditambah dalam `Event.LIST`.

## Round 11 - Sinergi team
- `js/synergy.js`: bonus ikut gabungan elemen. 3 elemen sama = ATK +15%; 2 sama = ATK +6%; 3 berbeza = HP +10% & DEF +8%. Dikira dalam Team Power dan semua battle (kempen, arena, tower, dungeon, World Boss).
- Tab Team papar sinergi aktif + senarai peraturan. Auto Team kini cari kombinasi terbaik termasuk sinergi.

## Round 10 - Lucky Spin
- `js/spin.js`: roda harian di tab Daily. 1 pusingan percuma sehari + sehingga 3 tambahan (50 gems setiap satu). 8 hadiah: gold (2 tahap, ikut stage), gems, shards, gear, pet essence, JACKPOT (200 gems + 100 shards).
- Hadiah ditentukan dan disimpan dahulu, animasi hiasan sahaja (selamat jika reload semasa roda berputar). Titik notifikasi pada tab Daily bila pusingan percuma belum digunakan. Service worker cache v2.

## Round 9 - PWA
- `manifest.json`, `sw.js` dan ikon (`icons/`): game boleh dipasang ke skrin utama dan dimainkan offline. Service worker network-first (sentiasa versi terbaru bila online, cache sebagai sandaran).
- Perlu dihoskan melalui HTTPS (atau localhost); membuka `index.html` terus dari fail (file://) tetap berfungsi tapi tanpa ciri pasang/offline.

## Round 8 - Achievement & Apa Baru
- 5 achievement baru: Boss Raider, Raid Veteran, Forgemaster, Master Smith, Tower Climber.
- Statistik baru di tab More: World Boss runs, equipment ditempa, Tower tertinggi.
- Modal "Apa Baru" muncul sekali untuk pemain sedia ada; mesej tutorial akhir menyebut World Boss & Forge.

## Round 7 - Forge
- Tab Heroes > Inventory > Forge: gabung 3 equipment rarity sama (tak dipakai, tanpa enhance) jadi 1 rarity seterusnya. Kos gold ikut rarity sasaran; 8% peluang bonus naik 1 tier lagi. Boleh tempa berulang dari skrin keputusan.

## Round 6 - World Boss (gameplay baru)
- `js/worldboss.js`: boss mingguan (bertukar setiap Isnin, 4 boss) di tab Dungeon. 3 percubaan sehari, maks 12 pusingan setiap percubaan.
- Damage terkumpul sepanjang minggu membuka 5 milestone ganjaran (gems, shards, gold, gear); thresholds diskala ikut progress pemain pada awal minggu.
- Skor, rekod terbaik, badge titik pada tab, HUD khas dalam battle (damage + pusingan), halaman keputusan sendiri.
- Save lama serasi (data worldboss dijana automatik).

## Round 5 - QoL
- Heroes: susun (Rarity/Level/Power/★) + tapis elemen & rarity; pilihan disimpan dalam save.
- Team: butang Auto Team (hero power tertinggi) dan Kosongkan.
- Inventory: Jual Common / Jual <= Uncommon (hanya item tak dipakai & tanpa enhance, dengan pengesahan).
- Jual item yang dipakai / ada enhance / epic+ kini minta pengesahan dahulu.

## Round 4 - Ilustrasi pet
- `Art.pet()` dalam `js/art.js`: 6 pet SVG (Neon Fox, Aqua Slime, Ember Drake, Stone Turtle, Star Fairy, Void Cat) dengan animasi bernafas/berkelip/kilauan.
- Dipaparkan di tab Pets dan sebagai companion dalam battle; fallback emoji kekal.

## Round 3 - Muzik latar (BGM)
- New `Music` engine dalam `js/audio.js`: muzik prosedur Web Audio (tiada fail luar) - 3 lagu: menu (tenang), battle (rancak), boss (gelap, lebih laju). Crossfade, loop tanpa jahitan, berhenti bila tab disembunyikan.
- Auto tukar: menu di luar battle, battle/boss ikut musuh, kembali ke menu selepas menang/kalah.
- Tab More > Audio: suis Music + slider volum muzik berasingan (disimpan dalam save).

## Round 2 - Sprite & ilustrasi
- New `js/art.js`: procedural SVG illustrations - 50 unique chibi heroes (skin, hair, gear, weapon, wings/cape/halo by rarity) and 26 monster/boss designs. Emoji kept as fallback.
- Heroes, team, battle, summon and hero-detail now use the art; arena enemies show the opponent's hero.
- Idle breathing, blinking eyes and twinkling sparkles on UR/SSR (respects reduced-motion).

## 🐛 Bug fixes
**Crash / game-breaking**
- **Hero Detail tak boleh dibuka** — `html is not defined` dalam `UI.heroDetail`. Ditulis semula (set bonus + Auto Equip kini betul-betul muncul).
- **Tower crash** — `towerFloor is not defined` dalam `Battle.addBackgroundParticles`.
- **Medic/heal skill crash** — `Effects.emitHoly(...obj)` spread pada object → seluruh round beku. Dibetulkan.
- **Pet buff DEF crash** — `UI.toast` tak wujud → battle beku bila pet jenis buff aktif.

**Logik**
- Tower langsung **skip floor 5, 10, 15…** (buff modal keluar sebelum fight) → milestone reward & title tak pernah dapat. Dibetulkan.
- Tower buff **Crit / Elemental / Cooldown / Lifesteal / Dodge** sebelum ni tak digunakan dalam combat. Kini berfungsi. Buff "Heal 50%" (tiada kesan) ditukar jadi **Regen 6% HP/turn**.
- Stat **crit, lifesteal, healBonus, elemental dmg** dari set bonus & pet kini benar-benar guna dalam battle.
- Pet DEF buff **stack tanpa had** dan tak pernah tamat → kini tak stack, tamat ikut turn.
- Quest "Clear stage baru" **tak pernah naik progress**.
- **Login reward boleh claim 7 hari sekaligus** → kini sekali sehari. Kunci minggu (`getWeekKey`) ditukar ke Isnin–Ahad.
- Pemain baru: **Daily Quest kosong** & **Arena tiada lawan** sehingga hari esok → dijana terus.
- Selepas Arena, butang NEXT mulakan battle Campaign → kini pulang ke tab Arena. Dungeon/Arena tak auto-continue lagi.
- Tower: LEAVE tak kena apa-apa & battle tertinggal berjalan; tiada cara sambung run selepas reload → tambah `Tower.leave()` (guna 1 attempt) dan `Tower.resume()` (butang SAMBUNG RUN).
- Banner Featured akan **kosong selepas Mac 2027** → kini auto-berputar setiap 14 hari.
- Export save **gagal** bila ada karakter bukan-Latin1 → guna UTF-8 safe (save lama masih boleh diimport).
- Save lama dengan struktur quests/login/arena/tower tak lengkap → di-merge & di-repair.
- Audio setting (on/off & volume) kini disimpan dan dipulihkan.
- Reset harian kini turut berjalan bila game dibiarkan terbuka merentas tengah malam.
- Combo counter tak reset antara battle; slash effect tak berputar ikut sudut; particle canvas bersaiz 0×0 (tab tersembunyi semasa init) sehingga resize tetingkap → semua zarah tak pernah kelihatan.
- Cincin boss melebar satu arena; aura elemen berbentuk segi empat/berlian → bulat.
- Tutorial highlight `.hero-card` tak wujud → `#heroesGrid .card`.

## ✨ Visual / UI / UX
- **Latar** grid neon bergerak + aurora; HUD melekat di atas; tab dalam grid 2 baris (semua nampak) dengan **titik notifikasi** (quest/achievement/AFK/dungeon/arena/tower boleh claim).
- Wallet: pill berasingan, **count-up** nombor + kilauan naik/turun.
- Butang: gradient, **ripple**, sweep shine pada primary, pulse pada claim.
- Kad hero ikut rarity (gradient), **holo shimmer** untuk SSR/UR.
- Modal: animasi masuk, butang ✕, tutup dengan ESC. Toast: had 3, fade-out.
- **Battle**: bar HP berwarna + **jejak ghost**, "✦ READY" pada skill, banner nama skill, musuh spawn-in & **pecah bila mati**, confetti kemenangan, badge LEVEL UP, nombor damage dengan outline/DODGE, reward muncul berperingkat, pet dialih supaya tak tutup hero.
- **Summon reveal**: portal berputar → hero terbesar muncul (sinar untuk SSR/UR) → kad flip berperingkat + bunyi `rare`.
- **Hero Detail**: potret dengan sinar rarity, chip info, bar stat berwarna, kad skill.
- Stage grid: penanda boss ☠, stage semasa berdenyut; quest/achievement boleh-claim diserlahkan.
- Audio dirombak: noise + tone, throttle, bunyi baru (rare, coin, ok, fail, open), masih 100% Web Audio (tiada fail).
- Aksesibiliti: `prefers-reduced-motion`, focus ring, safe-area iPhone, layout desktop lebih lebar.

## 📁 Fail baru / diubah
- Baru: `css/enhance.css`, `js/polish.js`, `CHANGELOG.md`
- Ditulis semula: `js/audio.js`, `js/effects.js`
- Dipatch: `battle.js`, `ui.js`, `tower.js`, `state.js`, `gacha.js`, `pets.js`, `database.js`, `utils.js`, `main.js`, `tutorial.js`, `index.html`
