/* =========================================================
   Laboratorium Klasifikasi Eksoplanet · Visualisasi 3D dan Materi Belajar
   ========================================================= */

const API = {
  status:         '/api/status',
  diagnose:       '/api/diagnose',
  refresh:        '/api/refresh',
  refreshProgress:'/api/refresh/progress',
  lookupTIC:      '/api/lookup_tic',
  history:        '/api/history',
  historyClear:   '/api/history/clear',
  historyDownload:'/api/history/download',
  predict:        '/api/predict',
  predictCSV:     '/api/predict_csv',
  downloadReport: '/api/download-report',
  share:          '/api/share'
};
/* Nama berbahasa Indonesia untuk seluruh parameter yang digunakan model. */
const FEATURE_NAMES_ID = Object.freeze({
  pl_orbper: 'Periode orbit',
  pl_trandurh: 'Durasi transit',
  pl_trandep: 'Kedalaman transit',
  pl_rade: 'Ukuran planet dari pusat ke permukaannya (jari-jari)',
  pl_insol: 'Energi cahaya yang diterima planet (insolasi)',
  pl_eqt: 'Perkiraan suhu planet tanpa memperhitungkan cuaca/atmosfer secara rinci',
  st_tmag: 'Tingkat kecerlangan bintang menurut TESS (magnitudo)',
  st_dist: 'Jarak bintang',
  st_teff: 'Suhu efektif bintang',
  st_logg: 'Gravitasi permukaan bintang',
  st_rad: 'Ukuran bintang dari pusat ke permukaannya (jari-jari)',
  duration_fraction: 'Perbandingan lama transit terhadap satu putaran orbit',
  radius_ratio_catalog: 'Perbandingan ukuran planet dengan bintang induknya',
  expected_transit_depth_ppm: 'Perkiraan kedalaman transit berdasarkan rumus',
  relative_depth_discrepancy: 'Selisih antara kedalaman transit terukur dan perkiraan'
});


/* ---------- Curated Astrophysical Specimens (Edu & 3D Presets) ---------- */
const EXOPLANET_SPECIMENS = {
  trappist1e: {
    key: 'trappist1e',
    name: 'TRAPPIST-1e',
    tic_id: '278892590',
    badge: 'Zona Layak Huni',
    category: 'Terestrial Bersuhu Sedang',
    pl_orbper: 6.101,
    pl_trandurh: 0.95,
    pl_trandep: 5180,
    pl_rade: 0.92,
    pl_insol: 0.66,
    pl_eqt: 251,
    st_tmag: 14.0,
    st_dist: 12.43,
    st_teff: 2566,
    st_logg: 5.24,
    st_rad: 0.12,
    description: 'Salah satu eksoplanet berbatu paling menjanjikan di zona layak huni bintang katai ultra-dingin TRAPPIST-1. Menerima 66% dari energi cahaya yang diterima Bumi dengan suhu kesetimbangan sekitar 251 K.'
  },
  wasp12b: {
    key: 'wasp12b',
    name: 'WASP-12b',
    tic_id: '86396382',
    badge: 'Jupiter Panas Ultra-Panas',
    category: 'Raksasa Gas Sangat Panas',
    pl_orbper: 1.091,
    pl_trandurh: 3.01,
    pl_trandep: 13800,
    pl_rade: 19.4,
    pl_insol: 4120,
    pl_eqt: 2580,
    st_tmag: 11.1,
    st_dist: 427.0,
    st_teff: 6360,
    st_logg: 4.16,
    st_rad: 1.66,
    description: 'Raksasa gas ultra-panas yang mengorbit sangat dekat dengan bintang tipe-F hanya dalam 26 jam. Gaya pasang surut ekstrem meregangkan bentuknya dan memanaskan atmosfernya hingga >2.500 K.'
  },
  gj1214b: {
    key: 'gj1214b',
    name: 'GJ 1214b',
    tic_id: '467929202',
    badge: 'Sub-Neptunus Kaya Zat Mudah Menguap',
    category: 'Mini-Neptunus Berawan',
    pl_orbper: 1.580,
    pl_trandurh: 0.88,
    pl_trandep: 13500,
    pl_rade: 2.74,
    pl_insol: 16.4,
    pl_eqt: 596,
    st_tmag: 11.5,
    st_dist: 14.65,
    st_teff: 3250,
    st_logg: 5.02,
    st_rad: 0.22,
    description: 'Prototipe klasik kelas Sub-Neptunus dengan selubung atmosfer tebal kaya uap air dan kabut aerosol tinggi yang memantulkan spektrum transmisi.'
  },
  cancri55e: {
    key: 'cancri55e',
    name: '55 Cancri e (Janssen)',
    tic_id: '332064670',
    badge: 'Super-Bumi Lava',
    category: 'Dunia Silikat Cair',
    pl_orbper: 0.736,
    pl_trandurh: 1.58,
    pl_trandep: 380,
    pl_rade: 1.88,
    pl_insol: 2450,
    pl_eqt: 1958,
    st_tmag: 5.2,
    st_dist: 12.59,
    st_teff: 5172,
    st_logg: 4.43,
    st_rad: 0.94,
    description: 'Super-Bumi ekstrem dengan periode orbit kurang dari 18 jam. Sisi siangnya terkunci pasang surut dan tertutup lautan magma silikat pijar.'
  },
  toi700d: {
    key: 'toi700d',
    name: 'TOI-700 d',
    tic_id: '150428135',
    badge: 'Penemuan TESS Zona Layak Huni',
    category: 'Super-Bumi Bersuhu Sedang',
    pl_orbper: 37.42,
    pl_trandurh: 3.21,
    pl_trandep: 745,
    pl_rade: 1.14,
    pl_insol: 0.86,
    pl_eqt: 269,
    st_tmag: 10.9,
    st_dist: 31.13,
    st_teff: 3480,
    st_logg: 4.81,
    st_rad: 0.42,
    description: 'Planet seukuran Bumi pertama yang ditemukan misi NASA TESS di dalam zona layak huni bintang katai merah yang tenang.'
  },
  falsepos: {
    key: 'falsepos',
    name: 'Contoh Kandidat dengan Sinyal Palsu',
    tic_id: '999000111',
    badge: 'Perbedaan Kedalaman Transit yang Besar',
    category: 'Kemungkinan Bintang Ganda yang Saling Gerhana',
    pl_orbper: 1.42,
    pl_trandurh: 4.95,
    pl_trandep: 42000,
    pl_rade: 1.50,
    pl_insol: 680,
    pl_eqt: 1450,
    st_tmag: 10.2,
    st_dist: 240.0,
    st_teff: 6100,
    st_logg: 4.30,
    st_rad: 1.15,
    description: 'Contoh kasus positif palsu: kedalaman transit terukur (42.000 ppm) jauh melampaui prediksi dari jari-jari 1,5 R⊕ (~143 ppm), menandakan gerhana bintang pendamping.'
  }
};

let currentCloseupPlanet = {...EXOPLANET_SPECIMENS.trappist1e};
let studioPlanetState = {...EXOPLANET_SPECIMENS.trappist1e};
let modalPlanetState = {...EXOPLANET_SPECIMENS.trappist1e};

/* ---------- Utilities ---------- */
function pick(obj, ...keys){
  if(!obj) return undefined;
  for(const k of keys){
    if(obj[k] !== undefined && obj[k] !== null) return obj[k];
  }
  return undefined;
}
function esc(s){
  if(s === null || s === undefined) return '';
  return String(s).replace(/[&<>"']/g, c => (
    {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]
  ));
}
function fmtNum(v, digits){
  if(v === undefined || v === null || v === '') return '—';
  const n = Number(v);
  if(!isFinite(n)) return esc(String(v));
  const d = (digits === undefined) ? 3 : digits;
  return n.toLocaleString('id-ID', {minimumFractionDigits: d, maximumFractionDigits: d});
}
function fmtPct(v, digits){
  if(v === undefined || v === null || v === '') return '—';
  const n = Number(v);
  if(!isFinite(n)) return '—';
  const d = (digits === undefined) ? 1 : digits;
  return (n * 100).toFixed(d) + '%';
}
function fmtDateTime(d){
  if(!(d instanceof Date)) d = new Date(d);
  if(isNaN(d)) return '—';
  const p = n => String(n).padStart(2,'0');
  return d.getFullYear() + '-' + p(d.getMonth()+1) + '-' + p(d.getDate()) +
         ' ' + p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds());
}

/* ---------- Astrophysical Classification Bantuaner for 3D & Edu ---------- */
function classifyExoplanetPhysics(p){
  const rade = Number(p.pl_rade) || 1.2;
  const eqt = Number(p.pl_eqt) || 450;
  const insol = Number(p.pl_insol) || 1.0;
  const strad = Number(p.st_rad) || 1.0;
  const steff = Number(p.st_teff) || 5778;
  const orbper = Number(p.pl_orbper) || 10.0;

  let planetType = 'Super-Bumi';
  let regime = 'berbatu';
  if(rade < 1.25){ planetType = 'Planet Berbatu (Seukuran Bumi)'; regime = 'rocky'; }
  else if(rade < 2.0){ planetType = 'Super-Bumi'; regime = 'rocky'; }
  else if(rade < 4.0){ planetType = 'Sub-Neptunus'; regime = 'subneptune'; }
  else if(rade < 8.0){ planetType = 'Raksasa Es (Tipe Neptunus)'; regime = 'icegiant'; }
  else { planetType = 'Raksasa Gas (Tipe Jupiter)'; regime = 'gasgiant'; }

  let thermalZone = 'Hangat';
  let surfaceStyle = 'temperate';
  let atmosColor = 0x5ca4e6;
  let hasRings = false;

  if(regime === 'rocky'){
    if(eqt >= 950){
      thermalZone = 'Ultra-Panas · Dunia Lava';
      surfaceStyle = 'lava';
      atmosColor = 0xff6a33;
    } else if(eqt >= 340){
      thermalZone = 'Panas · Gurun / Rumah Kaca';
      surfaceStyle = 'arid';
      atmosColor = 0xe8a45c;
    } else if(eqt >= 195){
      thermalZone = 'Zona Layak Huni (Bersuhu Sedang)';
      surfaceStyle = 'temperate';
      atmosColor = 0x5db2ff;
    } else {
      thermalZone = 'Sangat Dingin · Dunia Es';
      surfaceStyle = 'ice';
      atmosColor = 0x9ce3ff;
    }
  } else if(regime === 'subneptune'){
    thermalZone = eqt > 750 ? 'Sub-Neptunus Panas' : 'Kaya zat mudah menguap / planet samudra (Hycean)';
    surfaceStyle = 'subneptune';
    atmosColor = 0x4dd2d6;
  } else if(regime === 'icegiant'){
    thermalZone = eqt > 600 ? 'Neptunus Panas' : 'Raksasa Es Dingin';
    surfaceStyle = 'icegiant';
    atmosColor = 0x4b7be5;
    hasRings = eqt < 420;
  } else {
    if(eqt >= 1100){
      thermalZone = 'Jupiter Panas Ultra-Panas';
      surfaceStyle = 'hotjupiter';
      atmosColor = 0xff7b42;
    } else {
      thermalZone = 'Raksasa Gas Bercincin';
      surfaceStyle = 'gasgiant';
      atmosColor = 0xe3b374;
      hasRings = eqt < 750;
    }
  }

  let starClass = 'Kelas G (Mirip Matahari)';
  let starColorHex = '#ffe29a';
  if(steff >= 7500){ starClass = 'Kelas A (Putih Kebiruan)'; starColorHex = '#cfe4ff'; }
  else if(steff >= 6000){ starClass = 'Kelas F (Putih Kekuningan)'; starColorHex = '#fff5d6'; }
  else if(steff >= 5200){ starClass = 'Kelas G (Kuning Matahari)'; starColorHex = '#ffe08c'; }
  else if(steff >= 3700){ starClass = 'Kelas K (Jingga Hangat)'; starColorHex = '#ffb469'; }
  else { starClass = 'Kelas M (Katai Merah)'; starColorHex = '#ff7648'; }

  const ratio = (rade * 6371) / (strad * 695700);
  const calcDepthPpm = (ratio * ratio) * 1e6;
  const measuredDepth = (p.pl_trandep != null && isFinite(Number(p.pl_trandep)))
    ? Number(p.pl_trandep) : calcDepthPpm;

  return {
    rade, eqt, insol, strad, steff, orbper,
    planetType, regime, thermalZone, surfaceStyle, atmosColor, hasRings,
    starClass, starColorHex,
    radiusRatio: ratio,
    expectedDepthPpm: calcDepthPpm,
    displayDepthPpm: measuredDepth
  };
}

/* =========================================================
   3D PLANET CLOSE-UP & TRANSIT ENGINE (Three.js + Fallback)
   ========================================================= */
class Exoplanet3DEngine {
  constructor(stageEl, transitCanvasEl, options = {}){
    this.stageEl = stageEl;
    this.transitCanvasEl = transitCanvasEl;
    this.options = options;
    this.planetData = {...EXOPLANET_SPECIMENS.trappist1e};
    this.phys = classifyExoplanetPhysics(this.planetData);
    this.cameraMode = options.initialMode || 'closeup';
    this.showGraticule = false;

    this.targetDistance = 2.15;
    this.currentDistance = 2.15;
    this.targetYaw = 0.42;
    this.currentYaw = 0.42;
    this.targetPitch = 0.16;
    this.currentPitch = 0.16;
    this.isDragging = false;
    this.lastMouse = {x:0, y:0};
    this.orbitPhase = 0.18;
    this.clock = 0;
    this.useWebGL = false;

    this._buildOverlayHUD();
    this._initRenderer();
    this._bindInteractions();
    this.setPlanet(this.planetData);
    this._startLoop();
  }

  _buildOverlayHUD(){
    if(!this.stageEl) return;
    this.stageEl.innerHTML =
      '<div class="hud-corners"></div>' +
      '<div class="hud-top-left">' +
        '<div class="hud-planet-class" data-hud="class">—</div>' +
        '<div class="hud-planet-name" data-hud="name">—</div>' +
        '<div class="hud-planet-sub" data-hud="sub">—</div>' +
      '</div>' +
      '<div class="hud-top-right" data-hud="telemetry"></div>' +
      '<div class="hud-bottom-bar">' +
        '<div class="hud-hint">Seret untuk memutar planet 360° · Gulir atau gunakan tombol untuk memperbesar tampilan</div>' +
        '<div class="hud-zoom-group">' +
          '<button type="button" class="hud-zoom-btn" data-zoom="in" title="Perbesar Tampilan Dekat">+</button>' +
          '<button type="button" class="hud-zoom-btn" data-zoom="out" title="Perkecil">−</button>' +
          '<button type="button" class="hud-zoom-btn" data-zoom="reset" title="Kembalikan Sudut">⟲</button>' +
        '</div>' +
      '</div>';

    this.hudClass = this.stageEl.querySelector('[data-hud="class"]');
    this.hudName = this.stageEl.querySelector('[data-hud="name"]');
    this.hudSub = this.stageEl.querySelector('[data-hud="sub"]');
    this.hudTel = this.stageEl.querySelector('[data-hud="telemetry"]');

    this.stageEl.querySelectorAll('[data-zoom]').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        const act = btn.getAttribute('data-zoom');
        if(act === 'in') this.targetDistance = Math.max(1.52, this.targetDistance * 0.82);
        else if(act === 'out') this.targetDistance = Math.min(9.5, this.targetDistance * 1.22);
        else this.setCameraMode(this.cameraMode);
      });
    });
  }

  _initRenderer(){
    if(!this.stageEl) return;
    const w = this.stageEl.clientWidth || 640;
    const h = this.stageEl.clientHeight || 360;

    if(typeof window.THREE !== 'undefined'){
      try{
        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(38, w / h, 0.1, 100);
        this.renderer = new THREE.WebGLRenderer({antialias:true, alpha:true, powerPreference:'high-performance'});
        this.renderer.setSize(w, h);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        this.stageEl.insertBefore(this.renderer.domElement, this.stageEl.firstChild);

        const starGeo = new THREE.BufferGeometry();
        const starCount = 650;
        const pos = new Float32Array(starCount * 3);
        for(let i = 0; i < starCount * 3; i++){
          pos[i] = (Math.random() - 0.5) * 48;
        }
        starGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        const starMat = new THREE.PointsMaterial({color:0xdfd8cf, size:0.08, transparent:true, opacity:0.65});
        this.starfield = new THREE.Points(starGeo, starMat);
        this.scene.add(this.starfield);

        this.ambientLight = new THREE.AmbientLight(0x3a3644, 0.55);
        this.scene.add(this.ambientLight);

        this.sunLight = new THREE.DirectionalLight(0xfff1d6, 2.35);
        this.sunLight.position.set(5.5, 1.8, 3.8);
        this.scene.add(this.sunLight);

        this.rimFillLight = new THREE.DirectionalLight(0x6e85a6, 0.35);
        this.rimFillLight.position.set(-4.5, -2.0, -3.5);
        this.scene.add(this.rimFillLight);

        this.planetGroup = new THREE.Group();
        this.scene.add(this.planetGroup);

        const sphereGeo = new THREE.SphereGeometry(1, 64, 48);
        this.planetMat = new THREE.MeshStandardMaterial({
          roughness: 0.72,
          metalness: 0.08,
          bumpScale: 0.028
        });
        this.planetMesh = new THREE.Mesh(sphereGeo, this.planetMat);
        this.planetGroup.add(this.planetMesh);

        const cloudGeo = new THREE.SphereGeometry(1.018, 56, 40);
        this.cloudMat = new THREE.MeshStandardMaterial({
          transparent: true,
          opacity: 0.65,
          depthWrite: false,
          roughness: 0.9
        });
        this.cloudMesh = new THREE.Mesh(cloudGeo, this.cloudMat);
        this.planetGroup.add(this.cloudMesh);

        this.atmosMat = new THREE.ShaderMaterial({
          uniforms: {
            glowColor: {value: new THREE.Color(0x5db2ff)},
            viewVector: {value: new THREE.Vector3(0, 0, 1)}
          },
          vertexShader: `
            varying float vIntensity;
            void main() {
              vec3 vNormal = normalize(normalMatrix * normal);
              vec3 vNormel = normalize(vec3(0.0, 0.0, 1.0));
              vIntensity = pow(0.68 - dot(vNormal, vNormel), 2.8);
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
          `,
          fragmentShader: `
            uniform vec3 glowColor;
            varying float vIntensity;
            void main() {
              gl_FragColor = vec4(glowColor, 1.0) * clamp(vIntensity, 0.0, 0.92);
            }
          `,
          side: THREE.BackSide,
          blending: THREE.AdditiveBlending,
          transparent: true,
          depthWrite: false
        });
        const atmosGeo = new THREE.SphereGeometry(1.075, 48, 36);
        this.atmosMesh = new THREE.Mesh(atmosGeo, this.atmosMat);
        this.planetGroup.add(this.atmosMesh);

        const ringGeo = new THREE.RingGeometry(1.32, 2.08, 72);
        this.ringMat = new THREE.MeshBasicMaterial({
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.72
        });
        this.ringMesh = new THREE.Mesh(ringGeo, this.ringMat);
        this.ringMesh.rotation.x = Math.PI * 0.42;
        this.ringMesh.visible = false;
        this.planetGroup.add(this.ringMesh);

        const gratGeo = new THREE.SphereGeometry(1.028, 24, 16);
        const gratMat = new THREE.MeshBasicMaterial({
          color: 0xc4d36c,
          wireframe: true,
          transparent: true,
          opacity: 0.22
        });
        this.graticuleMesh = new THREE.Mesh(gratGeo, gratMat);
        this.graticuleMesh.visible = false;
        this.planetGroup.add(this.graticuleMesh);

        this.earthGroup = new THREE.Group();
        const earthGeo = new THREE.SphereGeometry(1, 40, 32);
        const earthTex = this._generatePlanetTexture('temperate', 42, true);
        const earthMat = new THREE.MeshStandardMaterial({
          map: earthTex.map,
          bumpMap: earthTex.bump,
          bumpScale: 0.02,
          roughness: 0.65
        });
        this.earthMesh = new THREE.Mesh(earthGeo, earthMat);
        this.earthGroup.add(this.earthMesh);
        this.earthGroup.visible = false;
        this.scene.add(this.earthGroup);

        this.starGroup = new THREE.Group();
        const hostStarGeo = new THREE.SphereGeometry(1.75, 48, 36);
        this.hostStarMat = new THREE.MeshBasicMaterial({color: 0xffd27d});
        this.hostStarMesh = new THREE.Mesh(hostStarGeo, this.hostStarMat);
        this.starGroup.add(this.hostStarMesh);

        const orbitCurve = new THREE.RingGeometry(3.38, 3.41, 96);
        const orbitMat = new THREE.MeshBasicMaterial({
          color: 0xc4d36c, side: THREE.DoubleSide, transparent: true, opacity: 0.35
        });
        this.orbitRing = new THREE.Mesh(orbitCurve, orbitMat);
        this.orbitRing.rotation.x = Math.PI / 2;
        this.starGroup.add(this.orbitRing);
        this.starGroup.visible = false;
        this.scene.add(this.starGroup);

        this.useWebGL = true;
      }catch(err){
        console.warn('WebGL fallback to 2D canvas:', err);
        this.useWebGL = false;
      }
    }

    if(!this.useWebGL){
      this.fallbackCanvas = document.createElement('canvas');
      this.fallbackCanvas.width = w;
      this.fallbackCanvas.height = h;
      this.stageEl.insertBefore(this.fallbackCanvas, this.stageEl.firstChild);
      this.fallbackCtx = this.fallbackCanvas.getContext('2d');
    }

    if(window.ResizeObserver){
      this.resizeObs = new ResizeObserver(() => this._onResize());
      this.resizeObs.observe(this.stageEl);
    }
  }

  _onResize(){
    if(!this.stageEl) return;
    const w = this.stageEl.clientWidth || 640;
    const h = this.stageEl.clientHeight || 360;
    if(this.useWebGL && this.renderer && this.camera){
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    }else if(this.fallbackCanvas){
      this.fallbackCanvas.width = w;
      this.fallbackCanvas.height = h;
    }
  }

  _bindInteractions(){
    if(!this.stageEl) return;
    const onDown = (x, y) => {
      this.isDragging = true;
      this.lastMouse = {x, y};
    };
    const onMove = (x, y) => {
      if(!this.isDragging) return;
      const dx = x - this.lastMouse.x;
      const dy = y - this.lastMouse.y;
      this.lastMouse = {x, y};
      this.targetYaw += dx * 0.0085;
      this.targetPitch = Math.max(-1.25, Math.min(1.25, this.targetPitch + dy * 0.0075));
    };
    const onUp = () => { this.isDragging = false; };

    this.stageEl.addEventListener('mousedown', e => onDown(e.clientX, e.clientY));
    window.addEventListener('mousemove', e => onMove(e.clientX, e.clientY));
    window.addEventListener('mouseup', onUp);

    this.stageEl.addEventListener('touchstart', e => {
      if(e.touches.length === 1) onDown(e.touches[0].clientX, e.touches[0].clientY);
    }, {passive:true});
    this.stageEl.addEventListener('touchmove', e => {
      if(e.touches.length === 1) onMove(e.touches[0].clientX, e.touches[0].clientY);
    }, {passive:true});
    this.stageEl.addEventListener('touchend', onUp);

    this.stageEl.addEventListener('wheel', e => {
      e.preventDefault();
      const factor = e.deltaY > 0 ? 1.09 : 0.91;
      this.targetDistance = Math.max(1.52, Math.min(9.5, this.targetDistance * factor));
    }, {passive:false});
  }

  _hashString(str){
    let h = 2166136261;
    const s = String(str || 'exoplanet');
    for(let i = 0; i < s.length; i++){
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return Math.abs(h);
  }

  _generatePlanetTexture(style, seed, isEarth = false){
    const W = 512, H = 256;
    const cMap = document.createElement('canvas'); cMap.width = W; cMap.height = H;
    const ctx = cMap.getContext('2d');

    const cBump = document.createElement('canvas'); cBump.width = W; cBump.height = H;
    const bCtx = cBump.getContext('2d');

    const cCloud = document.createElement('canvas'); cCloud.width = W; cCloud.height = H;
    const clCtx = cCloud.getContext('2d');

    const cEmissive = document.createElement('canvas'); cEmissive.width = W; cEmissive.height = H;
    const emCtx = cEmissive.getContext('2d');
    emCtx.fillStyle = '#000000';
    emCtx.fillRect(0, 0, W, H);

    const noise = (x, y, s) => {
      const n = Math.sin(x * 12.9898 + y * 78.233 + s * 37.719) * 43758.5453;
      return n - Math.floor(n);
    };
    const smoothNoise = (x, y, s) => {
      const ix = Math.floor(x), iy = Math.floor(y);
      const fx = x - ix, fy = y - iy;
      const ux = fx * fx * (3 - 2 * fx);
      const uy = fy * fy * (3 - 2 * fy);
      const a = noise(ix, iy, s);
      const b = noise(ix + 1, iy, s);
      const c = noise(ix, iy + 1, s);
      const d = noise(ix + 1, iy + 1, s);
      return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
    };
    const fbm = (x, y, s) => {
      let v = 0, amp = 0.5, freq = 1;
      for(let o = 0; o < 4; o++){
        v += smoothNoise(x * freq, y * freq, s + o * 13) * amp;
        freq *= 2.05;
        amp *= 0.5;
      }
      return v;
    };

    const img = ctx.createImageData(W, H);
    const bImg = bCtx.createImageData(W, H);
    const clImg = clCtx.createImageData(W, H);
    const emImg = emCtx.createImageData(W, H);

    for(let y = 0; y < H; y++){
      const v = y / H;
      const lat = Math.abs(v - 0.5) * 2.0;
      for(let x = 0; x < W; x++){
        const u = x / W;
        const angle = u * Math.PI * 2;
        const nx = Math.cos(angle) * 2.4 + 4.0;
        const nz = Math.sin(angle) * 2.4 + 4.0;
        const ny = v * 4.5;
        const n = fbm(nx + nz * 0.5, ny, seed % 997);
        const detail = fbm(nx * 2.5, ny * 2.5, (seed + 71) % 997);

        let r = 80, g = 110, b = 150, bump = 128, clAlpha = 0, er = 0, eg = 0, eb = 0;

        if(isEarth || style === 'temperate'){
          const polar = lat + (n - 0.5) * 0.18 > 0.84;
          if(polar){
            r = 236; g = 242; b = 248; bump = 145;
          } else if(n > 0.51){
            const elev = (n - 0.51) / 0.49;
            r = 68 + elev * 95 + detail * 25;
            g = 112 + elev * 68 + detail * 18;
            b = 64 + elev * 45;
            bump = 145 + elev * 95;
          } else {
            const depth = n / 0.51;
            r = 22 + depth * 28;
            g = 64 + depth * 66;
            b = 128 + depth * 72;
            bump = 110;
          }
          const cNoise = fbm(nx * 1.4 + 2.2, ny * 2.1, (seed + 313) % 997);
          if(cNoise > 0.54) clAlpha = Math.min(225, (cNoise - 0.54) * 520);
        }
        else if(style === 'lava'){
          r = 38 + detail * 32;
          g = 32 + detail * 24;
          b = 34 + detail * 22;
          bump = 115 + detail * 90;
          const fissure = Math.abs(n - 0.5);
          if(fissure < 0.048){
            const heat = 1.0 - (fissure / 0.048);
            r = 255; g = Math.floor(95 + heat * 135); b = Math.floor(20 + heat * 50);
            er = 255; eg = Math.floor(80 + heat * 120); eb = 15;
            bump = 90;
          }
          if(detail > 0.72) clAlpha = 55;
        }
        else if(style === 'arid'){
          r = 165 + n * 65 + detail * 20;
          g = 104 + n * 48 + detail * 15;
          b = 62 + n * 32;
          bump = 120 + n * 105;
          if(detail > 0.66) clAlpha = 70;
        }
        else if(style === 'ice'){
          r = 175 + n * 65;
          g = 212 + n * 38;
          b = 235 + n * 20;
          bump = 125 + detail * 85;
          if(Math.abs(n - 0.48) < 0.025){
            r = 115; g = 165; b = 205; bump = 95;
          }
          if(detail > 0.65) clAlpha = 85;
        }
        else if(style === 'subneptune'){
          const band = Math.sin(v * 22 + n * 3.5) * 0.5 + 0.5;
          r = 42 + band * 36 + detail * 18;
          g = 128 + band * 64 + detail * 22;
          b = 176 + band * 58;
          bump = 126 + band * 12;
          const cNoise = fbm(nx * 1.1, ny * 4.5, (seed + 91) % 997);
          if(cNoise > 0.5) clAlpha = Math.min(185, (cNoise - 0.5) * 360);
        }
        else if(style === 'icegiant'){
          const band = Math.sin(v * 26 + n * 2.8) * 0.5 + 0.5;
          r = 45 + band * 34;
          g = 86 + band * 58;
          b = 185 + band * 55;
          bump = 126 + band * 10;
          if(detail > 0.62) clAlpha = 110;
        }
        else if(style === 'hotjupiter'){
          const band = Math.sin(v * 30 + n * 4.2) * 0.5 + 0.5;
          r = 168 + band * 78;
          g = 74 + band * 68;
          b = 42 + band * 38;
          bump = 125 + band * 15;
          if(band > 0.78){
            er = Math.floor((band - 0.78) * 420);
            eg = Math.floor((band - 0.78) * 160);
            eb = 20;
          }
          if(detail > 0.58) clAlpha = 125;
        }
        else {
          const band = Math.sin(v * 34 + n * 4.0) * 0.5 + 0.5;
          r = 178 + band * 58 + detail * 15;
          g = 142 + band * 54 + detail * 12;
          b = 98 + band * 44;
          bump = 125 + band * 14;
          if(detail > 0.56) clAlpha = 135;
        }

        const idx = (y * W + x) * 4;
        img.data[idx] = Math.min(255, Math.max(0, r));
        img.data[idx + 1] = Math.min(255, Math.max(0, g));
        img.data[idx + 2] = Math.min(255, Math.max(0, b));
        img.data[idx + 3] = 255;

        bImg.data[idx] = bImg.data[idx + 1] = bImg.data[idx + 2] = Math.min(255, Math.max(0, bump));
        bImg.data[idx + 3] = 255;

        clImg.data[idx] = 248; clImg.data[idx + 1] = 246; clImg.data[idx + 2] = 242;
        clImg.data[idx + 3] = Math.min(255, Math.max(0, clAlpha));

        emImg.data[idx] = er; emImg.data[idx + 1] = eg; emImg.data[idx + 2] = eb;
        emImg.data[idx + 3] = 255;
      }
    }

    ctx.putImageData(img, 0, 0);
    bCtx.putImageData(bImg, 0, 0);
    clCtx.putImageData(clImg, 0, 0);
    emCtx.putImageData(emImg, 0, 0);

    if(typeof window.THREE === 'undefined') return {cMap, cCloud};

    const map = new THREE.CanvasTexture(cMap);
    const bump = new THREE.CanvasTexture(cBump);
    const clouds = new THREE.CanvasTexture(cCloud);
    const emissive = new THREE.CanvasTexture(cEmissive);
    return {map, bump, clouds, emissive, cMap, cCloud};
  }

  _generateRingTexture(style){
    const W = 256, H = 32;
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const ctx = c.getContext('2d');
    for(let x = 0; x < W; x++){
      const t = x / W;
      const band = Math.sin(t * 42) * 0.5 + 0.5;
      const gap = (t > 0.55 && t < 0.62) ? 0.1 : 1.0;
      const alpha = Math.sin(t * Math.PI) * (0.35 + band * 0.5) * gap;
      ctx.fillStyle = style === 'icegiant'
        ? `rgba(140, 175, 235, ${alpha.toFixed(3)})`
        : `rgba(218, 195, 158, ${alpha.toFixed(3)})`;
      ctx.fillRect(x, 0, 1, H);
    }
    return new THREE.CanvasTexture(c);
  }

  setPlanet(data){
    this.planetData = {...data};
    this.phys = classifyExoplanetPhysics(this.planetData);
    const seed = this._hashString(this.planetData.name || this.planetData.object_id || this.planetData.tic_id);

    if(this.hudClass) this.hudClass.textContent = this.phys.thermalZone;
    if(this.hudName) this.hudName.textContent = this.planetData.name || this.planetData.object_id || 'Kandidat Eksoplanet';
    if(this.hudSub){
      this.hudSub.textContent = `${this.phys.planetType} · Bintang ${this.phys.starClass}`;
    }
    if(this.hudTel){
      this.hudTel.innerHTML =
        `<div>Jari-jari: <b>${fmtNum(this.phys.rade, 2)} R⊕</b></div>` +
        `<div>Suhu Eq: <b>${fmtNum(this.phys.eqt, 0)} K</b></div>` +
        `<div>Periode: <b>${fmtNum(this.phys.orbper, 2)} hari</b></div>` +
        `<div>Kedalaman: <b>${fmtNum(this.phys.displayDepthPpm, 0)} ppm</b></div>`;
    }

    if(this.useWebGL){
      const tex = this._generatePlanetTexture(this.phys.surfaceStyle, seed, false);
      this.planetMat.map = tex.map;
      this.planetMat.bumpMap = tex.bump;
      this.planetMat.emissiveMap = tex.emissive;
      this.planetMat.emissive = new THREE.Color(this.phys.surfaceStyle === 'lava' || this.phys.surfaceStyle === 'hotjupiter' ? 0xff5a26 : 0x000000);
      this.planetMat.emissiveIntensity = (this.phys.surfaceStyle === 'lava' || this.phys.surfaceStyle === 'hotjupiter') ? 1.15 : 0.0;
      this.planetMat.needsUpdate = true;

      this.cloudMat.map = tex.clouds;
      this.cloudMat.opacity = (this.phys.surfaceStyle === 'lava') ? 0.25 : 0.72;
      this.cloudMat.needsUpdate = true;

      this.atmosMat.uniforms.glowColor.value.setHex(this.phys.atmosColor);

      this.ringMesh.visible = this.phys.hasRings;
      if(this.phys.hasRings){
        this.ringMat.map = this._generateRingTexture(this.phys.surfaceStyle);
        this.ringMat.needsUpdate = true;
      }

      this.hostStarMat.color.set(this.phys.starColorHex);
      this.sunLight.color.set(this.phys.starColorHex);
    } else {
      this._2dTex = this._generatePlanetTexture(this.phys.surfaceStyle, seed, false);
    }

    this.setCameraMode(this.cameraMode);
    this._drawTransitCurve();
  }

  setCameraMode(mode){
    this.cameraMode = mode;
    if(this.useWebGL){
      this.earthGroup.visible = (mode === 'compare');
      this.starGroup.visible = (mode === 'transit');
    }

    if(mode === 'closeup'){
      this.targetDistance = 2.08;
      this.targetPitch = 0.14;
      if(this.useWebGL){
        this.planetGroup.position.set(0, 0, 0);
        this.planetGroup.scale.set(1, 1, 1);
      }
    } else if(mode === 'pole'){
      this.targetDistance = 2.25;
      this.targetPitch = 0.88;
      if(this.useWebGL){
        this.planetGroup.position.set(0, 0, 0);
        this.planetGroup.scale.set(1, 1, 1);
      }
    } else if(mode === 'compare'){
      this.targetDistance = 3.85;
      this.targetPitch = 0.08;
      if(this.useWebGL){
        const visualRatio = Math.max(0.45, Math.min(2.6, Math.pow(this.phys.rade, 0.55)));
        const earthScale = 0.62;
        const exoScale = earthScale * visualRatio;
        this.planetGroup.scale.set(exoScale, exoScale, exoScale);
        this.planetGroup.position.set(0.85, 0, 0);
        this.earthGroup.scale.set(earthScale, earthScale, earthScale);
        this.earthGroup.position.set(-1.35, -0.15, 0);
      }
    } else if(mode === 'transit'){
      this.targetDistance = 7.4;
      this.targetPitch = 0.18;
      if(this.useWebGL){
        const pScale = Math.max(0.22, Math.min(0.65, 0.24 + this.phys.rade * 0.025));
        this.planetGroup.scale.set(pScale, pScale, pScale);
      }
    }
  }

  toggleGraticule(){
    this.showGraticule = !this.showGraticule;
    if(this.graticuleMesh) this.graticuleMesh.visible = this.showGraticule;
    return this.showGraticule;
  }

  _drawTransitCurve(){
    const c = this.transitCanvasEl;
    if(!c) return;
    const w = c.clientWidth || 600;
    const h = c.clientHeight || 78;
    if(c.width !== w) c.width = w;
    if(c.height !== h) c.height = h;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(48, 42, 51, 0.09)';
    ctx.lineWidth = 1;
    for(let gx = 0; gx < w; gx += 28){
      ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, h); ctx.stroke();
    }
    for(let gy = 0; gy < h; gy += 19){
      ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke();
    }

    const depthPpm = this.phys.displayDepthPpm;
    const visualDip = Math.min(0.66, Math.max(0.08, Math.log10(Math.max(10, depthPpm)) / 7.2));
    const baseLineY = 16;
    const dipBottomY = baseLineY + visualDip * (h - 28);

    const period = Math.max(0.2, this.phys.orbper);
    const durH = Number(this.planetData.pl_trandurh) || Math.min(period * 2.4, 3.0);
    const durFrac = Math.min(0.36, Math.max(0.07, (durH / (period * 24)) * 2.2));
    const ingressW = durFrac * 0.24;

    const fluxAt = (phase) => {
      const d = Math.abs(phase - 0.5);
      if(d >= durFrac * 0.5) return 0;
      if(d <= (durFrac * 0.5 - ingressW)) return 1;
      const t = ((durFrac * 0.5) - d) / Math.max(0.001, ingressW);
      return 0.5 - 0.5 * Math.cos(t * Math.PI);
    };

    ctx.strokeStyle = 'rgba(137, 117, 143, 0.45)';
    ctx.setLineDash([3, 3]);
    ctx.beginPath(); ctx.moveTo(0, baseLineY); ctx.lineTo(w, baseLineY); ctx.stroke();
    ctx.setLineDash([]);

    ctx.strokeStyle = '#ca7357';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for(let px = 0; px <= w; px += 2){
      const ph = px / w;
      const dip = fluxAt(ph);
      const jitter = (Math.sin(px * 0.7) * 0.6 + Math.cos(px * 1.9) * 0.4);
      const py = baseLineY + dip * (dipBottomY - baseLineY) + jitter;
      if(px === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    const curX = this.orbitPhase * w;
    const curDip = fluxAt(this.orbitPhase);
    const curY = baseLineY + curDip * (dipBottomY - baseLineY);

    ctx.strokeStyle = 'rgba(41, 38, 45, 0.35)';
    ctx.beginPath(); ctx.moveTo(curX, 0); ctx.lineTo(curX, h); ctx.stroke();

    ctx.fillStyle = curDip > 0.1 ? '#ca7357' : '#29262d';
    ctx.beginPath(); ctx.arc(curX, curY, 4, 0, Math.PI * 2); ctx.fill();

    const readoutId = this.options.readoutId;
    if(readoutId){
      const el = document.getElementById(readoutId);
      if(el){
        const stateTxt = curDip > 0.15 ? 'SEDANG TRANSIT (GERHANA)' : 'DI LUAR TRANSIT';
        el.innerHTML = `Status: <b>${stateTxt}</b> · Kedalaman: <b>${fmtNum(depthPpm, 0)} ppm</b>`;
      }
    }
  }

  _render2DFallback(){
    const c = this.fallbackCanvas;
    if(!c || !this.fallbackCtx) return;
    const ctx = this.fallbackCtx;
    const w = c.width, h = c.height;
    ctx.clearRect(0, 0, w, h);

    const cx = this.cameraMode === 'compare' ? w * 0.58 : w * 0.5;
    const cy = h * 0.52;
    const zoomFactor = 2.15 / this.currentDistance;
    const r = Math.min(w, h) * 0.28 * zoomFactor;

    const grad = ctx.createRadialGradient(cx, cy, r * 0.88, cx, cy, r * 1.24);
    const hex = '#' + this.phys.atmosColor.toString(16).padStart(6, '0');
    grad.addColorStop(0, hex + '88');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.arc(cx, cy, r * 1.24, 0, Math.PI * 2); ctx.fill();

    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
    if(this._2dTex && this._2dTex.cMap){
      const shift = ((this.clock * 18) % 512);
      ctx.drawImage(this._2dTex.cMap, -shift, 0, 512, 256, cx - r, cy - r, r * 4, r * 2);
      ctx.drawImage(this._2dTex.cMap, 512 - shift, 0, 512, 256, cx - r, cy - r, r * 4, r * 2);
    }
    const sh = ctx.createRadialGradient(cx - r * 0.35, cy - r * 0.25, r * 0.2, cx, cy, r * 1.15);
    sh.addColorStop(0, 'rgba(0,0,0,0)');
    sh.addColorStop(0.75, 'rgba(10,9,14,0.45)');
    sh.addColorStop(1, 'rgba(8,7,12,0.92)');
    ctx.fillStyle = sh;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    ctx.restore();

    if(this.cameraMode === 'compare'){
      const er = r * 0.42;
      const ex = cx - r - er * 1.6;
      ctx.fillStyle = '#3b7dc4';
      ctx.beginPath(); ctx.arc(ex, cy + r * 0.2, er, 0, Math.PI * 2); ctx.fill();
    }
  }

  _startLoop(){
    const step = () => {
      requestAnimationFrame(step);
      if(!this.stageEl || this.stageEl.offsetParent === null) return;

      this.clock += 0.012;
      this.orbitPhase = (this.orbitPhase + 0.0018) % 1.0;

      this.currentDistance += (this.targetDistance - this.currentDistance) * 0.1;
      this.currentYaw += (this.targetYaw - this.currentYaw) * 0.1;
      this.currentPitch += (this.targetPitch - this.currentPitch) * 0.1;
      if(!this.isDragging && this.cameraMode !== 'transit'){
        this.targetYaw += 0.0022;
      }

      if(this.useWebGL && this.renderer && this.scene && this.camera){
        this.planetMesh.rotation.y += 0.0032;
        this.cloudMesh.rotation.y += 0.0046;
        if(this.earthGroup.visible) this.earthMesh.rotation.y += 0.004;
        if(this.starfield) this.starfield.rotation.y += 0.0003;

        if(this.cameraMode === 'transit'){
          const theta = (this.orbitPhase - 0.5) * Math.PI * 2;
          const orbitR = 3.4;
          this.planetGroup.position.set(Math.sin(theta) * orbitR, 0, Math.cos(theta) * orbitR);
          this.camera.position.set(0, 1.35, this.currentDistance);
          this.camera.lookAt(0, 0, 0);
        } else {
          const cx = this.currentDistance * Math.sin(this.currentYaw) * Math.cos(this.currentPitch);
          const cy = this.currentDistance * Math.sin(this.currentPitch);
          const cz = this.currentDistance * Math.cos(this.currentYaw) * Math.cos(this.currentPitch);
          this.camera.position.set(cx, cy, cz);
          this.camera.lookAt(0, 0, 0);
        }

        this.renderer.render(this.scene, this.camera);
      } else {
        this._render2DFallback();
      }

      if(Math.floor(this.clock * 60) % 2 === 0){
        this._drawTransitCurve();
      }
    };
    requestAnimationFrame(step);
  }
}

let homeEngine = null;
let studioEngine = null;
let modalEngine = null;
let reportEngine = null;

function init3DEngines(){
  const homeStage = document.getElementById('home-3d-stage');
  const homeTransit = document.getElementById('home-transit-canvas');
  if(homeStage && !homeEngine){
    homeEngine = new Exoplanet3DEngine(homeStage, homeTransit, {
      initialMode: 'closeup',
      readoutId: 'home-transit-readout'
    });
  }

  const studioStage = document.getElementById('studio-3d-stage');
  const studioTransit = document.getElementById('studio-transit-canvas');
  if(studioStage && !studioEngine){
    studioEngine = new Exoplanet3DEngine(studioStage, studioTransit, {
      initialMode: 'closeup',
      readoutId: 'studio-transit-readout'
    });
  }
}

function setHome3DMode(mode, btn){
  if(btn){
    btn.parentElement.querySelectorAll('.cam-pill').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  }
  if(homeEngine) homeEngine.setCameraMode(mode);
}

function setStudio3DMode(mode, btn){
  if(btn){
    btn.parentElement.querySelectorAll('.cam-pill').forEach(b => {
      if(b.id !== 'studio-grid-toggle') b.classList.remove('active');
    });
    btn.classList.add('active');
  }
  if(studioEngine) studioEngine.setCameraMode(mode);
}

function toggleStudioGraticule(btn){
  if(!studioEngine) return;
  const active = studioEngine.toggleGraticule();
  if(btn) btn.classList.toggle('active', active);
}

/* ---------- Planet Tampilan Dekat Modal Controller ---------- */
function openPlanetCloseupModal(planetObj){
  modalPlanetState = {...(planetObj || currentCloseupPlanet || EXOPLANET_SPECIMENS.trappist1e)};
  currentCloseupPlanet = {...modalPlanetState};

  const modal = document.getElementById('planet-closeup-modal');
  if(!modal) return;
  modal.classList.add('show');
  modal.setAttribute('aria-hidden', 'false');

  const titleEl = document.getElementById('closeup-modal-title');
  if(titleEl) titleEl.textContent = (modalPlanetState.name || modalPlanetState.object_id || 'Kandidat Eksoplanet') + ' — Tampilan Dekat 3D';

  const stage = document.getElementById('modal-3d-stage');
  const tCanvas = document.getElementById('modal-transit-canvas');
  if(stage && !modalEngine){
    modalEngine = new Exoplanet3DEngine(stage, tCanvas, {
      initialMode: 'closeup',
      readoutId: 'modal-transit-readout'
    });
  }
  if(modalEngine){
    modalEngine.setPlanet(modalPlanetState);
    modalEngine.setCameraMode('closeup');
    document.querySelectorAll('#modal-3d-modes .cam-pill').forEach((b, i) => b.classList.toggle('active', i === 0));
  }

  const phys = classifyExoplanetPhysics(modalPlanetState);
  const telEl = document.getElementById('modal-closeup-telemetry');
  if(telEl){
    telEl.innerHTML =
      `<div class="closeup-tel-box"><span>Klasifikasi Fisik</span><strong>${esc(phys.planetType)}</strong></div>` +
      `<div class="closeup-tel-box"><span>Rezim Termal</span><strong>${esc(phys.thermalZone)}</strong></div>` +
      `<div class="closeup-tel-box"><span>Rasio Jari-Jari (Rp/R★)</span><strong>${fmtNum(phys.radiusRatio, 4)}</strong></div>` +
      `<div class="closeup-tel-box"><span>Kedalaman Teoretis</span><strong>${fmtNum(phys.expectedDepthPpm, 0)} ppm</strong></div>`;
  }
  const sharedBanner = document.getElementById('modal-shared-banner');
  if(sharedBanner){
    if(modalPlanetState._isSharedView){
      const probTxt = (modalPlanetState.prob_planet_like !== undefined && modalPlanetState.prob_planet_like !== null && isFinite(Number(modalPlanetState.prob_planet_like)))
        ? (' · Probabilitas Planet: <b>' + fmtPct(modalPlanetState.prob_planet_like, 1) + '</b>') : '';
      const ticTxt = modalPlanetState.tic_id ? (' · TIC ' + esc(modalPlanetState.tic_id)) : '';
      const noteHtml = modalPlanetState.note ? ('<div class="share-banner-note">"' + esc(modalPlanetState.note) + '"</div>') : '';
      sharedBanner.className = 'share-banner';
      sharedBanner.innerHTML =
        '<div>' +
          '<div class="share-banner-title">PLANET DIBAGIKAN' + ticTxt + '</div>' +
          '<div style="margin-top:6px;display:flex;align-items:center;gap:8px;flex-wrap:wrap;">' +
            (modalPlanetState.prediction ? renderPredBadge(modalPlanetState.prediction) : '') +
            '<span class="mono small">' + probTxt.replace(/^ · /, '') + '</span>' +
          '</div>' +
          noteHtml +
        '</div>' +
        '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
          '<button type="button" class="btn btn-secondary btn-sm" onclick="loadSharedPlanetToAnalysis()">Muat ke Analisis</button>' +
        '</div>';
    } else {
      sharedBanner.className = 'hidden';
      sharedBanner.innerHTML = '';
    }
  }

  const notesEl = document.getElementById('modal-closeup-notes');
  if(notesEl){
    const desc = modalPlanetState.description ||
      `Objek dengan jari-jari ${fmtNum(phys.rade, 2)} R⊕ dan suhu kesetimbangan ${fmtNum(phys.eqt, 0)} K yang mengorbit bintang ${phys.starClass} setiap ${fmtNum(phys.orbper, 2)} hari.`;
    notesEl.innerHTML = `<div class="alert" style="margin-bottom:0;">${esc(desc)}</div>`;
  }
}

function closePlanetCloseupModal(){
  const modal = document.getElementById('planet-closeup-modal');
  if(!modal) return;
  modal.classList.remove('show');
  modal.setAttribute('aria-hidden', 'true');
}

function setModal3DMode(mode, btn){
  if(btn){
    btn.parentElement.querySelectorAll('.cam-pill').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  }
  if(modalEngine) modalEngine.setCameraMode(mode);
}

function toggleModalGraticule(btn){
  if(!modalEngine) return;
  const active = modalEngine.toggleGraticule();
  if(btn) btn.classList.toggle('active', active);
}

function openModalPlanetInSandbox(){
  closePlanetCloseupModal();
  loadPlanetIntoStudio(modalPlanetState);
  switchPage('studio');
}

/* ---------- Studio Specimen Gallery & Simulasi Bebas ---------- */
function renderStudioSpecimens(){
  const grid = document.getElementById('studio-specimen-grid');
  if(!grid) return;
  grid.innerHTML = Object.values(EXOPLANET_SPECIMENS).map(sp => {
    const active = studioPlanetState.key === sp.key ? ' active' : '';
    return `<div class="specimen-card${active}" onclick="selectStudioSpecimen('${sp.key}')">` +
      `<div class="sp-code">${esc(sp.badge)}</div>` +
      `<div class="sp-name">${esc(sp.name)}</div>` +
      `<div class="sp-meta">${fmtNum(sp.pl_rade, 2)} R⊕ · ${fmtNum(sp.pl_eqt, 0)} K · P=${fmtNum(sp.pl_orbper, 1)}h</div>` +
    `</div>`;
  }).join('');
}

function selectStudioSpecimen(key){
  const sp = EXOPLANET_SPECIMENS[key];
  if(!sp) return;
  loadPlanetIntoStudio(sp);
  renderStudioSpecimens();
}

function loadSpecimenAndOpenStudio(key){
  selectStudioSpecimen(key);
  switchPage('studio');
}

function loadPlanetIntoStudio(p){
  studioPlanetState = {...p};
  currentCloseupPlanet = {...p};
  const rEl = document.getElementById('sb-rade');
  const eEl = document.getElementById('sb-eqt');
  const srEl = document.getElementById('sb-strad');
  const stEl = document.getElementById('sb-steff');
  const opEl = document.getElementById('sb-orbper');

  if(rEl) rEl.value = Number(p.pl_rade) || 1.0;
  if(eEl) eEl.value = Number(p.pl_eqt) || 300;
  if(srEl) srEl.value = Number(p.st_rad) || 1.0;
  if(stEl) stEl.value = Number(p.st_teff) || 5778;
  if(opEl) opEl.value = Number(p.pl_orbper) || 10.0;

  onSandboxSliderChange(p.name || p.object_id);
}

function onSandboxSliderChange(customName){
  const rade = Number(document.getElementById('sb-rade')?.value || 1.0);
  const eqt = Number(document.getElementById('sb-eqt')?.value || 300);
  const strad = Number(document.getElementById('sb-strad')?.value || 1.0);
  const steff = Number(document.getElementById('sb-steff')?.value || 5778);
  const orbper = Number(document.getElementById('sb-orbper')?.value || 10.0);

  document.getElementById('val-sb-rade').textContent = fmtNum(rade, 2) + ' R⊕';
  document.getElementById('val-sb-eqt').textContent = fmtNum(eqt, 0) + ' K';
  document.getElementById('val-sb-strad').textContent = fmtNum(strad, 2) + ' R☉';
  document.getElementById('val-sb-steff').textContent = fmtNum(steff, 0) + ' K';
  document.getElementById('val-sb-orbper').textContent = fmtNum(orbper, 1) + ' hari';

  const ratio = (rade * 6371) / (strad * 695700);
  const depthPpm = ratio * ratio * 1e6;

  studioPlanetState = {
    ...studioPlanetState,
    name: customName || studioPlanetState.name || 'Spesimen Kustom Lab',
    pl_rade: rade,
    pl_eqt: eqt,
    st_rad: strad,
    st_teff: steff,
    pl_orbper: orbper,
    pl_trandep: depthPpm,
    pl_trandurh: Math.max(0.6, Math.min(orbper * 3.0, 2.2))
  };
  currentCloseupPlanet = {...studioPlanetState};

  const phys = classifyExoplanetPhysics(studioPlanetState);
  const titleEl = document.getElementById('studio-active-title');
  if(titleEl) titleEl.textContent = `${studioPlanetState.name} · ${phys.thermalZone}`;

  if(studioEngine) studioEngine.setPlanet(studioPlanetState);
  if(homeEngine) homeEngine.setPlanet(studioPlanetState);

  const eduBox = document.getElementById('studio-edu-explanation');
  if(eduBox){
    const transitEase = depthPpm >= 5000
      ? 'Penurunan cahaya cukup dalam sehingga relatif mudah diukur dengan alat pengukur cahaya (fotometer) atau teleskop TESS (>5.000 ppm).'
      : (depthPpm >= 500
          ? 'Sinyalnya cukup jelas untuk diukur oleh teleskop antariksa TESS (500–5.000 ppm).'
          : 'Penurunan cahaya sangat kecil (<500 ppm), sehingga perlu pengukuran yang sangat teliti seperti yang dilakukan TESS atau JWST.');

    eduBox.innerHTML =
      `<div class="kv"><span>Kategori Ukuran Planet</span><span>${esc(phys.planetType)}</span></div>` +
      `<div class="kv"><span>Rezim Termal &amp; Permukaan</span><span>${esc(phys.thermalZone)}</span></div>` +
      `<div class="kv"><span>Tipe Spektral Bintang</span><span>${esc(phys.starClass)}</span></div>` +
      `<div class="kv"><span>Rasio Jari-Jari (R<sub>p</sub> / R<sub>★</sub>)</span><span>${fmtNum(ratio, 4)}</span></div>` +
      `<div class="kv"><span>Kedalaman Transit (ΔF)</span><span>${fmtNum(depthPpm, 1)} ppm (${fmtNum(depthPpm/10000, 3)}%)</span></div>` +
      `<div class="formula-box" style="margin-top:14px;">` +
        `<b>Catatan Pedagogis:</b> ${esc(transitEase)}` +
      `</div>`;
  }
}

function sendStudioPlanetToForm(){
  fillFormValues(studioPlanetState);
  switchPage('analysis'); if(typeof switchInputMethod==='function') switchInputMethod('manual');
  showToast('Parameter dari simulasi 3D dimasukkan ke formulir');
}

/* ---------- Contoh Formulir dan pratinjau 3D ---------- */
function fillFormValues(p){
  const setVal = (id, v) => {
    const el = document.getElementById(id);
    if(el) el.value = (v !== undefined && v !== null) ? v : '';
  };
  setVal('in-object_id', p.name || p.object_id || '');
  setVal('in-tic_id', p.tic_id || '');
  setVal('in-pl_orbper', p.pl_orbper);
  setVal('in-pl_trandurh', p.pl_trandurh);
  setVal('in-pl_trandep', p.pl_trandep);
  setVal('in-pl_rade', p.pl_rade);
  setVal('in-pl_insol', p.pl_insol);
  setVal('in-pl_eqt', p.pl_eqt);
  setVal('in-st_tmag', p.st_tmag);
  setVal('in-st_dist', p.st_dist);
  setVal('in-st_teff', p.st_teff);
  setVal('in-st_logg', p.st_logg);
  setVal('in-st_rad', p.st_rad);
}

function applyPresetToForm(key){
  const sp = EXOPLANET_SPECIMENS[key];
  if(!sp) return;
  fillFormValues(sp);
  currentCloseupPlanet = {...sp};
  showToast('Contoh ' + sp.name + ' berhasil dimasukkan ke formulir.');
}

function readFormAsPlanet(){
  const g = id => {
    const el = document.getElementById(id);
    return el && el.value.trim() !== '' ? el.value.trim() : null;
  };
  return {
    name: g('in-object_id') || 'Kandidat Formulir',
    object_id: g('in-object_id') || 'Kandidat Formulir',
    tic_id: g('in-tic_id'),
    pl_orbper: g('in-pl_orbper') ? Number(g('in-pl_orbper')) : 5.2,
    pl_trandurh: g('in-pl_trandurh') ? Number(g('in-pl_trandurh')) : 2.1,
    pl_trandep: g('in-pl_trandep') ? Number(g('in-pl_trandep')) : 2400,
    pl_rade: g('in-pl_rade') ? Number(g('in-pl_rade')) : 1.4,
    pl_insol: g('in-pl_insol') ? Number(g('in-pl_insol')) : 4.5,
    pl_eqt: g('in-pl_eqt') ? Number(g('in-pl_eqt')) : 420,
    st_tmag: g('in-st_tmag') ? Number(g('in-st_tmag')) : 10.5,
    st_dist: g('in-st_dist') ? Number(g('in-st_dist')) : 95.0,
    st_teff: g('in-st_teff') ? Number(g('in-st_teff')) : 5600,
    st_logg: g('in-st_logg') ? Number(g('in-st_logg')) : 4.4,
    st_rad: g('in-st_rad') ? Number(g('in-st_rad')) : 0.98
  };
}

function previewFormIn3D(){
  const p = readFormAsPlanet();
  openPlanetCloseupModal(p);
}

/* ---------- Interactive Astrophysics Quiz ---------- */
const EDU_QUIZ_DATA = [
  {
    q: '1. Jika sebuah planet dengan jari-jari 2 kali lebih besar melintas di depan bintang yang sama, berapakah perubahan kedalaman transit (ΔF)?',
    options: [
      '2 kali lebih dalam',
      '4 kali lebih dalam (karena ΔF sebanding dengan (Rp/R★)²)',
      'Tetap sama karena periode orbit tidak berubah'
    ],
    answer: 1,
    explain: 'Kedalaman transit ditentukan oleh perbandingan luas penampang planet dan bintang: ΔF = (Rp / R★)². Jika Rp menjadi 2× lipat, luasnya menjadi 2² = 4× lebih besar.'
  },
  {
    q: '2. Mengapa bintang katai merah (Kelas M, R★ ≈ 0,12 R☉) menjadi target favorit teleskop TESS untuk mencari planet seukuran Bumi?',
    options: [
      'Karena bintang katai merah lebih panas dari Matahari',
      'Karena ukuran bintang kecil menghasilkan rasio Rp/R★ jauh lebih besar sehingga sinyal transit lebih dalam dan mudah terdeteksi',
      'Karena planet di sekitar katai merah tidak pernah mengalami transit'
    ],
    answer: 1,
    explain: 'Bumi di depan Matahari hanya menghasilkan kedalaman 84 ppm, tetapi di depan katai merah kecil seperti TRAPPIST-1 menghasilkan >5.000 ppm (sekitar 60× lebih mudah dideteksi).'
  },
  {
    q: '3. Sebuah kandidat TOI memiliki pl_rade = 1,4 R⊕ di depan bintang mirip Matahari (prediksi kedalaman ~165 ppm), namun pl_trandep terukur sebesar 38.000 ppm. Apa kesimpulan fisika paling masuk akal?',
    options: [
      'Kandidat sangat kuat sebagai planet layak huni',
      'Terdapat perbedaan kedalaman yang sangat besar — kemungkinan merupakan sinyal positif palsu (misalnya dari bintang ganda gerhana)',
      'Suhu bintang terlalu rendah untuk diukur'
    ],
    answer: 1,
    explain: 'Penurunan cahaya 38.000 ppm (3,8%) mustahil disebabkan oleh planet 1,4 R⊕ di depan bintang 1 R☉. Ini ciri khas sistem bintang ganda gerhana (eclipsing binary).'
  },
  {
    q: '4. Mengapa kandidat yang berasal dari bintang yang sama dikelompokkan bersama saat model menjalani pengujian silang (cross-validation)?',
    options: [
      'Untuk mempercepat pengunduhan berkas CSV',
      'Untuk mencegah kebocoran data (data leakage) antar-kandidat planet yang mengorbit bintang induk yang sama',
      'Agar semua planet memiliki periode orbit yang seragam'
    ],
    answer: 1,
    explain: 'Satu bintang yang memiliki nomor TIC dapat mempunyai beberapa kandidat TOI. Dengan mengelompokkan berdasarkan nomor TIC, data dari bintang yang sama tidak tersebar ke data pelatihan dan data pengujian sekaligus.'
  },
  {
    q: '5. Pada rentang suhu kesetimbangan berapakah sebuah planet berbatu umumnya dikategorikan berada di Zona Layak Huni (Bersuhu Sedang)?',
    options: [
      'Sekitar 200 K hingga 340 K (memungkinkan keberadaan air cair di permukaan)',
      'Di atas 1.500 K (permukaan magma silikat)',
      'Di bawah 80 K (nitrogen membeku)'
    ],
    answer: 0,
    explain: 'Pada rentang ~200–340 K dengan tekanan atmosfer memadai, air dapat bertahan dalam fase cair di permukaan planet berbatu.'
  }
];

let quizAnswers = {};

function renderEduQuiz(){
  const container = document.getElementById('edu-quiz-container');
  if(!container) return;
  container.innerHTML = EDU_QUIZ_DATA.map((item, idx) => {
    const chosen = quizAnswers[idx];
    const optsHtml = item.options.map((opt, oIdx) => {
      let cls = 'quiz-option';
      if(chosen !== undefined){
        if(oIdx === item.answer) cls += ' correct';
        else if(oIdx === chosen) cls += ' wrong';
      }
      return `<button type="button" class="${cls}" onclick="answerEduQuiz(${idx}, ${oIdx})">${esc(opt)}</button>`;
    }).join('');

    const expHtml = chosen !== undefined
      ? `<div class="help-note" style="margin-top:8px;"><b>Penjelasan:</b> ${esc(item.explain)}</div>`
      : '';

    return `<div class="panel">` +
      `<div style="font-family:var(--font-ui);font-weight:600;font-size:13px;color:#2c2731;margin-bottom:10px;">${esc(item.q)}</div>` +
      `<div>${optsHtml}</div>` +
      expHtml +
    `</div>`;
  }).join('');

  let score = 0;
  EDU_QUIZ_DATA.forEach((item, idx) => {
    if(quizAnswers[idx] === item.answer) score++;
  });
  const badge = document.getElementById('quiz-score-badge');
  if(badge) badge.textContent = `Skor: ${score} / ${EDU_QUIZ_DATA.length}`;
}

function answerEduQuiz(qIdx, optIdx){
  quizAnswers[qIdx] = optIdx;
  renderEduQuiz();
}

function resetQuiz(){
  quizAnswers = {};
  renderEduQuiz();
  showToast('Kuis berhasil diulang.');
}

/* ---------- Subtle 3D Paper Card Tilt Interaction ---------- */
function initPaperCardTilt(){
  document.querySelectorAll('.tilt-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(900px) rotateX(${(-y * 4).toFixed(2)}deg) rotateY(${(x * 4).toFixed(2)}deg) translateY(-2px)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
}

/* ---------- API ---------- */
function localizeError(message){
  let msg = String(message || 'Terjadi kesalahan yang tidak diketahui.');
  const rules = [
    [/No trained model is available[^.]*\.?/i, 'Model belum dilatih. Buka Langkah 1 (Persiapan Data), lalu pilih Perbarui Data NASA untuk mengambil data dan melatih model.'],
    [/At least one physical measurement is required for prediction\.?/i, 'Masukkan setidaknya satu parameter pengukuran fisik untuk menjalankan analisis.'],
    [/No CSV file was uploaded\.?/i, 'Berkas CSV belum dipilih atau belum berhasil diunggah.'],
    [/The uploaded CSV contains no rows\.?/i, 'Berkas CSV tidak berisi baris data.'],
    [/Could not read CSV:/i, 'Berkas CSV tidak dapat dibaca:'],
    [/CSV must contain at least one recognized measurement column/i, 'CSV harus memiliki setidaknya satu kolom parameter pengukuran yang dikenali, misalnya pl_orbper atau pl_trandep.'],
    [/The disposition column is not required and is not used for prediction\.?/i, 'Kolom status katalog tidak wajib dan tidak digunakan untuk prediksi.'],
    [/No CSV rows contained enough measurements for prediction\.?/i, 'Tidak ada baris CSV yang memiliki parameter pengukuran yang cukup untuk dianalisis.'],
    [/A NASA refresh\/training operation is already in progress\.?/i, 'Pengambilan data atau pelatihan model sedang berlangsung. Tunggu sampai proses selesai.'],
    [/NASA refresh or model training failed:/i, 'Pembaruan data NASA atau pelatihan model gagal:'],
    [/Prediction failed:/i, 'Analisis gagal:'],
    [/CSV prediction failed:/i, 'Analisis CSV gagal:'],
    [/History fetch failed:/i, 'Gagal memuat riwayat:'],
    [/History clear failed:/i, 'Gagal menghapus riwayat:'],
  ];
  for(const [pattern, replacement] of rules){
    if(pattern.test(msg)) msg = msg.replace(pattern, replacement);
  }
  return msg;
}

async function api(path, opts){
  const r = await fetch(path, opts || {});
  const ct = r.headers.get('content-type') || '';
  if(!r.ok){
    let msg = 'Permintaan gagal (HTTP ' + r.status + ').';
    try{
      if(ct.indexOf('application/json') !== -1){
        const payload = await r.json();
        msg = payload.error || payload.message || msg;
      }else{
        const body = await r.text();
        if(body) msg = body;
      }
    }catch(_){}
    throw new Error(localizeError(msg));
  }
  if(ct.indexOf('application/json') !== -1) return r.json();
  return r.text();
}

/* ---------- UI helpers ---------- */
function showLoading(label){
  const ov = document.getElementById('loading-overlay');
  const lbl = document.getElementById('loading-label');
  if(lbl) lbl.textContent = label || 'Memproses…';
  if(ov) ov.classList.add('show');
}
function hideLoading(){
  const ov = document.getElementById('loading-overlay');
  if(ov) ov.classList.remove('show');
}
function showToast(msg){
  const t = document.getElementById('toast');
  if(!t) return;
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => t.classList.remove('show'), 3200);
}
function toggleSidebar(force){
  const sb = document.getElementById('sidebar');
  const bd = document.getElementById('sidebar-backdrop');
  if(!sb || !bd) return;
  const open = (typeof force === 'boolean') ? force : !sb.classList.contains('open');
  sb.classList.toggle('open', open);
  bd.classList.toggle('show', open);
}


/* ---------- Sequenced Page Navigation & Input Method Tabs ---------- */
function switchPage(name){
  const mapped = (name === 'faq') ? 'help' : name;
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-item[data-page]').forEach(n => n.classList.remove('active'));
  document.querySelectorAll('.journey-step[data-step-page]').forEach(s => s.classList.remove('active'));

  const page = document.getElementById('page-' + mapped);
  const nav = document.querySelector('.nav-item[data-page="' + mapped + '"]');
  const step = document.querySelector('.journey-step[data-step-page="' + mapped + '"]');
  if(page) page.classList.add('active');
  if(nav) nav.classList.add('active');
  if(step) step.classList.add('active');

  if(window.innerWidth <= 1024) toggleSidebar(false);
  window.scrollTo({top:0, behavior:'instant' in window ? 'instant' : 'auto'});

  if(mapped === 'studio'){
    init3DEngines();
    renderStudioSpecimens();
    onSandboxSliderChange();
    setTimeout(() => { if(studioEngine) studioEngine._onResize(); }, 50);
  } else if(mapped === 'archive'){
    setTimeout(() => { if(homeEngine) homeEngine._onResize(); }, 50);
  }
}

function switchInputMethod(method){
  document.querySelectorAll('.method-tab[data-method]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.method === method);
  });
  document.querySelectorAll('.method-pane').forEach(pane => {
    pane.classList.toggle('active', pane.id === 'method-pane-' + method);
  });
}

function fillDemoTICs(){
  const ta = document.getElementById('tic-input');
  if(ta){
    ta.value = '25155310\n307210830\n260128333';
    ta.focus();
    showToast('Tiga nomor TIC contoh sudah diisi. Klik Cari Objek untuk melanjutkan.');
  }
}

function downloadSampleCSV(){
  const sample = [
    'object_id,tic_id,pl_orbper,pl_trandurh,pl_trandep,pl_rade,pl_insol,pl_eqt,st_tmag,st_dist,st_teff,st_logg,st_rad',
    'TRAPPIST-1e,278892590,6.101,0.95,5180,0.92,0.66,251,14.0,12.43,2566,5.24,0.12',
    'WASP-12b,86396382,1.091,3.01,14200,19.9,4300,2580,11.1,427,6360,4.16,1.66',
    'GJ 1214b,467929202,1.580,0.87,13500,2.74,16.4,596,12.1,14.65,3026,4.99,0.22'
  ].join('\n');
  const blob = new Blob([sample], {type:'text/csv;charset=utf-8;'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'contoh_kandidat_eksoplanet.csv';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast('Berkas contoh kandidat eksoplanet berhasil diunduh.');
}

/* ---------- Server time ---------- */
let _serverTick = null;
let _serverBase = null;
let _serverBaseLocal = null;
function updateServerTime(raw){
  const el = document.getElementById('server-time');
  if(!el) return;
  let base;
  if(raw){
    const t = new Date(raw);
    base = isNaN(t) ? new Date() : t;
  } else {
    base = new Date();
  }
  _serverBase = base.getTime();
  _serverBaseLocal = Date.now();
  el.textContent = fmtDateTime(base);
  if(_serverTick) clearInterval(_serverTick);
  _serverTick = setInterval(() => {
    if(_serverBase == null) return;
    const d = new Date(_serverBase + (Date.now() - _serverBaseLocal));
    const tEl = document.getElementById('server-time');
    if(tEl) tEl.textContent = fmtDateTime(d);
  }, 1000);
}

/* ---------- Status ---------- */
async function loadStatus(){
  try{
    const data = await api(API.status);
    renderStatus(data);
    return data;
  }catch(e){
    const err = document.getElementById('archive-error');
    if(err) err.innerHTML = '<div class="alert alert-error">Gagal memuat status: ' + esc(e.message) + '</div>';
    const topText = document.getElementById('topbar-status-text');
    const sideText = document.getElementById('sidebar-status-text');
    const topDot = document.getElementById('topbar-dot');
    const sideDot = document.getElementById('sidebar-dot');
    if(topText) topText.textContent = 'Tidak terhubung';
    if(sideText) sideText.textContent = 'Tidak terhubung';
    if(topDot) topDot.className = 'status-dot err';
    if(sideDot) sideDot.className = 'status-dot err';
    return null;
  }
}



/* ---------- Status + Plain-Language Readiness Banner ---------- */
function renderStatus(data){
  const err = document.getElementById('archive-error');
  if(err) err.innerHTML = '';

  const archive = data.archive || {};
  const model = data.model || {};
  const counts = data.counts || data.stats || {};

  const toi = pick(archive,'toi_records') ??
    pick(counts,'toi','toi_count') ?? pick(data,'toi','toi_count') ?? 0;
  const ref = pick(archive,'reference_records') ??
    pick(counts,'confirmed','confirmed_planets','ref','reference') ??
    pick(data,'confirmed','confirmed_planets','ref') ?? 0;
  const training = pick(model,'n_training_records','training_samples','n_samples') ??
    pick(data,'training_samples','training') ??
    pick(counts,'training','training_samples') ?? 0;

  const toiEl = document.getElementById('stat-toi');
  const refEl = document.getElementById('stat-ref');
  const trainingEl = document.getElementById('stat-training');
  if(toiEl) toiEl.textContent = fmtNum(toi, 0);
  if(refEl) refEl.textContent = fmtNum(ref, 0);
  if(trainingEl) trainingEl.textContent = fmtNum(training, 0);

  const ready = Boolean(
    pick(model,'ready','trained','loaded') ??
    pick(data,'model_ready','ready') ??
    (training > 0)
  );
  const modelName = pick(model,'name','algorithm','type') || 'Random Forest (hutan acak)';
  const version = pick(data,'version','app_version') || pick(model,'version') || '1.0';
  const serverTime = pick(data,'server_time','timestamp','now');
  updateServerTime(serverTime);

  const statModel = document.getElementById('stat-model');
  if(statModel) statModel.textContent = ready ? 'Siap Dipakai' : 'Perlu Dilatih';

  const sbModel = document.getElementById('sidebar-model');
  const sbSamples = document.getElementById('sidebar-samples');
  const sbVer = document.getElementById('sidebar-version');
  const eyeVer = document.getElementById('page-eyebrow-version');
  if(sbModel) sbModel.textContent = modelName;
  if(sbSamples) sbSamples.textContent = fmtNum(training, 0);
  if(sbVer) sbVer.textContent = version;
  if(eyeVer) eyeVer.textContent = '· Versi ' + version;

  const statusText = ready ? 'Model Siap Digunakan' : 'Menunggu Data NASA';
  const tbText = document.getElementById('topbar-status-text');
  const sbText = document.getElementById('sidebar-status-text');
  const tbDot = document.getElementById('topbar-dot');
  const sbDot = document.getElementById('sidebar-dot');
  if(tbText) tbText.textContent = statusText;
  if(sbText) sbText.textContent = statusText;
  if(tbDot) tbDot.className = 'status-dot ' + (ready ? 'ok' : 'err');
  if(sbDot) sbDot.className = 'status-dot ' + (ready ? 'ok' : 'err');

  // Update Readiness Hero Card in Plain Indonesian
  const hero = document.getElementById('readiness-hero');
  const rTag = document.getElementById('readiness-tag');
  const rTitle = document.getElementById('readiness-title');
  const rDesc = document.getElementById('readiness-desc');
  const rCta = document.getElementById('readiness-cta');
  if(hero && rTag && rTitle && rDesc && rCta){
    if(ready){
      hero.className = 'readiness-hero ready';
      rTag.textContent = 'Status Sistem: Siap Digunakan';
      rTitle.textContent = 'Data NASA dan Model Sudah Siap!';
      rDesc.innerHTML = 'Model <b>' + esc(modelName) + '</b> telah mempelajari <b>' + fmtNum(training, 0) + '</b> contoh berlabel dari katalog NASA TESS (<b>' + fmtNum(toi, 0) + '</b> kandidat TOI). Anda dapat langsung menuju <b>Langkah 2</b> untuk memeriksa kandidat planet.';
      rCta.innerHTML = '<button class="btn btn-accent-3d" type="button" onclick="switchPage(\'analysis\')">Mulai Analisis di Langkah 2 →</button>' +
                       '<button class="btn btn-secondary" type="button" onclick="refreshNASA()">Perbarui Data Terbaru</button>';
    } else {
      hero.className = 'readiness-hero needs-data';
      rTag.textContent = 'Status Sistem: Perlu Persiapan Awal';
      rTitle.textContent = 'Model Belum Dilatih — Klik "Perbarui Data NASA"';
      rDesc.innerHTML = 'Belum ada model yang tersimpan di server. Klik tombol <b>Perbarui Data NASA</b> di samping atau di pojok kanan atas untuk mengambil katalog NASA TESS dan melatih model. Sementara itu, Anda tetap bisa mencoba <b>Simulasi 3D (Langkah 3)</b> dan <b>Belajar &amp; Kuis (Langkah 4)</b>.';
      rCta.innerHTML = '<button class="btn btn-primary" type="button" onclick="refreshNASA()">Perbarui Data NASA Sekarang</button>' +
                       '<button class="btn btn-secondary" type="button" onclick="runDiagnostic()">Cek Koneksi NASA</button>';
    }
  }

  const lastErr = pick(data,'last_error') || pick(model,'last_error');
  if(lastErr && err){
    err.innerHTML = '<div class="alert alert-warn"><b>Catatan Sistem:</b> ' + esc(lastErr) + '</div>';
  }

  const metrics = pick(model,'metrics','evaluation') || pick(data,'metrics','evaluation');
  if(metrics && typeof metrics === 'object'){
    renderMetrics(metrics);
    const cm = pick(metrics,'confusion_matrix') || pick(model,'confusion_matrix');
    renderConfusion(cm);
  } else {
    const mg = document.getElementById('metrics-grid');
    if(mg) mg.innerHTML = '<div class="empty">Belum ada laporan hasil pengujian model. Klik <b>Perbarui Data NASA</b> untuk melatih model.</div>';
    renderConfusion(null);
  }

  const imps = pick(model,'feature_importances','importances') || pick(data,'feature_importances');
  renderImportances(imps);

  const cl = pick(model,'clustering','hierarchical_clustering') || pick(data,'clustering');
  renderClustering(cl);

  const refSummary = pick(archive,'reference_summary') || pick(data,'reference_summary','reference');
  renderReference(refSummary);
}

/* ---------- Readable Metrics with Everyday Explanations & Grade Badges ---------- */
function renderMetrics(m){
  const el = document.getElementById('metrics-grid');
  if(!el) return;
  const rows = [
    ['Akurasi', 'accuracy', false, 'Persentase seluruh hasil klasifikasi model yang benar pada data uji.'],
    ['Akurasi Seimbang (balanced accuracy)', 'balanced_accuracy', false, 'Rata-rata ketepatan untuk kelompok planet dan bukan planet, sehingga kedua kelompok dihitung secara seimbang.'],
    ['Presisi', 'precision', false, 'Dari semua kandidat yang ditandai sebagai planet, berapa banyak yang benar-benar planet.'],
    ['Recall (daya tangkap)', 'recall', false, 'Dari seluruh planet yang benar-benar ada pada data uji, berapa persen yang berhasil ditemukan oleh model.'],
    ['Skor F1 Makro (macro F1-score)', 'macro_f1', false, 'Ringkasan yang menyeimbangkan Presisi dan Recall (daya tangkap) untuk kedua kelompok.'],
    ['ROC AUC (luas area di bawah kurva ROC)', 'roc_auc', false, 'Mengukur kemampuan model membedakan kandidat planet dari sinyal palsu pada berbagai batas keyakinan. Nilai 0,50 setara tebakan acak; nilai yang lebih tinggi menunjukkan kemampuan membedakan yang lebih baik.'],
    ['Presisi Rata-rata (average precision)', 'average_precision', false, 'Menilai seberapa baik model menempatkan kandidat yang benar-benar planet di urutan atas daftar hasil.'],
    ['Skor Brier (ukuran kesalahan peluang)', 'brier_score', true, 'Mengukur seberapa jauh perkiraan peluang model dari hasil sebenarnya. Nilai yang makin dekat ke 0 berarti perkiraannya makin tepat.']
  ];

  const cells = rows.map(([label, key, lowerBetter, desc]) => {
    const v = pick(m, key, key === 'macro_f1' ? 'f1' : (key === 'brier_score' ? 'brier' : key));
    let display = '—';
    let gradeText = '—';
    let gradeCls = '';
    if(v !== undefined && v !== null && v !== '' && isFinite(Number(v))){
      const n = Number(v);
      if(lowerBetter){
        display = fmtNum(n, 4);
        if(n <= 0.12){ gradeText = 'Sangat Baik'; gradeCls = 'good'; }
        else if(n <= 0.22){ gradeText = 'Cukup Baik'; gradeCls = 'mid'; }
        else { gradeText = 'Perlu Perhatian'; gradeCls = 'low'; }
      } else {
        display = n <= 1.0001 ? fmtPct(n, 1) : fmtNum(n, 3);
        const ratio = n <= 1.0001 ? n : n / 100;
        if(ratio >= 0.85){ gradeText = 'Sangat Baik'; gradeCls = 'good'; }
        else if(ratio >= 0.72){ gradeText = 'Cukup Baik'; gradeCls = 'mid'; }
        else { gradeText = 'Sedang'; gradeCls = 'low'; }
      }
    }
    return '<div class="metric-cell">' +
             '<div class="metric-cell-top">' +
               '<span class="metric-label">' + esc(label) + '</span>' +
               '<span class="metric-grade ' + gradeCls + '">' + esc(gradeText) + '</span>' +
             '</div>' +
             '<span class="metric-value">' + esc(display) + '</span>' +
             '<span class="metric-desc">' + esc(desc) + '</span>' +
           '</div>';
  }).join('');

  el.innerHTML = '<div class="metric-grid">' + cells + '</div>';
}

/* ---------- Readable Confusion Matrix with Color Highlight & Plain Labels ---------- */
function renderConfusion(cm){
  const el = document.getElementById('confusion-table');
  if(!el) return;
  if(!cm){
    el.innerHTML = '<div class="empty">Belum tersedia — latih model terlebih dahulu.</div>';
    return;
  }
  let tn = 0, fp = 0, fn = 0, tp = 0;
  if(Array.isArray(cm) && Array.isArray(cm[0])){
    tn = cm[0][0] ?? 0; fp = cm[0][1] ?? 0;
    fn = cm[1]?.[0] ?? 0; tp = cm[1]?.[1] ?? 0;
  } else {
    tn = pick(cm,'tn','true_negative','true_negatives') ?? 0;
    fp = pick(cm,'fp','false_positive','false_positives') ?? 0;
    fn = pick(cm,'fn','false_negative','false_negatives') ?? 0;
    tp = pick(cm,'tp','true_positive','true_positives') ?? 0;
  }
  const total = tn + fp + fn + tp;
  const correct = tn + tp;
  const accNote = total > 0 ? fmtPct(correct / total, 1) : '—';

  el.innerHTML =
    '<div class="confusion"><table>' +
      '<thead><tr>' +
        '<th>Status NASA ↓ / Hasil Model →</th>' +
        '<th>Model Menandai Bukan Planet</th>' +
        '<th>Model Menandai Planet</th>' +
      '</tr></thead>' +
      '<tbody>' +
        '<tr>' +
          '<th>Aslinya Bukan Planet (Positif Palsu)</th>' +
          '<td class="cm-good">' + fmtNum(tn,0) + '<span class="cm-sub">✓ Tepat menolak sinyal palsu</span></td>' +
          '<td class="cm-warn">' + fmtNum(fp,0) + '<span class="cm-sub">✕ Salah kira planet</span></td>' +
        '</tr>' +
        '<tr>' +
          '<th>Aslinya Planet Sungguhan</th>' +
          '<td class="cm-warn">' + fmtNum(fn,0) + '<span class="cm-sub">✕ Planet yang terlewat oleh model</span></td>' +
          '<td class="cm-good">' + fmtNum(tp,0) + '<span class="cm-sub">✓ Tepat menemukan planet</span></td>' +
        '</tr>' +
      '</tbody>' +
    '</table></div>' +
    '<div class="small muted" style="margin-top:8px;">Ringkasan: Dari <b>' + fmtNum(total,0) + '</b> objek uji, model mengklasifikasikan dengan tepat sebanyak <b>' + fmtNum(correct,0) + '</b> objek (<b>' + accNote + '</b>).</div>';
}

function humanFeatureName(key){
  if(!key) return '—';
  const raw = String(key);
  const names = FEATURE_NAMES_ID;
  if(raw.startsWith('missingindicator_')){
    const base = raw.slice('missingindicator_'.length);
    return 'Indikator kosong · ' + (names[base] || base);
  }
  return names[raw] || raw;
}

function renderImportances(list){
  const el = document.getElementById('importance-list');
  if(!el) return;
  let items = [];
  if(Array.isArray(list)){
    items = list.map(it => {
      if(Array.isArray(it)) return {name: it[0], value: Number(it[1])};
      return {
        name: pick(it,'name','feature','label'),
        value: Number(pick(it,'importance','value','weight','score'))
      };
    });
  } else if(list && typeof list === 'object'){
    items = Object.entries(list).map(([name, value]) => ({name, value: Number(value)}));
  }
  items = items.filter(it => it.name && isFinite(it.value))
               .sort((a,b) => b.value - a.value)
               .slice(0, 8);
  if(!items.length){
    el.innerHTML = '<div class="empty">Belum tersedia</div>';
    return;
  }
  const max = Math.max(...items.map(i => i.value), 0.0001);
  el.innerHTML = items.map(it => {
    const pct = Math.max(0, Math.min(100, (it.value / max) * 100));
    const displayName = humanFeatureName(it.name);
    return '<div class="bar-row">' +
      '<div class="bar-label" title="' + esc(displayName + ' (' + it.name + ')') + '">' + esc(displayName) + '</div>' +
      '<div class="bar-track"><div class="bar-fill" style="width:' + pct.toFixed(1) + '%"></div></div>' +
      '<div class="bar-val">' + fmtPct(it.value, 1) + '</div>' +
    '</div>';
  }).join('');
}

/* ---------- Clustering ---------- */


/* ---------- Readable Clustering Panel ---------- */
function renderClustering(c){
  const el = document.getElementById('clustering-panel');
  if(!el) return;
  if(!c){
    el.innerHTML = '<div class="empty">Belum tersedia — latih model terlebih dahulu.</div>';
    return;
  }

  const sil = pick(c,'silhouette','silhouette_score');
  const ari = pick(c,'ari','adjusted_rand_score');
  const nmi = pick(c,'nmi','normalized_mutual_info');
  const samples = pick(c,'n_samples','samples','count');
  const clusters = Array.isArray(c) ? c : (pick(c,'clusters','groups','summary') || []);

  const kvs = [
    sil !== undefined && sil !== null ? ['Skor Silhouette <span class="kv-note">Kerapian pemisahan antar kelompok (-1 s/d +1)</span>', fmtNum(sil, 3)] : null,
    ari !== undefined && ari !== null ? ['Indeks Rand Tersesuaikan (ARI) <span class="kv-note">Kesamaan kelompok hasil pengelompokan dengan status NASA</span>', fmtNum(ari, 3)] : null,
    nmi !== undefined && nmi !== null ? ['Informasi Bersama Ternormalisasi (NMI) <span class="kv-note">Kesamaan pola kelompok (0 sampai 1)</span>', fmtNum(nmi, 3)] : null,
    samples !== undefined && samples !== null ? ['Total Objek Dikelompokkan', fmtNum(samples, 0) + ' objek'] : null
  ].filter(Boolean);

  let html = '';
  if(kvs.length){
    html += '<div class="panel" style="margin-bottom:12px;">' +
      kvs.map(([k, v]) => '<div class="kv"><span>' + k + '</span><span>' + esc(v) + '</span></div>').join('') +
    '</div>';
  }
  if(Array.isArray(clusters) && clusters.length){
    html += '<div class="table-wrap scroll"><table class="data">' +
      '<thead><tr>' +
        '<th>Kelompok</th>' +
        '<th class="num">Jumlah Objek</th>' +
        '<th class="num">Porsi Planet</th>' +
        '<th class="num">Median Ukuran</th>' +
      '</tr></thead><tbody>' +
      clusters.map((g, i) => {
        const id = pick(g,'cluster_id','cluster','id','name') ?? (i + 1);
        const count = pick(g,'size','count','n_samples','n');
        const rate = pick(g,'planet_fraction','planet_rate','positive_rate');
        const rad = pick(g,'median_pl_rade','median_radius','pl_rade');
        return '<tr>' +
          '<td><b>Klaster #' + esc(id) + '</b></td>' +
          '<td class="num">' + (count !== undefined ? fmtNum(count, 0) : '—') + '</td>' +
          '<td class="num">' + (rate !== undefined ? fmtPct(rate, 1) : '—') + '</td>' +
          '<td class="num">' + (rad !== undefined ? fmtNum(rad, 2) + ' R⊕' : '—') + '</td>' +
        '</tr>';
      }).join('') +
    '</tbody></table></div>';
  }
  el.innerHTML = html || '<div class="empty">Belum tersedia</div>';
}

/* ---------- Readable Classification Report with Plain-Language Verdict ---------- */
let lastReportData = null;
let lastReportPlanet = null;
function renderReport(data){
  const panel = document.getElementById('result-panel');
  const placeholder = document.getElementById('result-placeholder');
  if(!panel) return;
  if(placeholder) placeholder.classList.add('hidden');

  const r = data.report || data;
  const obj = r.object || r;
  const model = r.model || r;
  const probs = model.probability_estimates || r.probabilities || r;
  const votes = model.tree_votes || r.votes || r;
  const phys = r.physics || r.physics_check || r;
  const cl = r.hierarchical_analysis || r.clustering || {};
  const similar = r.similar_archived_objects || r.similar_objects || r.neighbors || [];
  const prep = r.preprocessing || {};
  const inputs = r.input_measurements || {};

  const name = pick(obj,'identifier','object_id','name','tic_id') || 'Objek Tanpa Nama';
  const tic = pick(obj,'tic_id','tic');
  const ts = pick(obj,'analysis_timestamp','timestamp','analyzed_at');

  const pred = pick(model,'prediction','label','classification');
  const pPlanet = Number(pick(probs,'planet_like','planet','probability_planet') ?? 0);
  const pFP = Number(pick(probs,'false_positive_like','false_positive','probability_fp') ?? (1 - pPlanet));
  const conf = pick(model,'confidence','confidence_score') ?? Math.max(pPlanet, pFP);
  const thresh = pick(model,'confidence_threshold','threshold');
  const nTrees = pick(votes,'total_trees','n_trees') ?? 400;
  const vPlanet = pick(votes,'planet_like_trees','planet_votes','planet_trees');
  const vFP = pick(votes,'false_positive_trees','fp_votes','false_positive_like_trees');
  const reviewReasons = pick(model,'review_reasons','warnings') || [];

  const reportId = pick(r,'report_id','id') || pick(data,'report_id');
  const reportPlanetObj = {
    name: name,
    tic_id: tic || '',
    prediction: pred || '',
    probability_planet: pPlanet,
    ...inputs
  };
  lastReportData = r;
  lastReportPlanet = reportPlanetObj;
  _lastReportSharePayload = {
    ...reportPlanetObj,
    identifier: name,
    confidence: conf,
    probability_fp: pFP
  };
  currentCloseupPlanet = reportPlanetObj;

  const physClass = classifyExoplanetPhysics(reportPlanetObj);
  const predLower = String(pred || '').toLowerCase();
  let verdictCls = 'review';
  let verdictSentence = '';
  if(predLower.includes('planet') && !predLower.includes('review') && !predLower.includes('tinjau') && !predLower.includes('false') && !predLower.includes('palsu')){
    verdictCls = 'planet';
    verdictSentence = 'Berdasarkan pola pengukuran dari teleskop, model menilai <b>' + esc(name) + '</b> sangat berpeluang merupakan <b>kandidat eksoplanet sungguhan</b> dengan tingkat keyakinan <b>' + fmtPct(pPlanet, 1) + '</b>' +
      (vPlanet !== undefined ? ' (didukung oleh <b>' + fmtNum(vPlanet,0) + ' dari ' + fmtNum(nTrees,0) + '</b> pohon keputusan).' : '.') +
      ' Secara fisik, ukurannya cocok dengan kategori <b>' + esc(physClass.planetType) + '</b> pada zona suhu <b>' + esc(physClass.thermalZone) + '</b>.';
  } else if(predLower.includes('false') || predLower.includes('palsu')){
    verdictCls = 'fp';
    verdictSentence = 'Model menilai sinyal pada <b>' + esc(name) + '</b> lebih menyerupai <b>positif palsu / bukan planet</b> (peluang sinyal palsu <b>' + fmtPct(pFP, 1) + '</b>)' +
      (vFP !== undefined ? ' dengan dukungan <b>' + fmtNum(vFP,0) + ' dari ' + fmtNum(nTrees,0) + '</b> pohon keputusan.' : '.') +
      ' Sinyal seperti ini sering berasal dari bintang ganda gerhana atau gangguan cahaya latar.';
  } else {
    verdictCls = 'review';
    verdictSentence = 'Model memberi status <b>Perlu Ditinjau Lebih Lanjut</b> untuk <b>' + esc(name) + '</b> (peluang planet <b>' + fmtPct(pPlanet, 1) + '</b>). ' +
      'Ini berarti bukti yang masuk belum cukup meyakinkan — misalnya karena keyakinan di bawah ambang batas, ada beberapa angka input yang kosong, atau nilainya berada di luar pola biasa katalog NASA.';
  }

  const physStatus = pick(phys,'consistency_status','status','transit_depth_status') || '—';
  const obsDepth = pick(phys,'observed_depth_ppm','observed_depth');
  const expDepth = pick(phys,'expected_depth_ppm','expected_depth');
  const relDiff = pick(phys,'relative_difference','depth_rel_diff');
  const radiusRatio = pick(phys,'radius_ratio','rp_rs');
  const physNote = pick(phys,'interpretation','note','summary','explanation');

  const physStatusId = (() => {
    const s = String(physStatus).toLowerCase();
    if(s.includes('consistent') || s.includes('konsisten')) return 'Sesuai dengan perhitungan fisika sederhana';
    if(s.includes('inconsistent') || s.includes('mismatch') || s.includes('discrepancy')) return 'Kedalaman cahaya berbeda dari perkiraan (perlu diperiksa)';
    if(s.includes('insufficient') || s.includes('missing')) return 'Data belum cukup untuk pemeriksaan fisika';
    return physStatus;
  })();

  const missingCols = pick(prep,'missing_features','imputed_features') || [];
  const missingFrac = pick(prep,'missing_fraction');
  const ood = pick(prep,'out_of_distribution','is_ood');

  const similarHtml = (Array.isArray(similar) && similar.length)
    ? '<div class="table-wrap scroll"><table class="data">' +
        '<thead><tr>' +
          '<th>Objek Arsip NASA</th>' +
          '<th>Status NASA</th>' +
          '<th class="num">Tingkat Kemiripan (Jarak)</th>' +
          '<th class="num">Orbit (hari)</th>' +
          '<th class="num">Ukuran (R⊕)</th>' +
        '</tr></thead><tbody>' +
        similar.slice(0, 5).map(s => {
          const sid = pick(s,'toi','identifier','object_id','tic_id','name') || '—';
          const disp = pick(s,'tfopwg_disp','disposition','label') || '—';
          const dist = pick(s,'distance','euclidean_distance');
          const per = pick(s,'pl_orbper','period');
          const rad = pick(s,'pl_rade','radius');
          return '<tr>' +
            '<td><b>' + esc(sid) + '</b></td>' +
            '<td><span class="badge badge-neutral">' + esc(disp) + '</span></td>' +
            '<td class="num">' + (dist !== undefined ? fmtNum(dist, 2) : '—') + '</td>' +
            '<td class="num">' + (per !== undefined ? fmtNum(per, 2) : '—') + '</td>' +
            '<td class="num">' + (rad !== undefined ? fmtNum(rad, 2) : '—') + '</td>' +
          '</tr>';
        }).join('') +
      '</tbody></table></div>'
    : '<div class="empty">Tidak ada daftar objek pembanding terdekat.</div>';

  const reviewHtml = (Array.isArray(reviewReasons) && reviewReasons.length)
    ? '<div class="alert alert-warn" style="margin-top:14px;"><div><b>Alasan Perlu Diperhatikan:</b><ul style="margin:6px 0 0 18px;">' +
        reviewReasons.map(rs => '<li>' + esc(rs) + '</li>').join('') +
      '</ul></div></div>'
    : '';

  const reportDownloadBtn = reportId
    ? '<a class="btn btn-secondary btn-sm" href="' + API.downloadReport + '?report_id=' + encodeURIComponent(reportId) + '" download>Unduh Laporan JSON</a>'
    : '';

  panel.innerHTML =
    '<div class="report-head">' +
      '<div>' +
        '<div class="report-eyebrow">Laporan Klasifikasi &amp; Pemeriksaan Fisika' + (tic ? ' · TIC ' + esc(tic) : '') + '</div>' +
        '<div class="report-title">' + esc(name) + ' ' + renderPredBadge(pred) + '</div>' +
        '<div class="report-sub">' + (ts ? 'Dianalisis pada ' + esc(fmtDateTime(ts)) : 'Hasil analisis terkini') +
        (thresh !== undefined ? ' · Ambang keyakinan: ' + fmtPct(thresh, 0) : '') + '</div>' +
      '</div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">' +
        '<button type="button" class="btn btn-accent-3d btn-sm" onclick="openPlanetCloseupModal(lastReportPlanet)">Tampilan Dekat 3D</button>' +
        '<button type="button" class="btn btn-secondary btn-sm" onclick="openShareFromReport()">Bagikan Planet</button>' +
        reportDownloadBtn +
        '<button type="button" class="btn btn-ghost btn-sm" onclick="toggleJSON()">Lihat Data JSON</button>' +
        '<button type="button" class="btn btn-ghost btn-sm" onclick="copyJSON()">Salin Data JSON</button>' +
      '</div>' +
    '</div>' +

    '<div class="verdict-hero ' + verdictCls + '">' +
      '<div class="verdict-eyebrow">Ringkasan Bahasa Sederhana</div>' +
      '<div class="verdict-text">' + verdictSentence + '</div>' +
    '</div>' +

    reviewHtml +

    '<div class="prob-grid">' +
      '<div class="prob-card prob-card-primary">' +
        '<div class="prob-head">' +
          '<span class="prob-label">Peluang Mirip Planet</span>' +
          '<span class="prob-value">' + fmtPct(pPlanet, 1) + '</span>' +
        '</div>' +
        '<div class="prob-bar"><div class="prob-bar-fill" style="width:' + Math.max(0, Math.min(100, pPlanet * 100)).toFixed(1) + '%"></div></div>' +
        '<div class="small muted" style="margin-top:8px;">' + (vPlanet !== undefined ? fmtNum(vPlanet,0) + ' dari ' + fmtNum(nTrees,0) + ' pohon keputusan memilih Planet' : 'Perkiraan peluang dari model Random Forest (hutan acak)') + '</div>' +
      '</div>' +
      '<div class="prob-card">' +
        '<div class="prob-head">' +
          '<span class="prob-label">Peluang Positif Palsu (Bukan Planet)</span>' +
          '<span class="prob-value">' + fmtPct(pFP, 1) + '</span>' +
        '</div>' +
        '<div class="prob-bar"><div class="prob-bar-fill muted" style="width:' + Math.max(0, Math.min(100, pFP * 100)).toFixed(1) + '%"></div></div>' +
        '<div class="small muted" style="margin-top:8px;">' + (vFP !== undefined ? fmtNum(vFP,0) + ' dari ' + fmtNum(nTrees,0) + ' pohon keputusan memilih Positif Palsu' : 'Perkiraan peluang sinyal gangguan atau bintang ganda') + '</div>' +
      '</div>' +
    '</div>' +

    '<div class="instrument-plate" style="margin:18px 0;">' +
      '<div class="instrument-plate-bar">' +
        '<div class="instrument-plate-title"><span class="reticle-dot"></span><span>VISUALISASI PLANET 3D · ' + esc(name) + '</span></div>' +
        '<div class="instrument-controls">' +
          '<button type="button" class="cam-pill active" onclick="setReport3DMode(\'closeup\', this)">Tampilan Dekat</button>' +
          '<button type="button" class="cam-pill" onclick="setReport3DMode(\'compare\', this)">Bandingkan Bumi</button>' +
          '<button type="button" class="cam-pill" onclick="setReport3DMode(\'transit\', this)">Transit</button>' +
        '</div>' +
      '</div>' +
      '<div class="viewport-stage compact" id="report-3d-stage"></div>' +
      '<div class="transit-strip">' +
        '<div class="transit-strip-head"><span>Grafik Perubahan Cahaya Saat Transit</span><span id="report-transit-readout"></span></div>' +
        '<canvas class="transit-canvas" id="report-transit-canvas"></canvas>' +
      '</div>' +
    '</div>' +

    '<div class="report-body">' +
      '<div class="two-col">' +
        '<div class="panel">' +
          '<div class="form-section-head" style="margin-bottom:10px;"><span class="form-section-head-title">Pemeriksaan Kewajaran Fisika</span></div>' +
          '<div class="kv"><span>Status Cek Fisika</span><span><b>' + esc(physStatusId) + '</b></span></div>' +
          '<div class="kv"><span>Jenis Planet Perkiraan</span><span>' + esc(physClass.planetType) + '</span></div>' +
          '<div class="kv"><span>Zona Suhu</span><span>' + esc(physClass.thermalZone) + '</span></div>' +
          '<div class="kv"><span>Kedalaman Terukur</span><span>' + (obsDepth !== undefined && obsDepth !== null ? fmtNum(obsDepth, 1) + ' ppm' : '—') + '</span></div>' +
          '<div class="kv"><span>Kedalaman Teoretis (Rumus)</span><span>' + (expDepth !== undefined && expDepth !== null ? fmtNum(expDepth, 1) + ' ppm' : '—') + '</span></div>' +
          '<div class="kv"><span>Selisih Relatif Kedalaman</span><span>' + (relDiff !== undefined && relDiff !== null ? fmtPct(relDiff, 1) : '—') + '</span></div>' +
          '<div class="kv"><span>Rasio Jari-jari (radius) Planet ÷ Bintang</span><span>' + (radiusRatio !== undefined && radiusRatio !== null ? fmtNum(radiusRatio, 4) : '—') + '</span></div>' +
          (physNote ? '<div class="help-note">' + esc(physNote) + '</div>' : '') +
        '</div>' +

        '<div class="panel">' +
          '<div class="form-section-head" style="margin-bottom:10px;"><span class="form-section-head-title">Kelompok Kemiripan &amp; Kualitas Data</span></div>' +
          '<div class="kv"><span>Tingkat Keyakinan Model</span><span>' + fmtPct(conf, 1) + '</span></div>' +
          '<div class="kv"><span>Masuk Kelompok (Klaster)</span><span>' + (pick(cl,'assigned_cluster','cluster_id','cluster') !== undefined ? 'Klaster #' + esc(pick(cl,'assigned_cluster','cluster_id','cluster')) : '—') + '</span></div>' +
          '<div class="kv"><span>Porsi Planet di Klaster Ini</span><span>' + (pick(cl,'cluster_planet_rate','planet_fraction') !== undefined ? fmtPct(pick(cl,'cluster_planet_rate','planet_fraction'), 1) : '—') + '</span></div>' +
          '<div class="kv"><span>Kelengkapan Angka Input</span><span>' + (missingFrac !== undefined ? fmtPct(1 - Number(missingFrac), 0) + ' terisi' : 'Lengkap') + '</span></div>' +
          '<div class="kv"><span>Kolom Kosong yang Diisi Otomatis</span><span>' + (missingCols.length ? esc(missingCols.length + ' kolom') : 'Tidak ada') + '</span></div>' +
          '<div class="kv"><span>Data Menyimpang (outlier)</span><span>' + (ood ? 'Ya (Perlu Hati-hati)' : 'Tidak (Dalam Pola Normal)') + '</span></div>' +
        '</div>' +
      '</div>' +

      '<div style="margin-top:20px;">' +
        '<div class="section-eyebrow" style="margin-bottom:8px;">5 Objek Katalog NASA yang Paling Mirip</div>' +
        similarHtml +
      '</div>' +

      '<pre id="json-panel" class="hidden" style="margin-top:16px;">' + esc(JSON.stringify(r, null, 2)) + '</pre>' +
    '</div>';

  panel.classList.remove('hidden');

  setTimeout(() => {
    const rStage = document.getElementById('report-3d-stage');
    const rTransit = document.getElementById('report-transit-canvas');
    if(rStage){
      if(reportEngine){
        try{ reportEngine.dispose(); }catch(_){}
        reportEngine = null;
      }
      reportEngine = new Exoplanet3DEngine(rStage, rTransit, {
        initialMode: 'closeup',
        readoutId: 'report-transit-readout'
      });
      reportEngine.setPlanet(reportPlanetObj);
    }
    panel.scrollIntoView({behavior:'smooth', block:'start'});
  }, 60);
}

function renderReference(ref){
  const el = document.getElementById('reference-panel');
  if(!el) return;
  let rows = [];
  if(Array.isArray(ref)){
    rows = ref;
  } else if(ref && typeof ref === 'object'){
    const methods = pick(ref,'discovery_methods','methods','by_method');
    if(methods && typeof methods === 'object' && !Array.isArray(methods)){
      rows = Object.entries(methods).map(([method, count]) => ({method, count}));
    } else if(Array.isArray(ref.items)){
      rows = ref.items;
    }
  }
  if(!rows.length){
    el.innerHTML = '<div class="empty">Belum tersedia</div>';
    return;
  }

  if(rows[0] && rows[0].method !== undefined){
    const total = rows.reduce((s,r) => s + Number(r.count || 0), 0) || 1;
    el.innerHTML = '<div class="table-wrap"><table class="data">' +
      '<thead><tr>' +
        '<th>Metode Penemuan</th>' +
        '<th class="num">Jumlah</th>' +
        '<th class="num">Proporsi</th>' +
      '</tr></thead><tbody>' +
      rows.slice(0,12).map(r => {
        const cnt = Number(r.count || 0);
        return '<tr>' +
          '<td>' + esc(r.method) + '</td>' +
          '<td class="num">' + fmtNum(cnt, 0) + '</td>' +
          '<td class="num">' + fmtPct(cnt / total, 1) + '</td>' +
        '</tr>';
      }).join('') +
    '</tbody></table></div>';
    return;
  }

  el.innerHTML = '<div class="table-wrap scroll"><table class="data">' +
    '<thead><tr>' +
      '<th>Nama Planet</th>' +
      '<th>Metode Penemuan</th>' +
      '<th class="num">Periode (hari)</th>' +
      '<th class="num">Jari-jari (R⊕)</th>' +
      '<th class="num">Tahun</th>' +
    '</tr></thead><tbody>' +
    rows.slice(0,12).map(p => (
      '<tr>' +
        '<td>' + esc(pick(p,'pl_name','name') || '—') + '</td>' +
        '<td>' + esc(pick(p,'discoverymethod','method') || '—') + '</td>' +
        '<td class="num">' + fmtNum(pick(p,'pl_orbper','period'), 2) + '</td>' +
        '<td class="num">' + fmtNum(pick(p,'pl_rade','radius'), 2) + '</td>' +
        '<td class="num">' + esc(pick(p,'disc_year','year') || '—') + '</td>' +
      '</tr>'
    )).join('') +
  '</tbody></table></div>';
}

/* ---------- Diagnostic ---------- */
async function runDiagnostic(){
  const btn = document.getElementById('diag-btn');
  const banner = document.getElementById('diag-banner');
  if(btn) btn.disabled = true;
  showLoading('Menguji koneksi ke NASA…');
  try{
    const d = await api(API.diagnose, {method:'POST'});
    const ok = pick(d,'ok','reachable','connected','success');
    const ms = pick(d,'latency_ms','elapsed_ms','duration_ms') ??
      (d.elapsed_seconds !== undefined ? Math.round(Number(d.elapsed_seconds) * 1000) : undefined);
    const msg = pick(d,'message','detail') || (ok ? 'Koneksi ke arsip NASA tersedia.' : 'Koneksi ke arsip NASA mengalami gangguan.');
    if(banner){
      banner.innerHTML = '<div class="alert ' + (ok ? 'alert-success' : 'alert-warn') + '">' +
        '<div><strong>Pemeriksaan Koneksi:</strong> ' + esc(msg) +
        (ms !== undefined ? ' <span class="mono muted">(' + fmtNum(ms,0) + ' md)</span>' : '') + '</div>' +
      '</div>';
    }
    showToast(ok ? 'Koneksi tersedia' : 'Koneksi bermasalah');
  }catch(e){
    if(banner){
      banner.innerHTML = '<div class="alert alert-error">Pemeriksaan koneksi gagal: ' + esc(e.message) + '</div>';
    }
  }finally{
    if(btn) btn.disabled = false;
    hideLoading();
  }
}

/* ---------- Pembaruan data NASA dan pelatihan model ---------- */
const REFRESH_STAGES = [
  {id: 'toi',       label: 'Mengambil data TOI dari NASA'},
  {id: 'reference', label: 'Mengambil referensi planet terkonfirmasi'},
  {id: 'snapshots', label: 'Menyimpan snapshot data'},
  {id: 'cleaning',  label: 'Membersihkan dan menyiapkan kumpulan data'},
  {id: 'training',  label: 'Melatih model Random Forest (hutan acak)'},
  {id: 'clustering',label: 'Membangun pengelompokan hierarkis'},
  {id: 'saving',    label: 'Menyimpan paket model'}
];
let _refreshPoll = null;
let _refreshRunning = false;

function openRefreshModal(){
  const modal = document.getElementById('refresh-modal');
  const sub = document.getElementById('refresh-sub');
  const fill = document.getElementById('refresh-bar-fill');
  const pct = document.getElementById('refresh-percent');
  const err = document.getElementById('refresh-error');
  const closeBtn = document.getElementById('refresh-close-btn');
  const stagesEl = document.getElementById('refresh-stages');
  if(!modal) return;

  if(sub) sub.textContent = 'Mengambil data dan melatih model…';
  if(fill) fill.style.width = '2%';
  if(pct) pct.textContent = '2%';
  if(err){ err.classList.add('hidden'); err.textContent = ''; }
  if(closeBtn){ closeBtn.disabled = true; closeBtn.textContent = 'Memproses…'; }

  if(stagesEl){
    stagesEl.innerHTML = REFRESH_STAGES.map(s =>
      '<div class="refresh-stage" data-stage="' + s.id + '">' +
        '<span class="refresh-stage-dot"></span>' +
        '<span>' + esc(s.label) + '</span>' +
      '</div>'
    ).join('');
  }

  modal.classList.add('show');
  modal.setAttribute('aria-hidden', 'false');
}

function closeRefreshModal(){
  if(_refreshRunning) return;
  const modal = document.getElementById('refresh-modal');
  if(!modal) return;
  modal.classList.remove('show');
  modal.setAttribute('aria-hidden', 'true');
  if(_refreshPoll){ clearInterval(_refreshPoll); _refreshPoll = null; }
}

function updateRefreshUI(p){
  const fill = document.getElementById('refresh-bar-fill');
  const pct = document.getElementById('refresh-percent');
  const sub = document.getElementById('refresh-sub');
  const err = document.getElementById('refresh-error');
  const closeBtn = document.getElementById('refresh-close-btn');

  const percent = Math.max(0, Math.min(100, Math.round(p.percent || 0)));
  if(fill) fill.style.width = percent + '%';
  if(pct) pct.textContent = percent + '%';
  if(sub && p.message) sub.textContent = p.message;

  const idx = REFRESH_STAGES.findIndex(s => s.id === p.stage);
  document.querySelectorAll('.refresh-stage').forEach((el, i) => {
    el.classList.remove('active', 'done');
    if(p.ok === true){
      el.classList.add('done');
    } else if(idx !== -1){
      if(i < idx) el.classList.add('done');
      else if(i === idx) el.classList.add('active');
    }
  });

  if(p.ok === true){
    if(closeBtn){ closeBtn.disabled = false; closeBtn.textContent = 'Selesai'; }
  } else if(p.ok === false){
    if(err && p.error){ err.textContent = p.error; err.classList.remove('hidden'); }
    if(closeBtn){ closeBtn.disabled = false; closeBtn.textContent = 'Tutup'; }
  }
}

async function pollRefreshProgress(){
  try{
    const r = await fetch(API.refreshProgress);
    if(!r.ok) return;
    const p = await r.json();
    updateRefreshUI(p);
  }catch(_){}
}

async function refreshNASA(){
  if(_refreshRunning) return;
  _refreshRunning = true;
  const btn = document.getElementById('refresh-btn');
  if(btn) btn.disabled = true;
  openRefreshModal();

  _refreshPoll = setInterval(pollRefreshProgress, 900);

  try{
    const res = await api(API.refresh, {method:'POST'});
    clearInterval(_refreshPoll); _refreshPoll = null;
    updateRefreshUI({
      stage: 'done',
      message: res.message || 'Data NASA berhasil diperbarui dan model siap digunakan.',
      percent: 100, ok: true
    });
    showToast('Data NASA berhasil diperbarui');
    await loadStatus();
  }catch(e){
    clearInterval(_refreshPoll); _refreshPoll = null;
    updateRefreshUI({
      message: 'Pembaruan data tidak berhasil.',
      percent: 0, ok: false, error: e.message
    });
    showToast('Pembaruan data tidak berhasil');
  }finally{
    _refreshRunning = false;
    if(btn) btn.disabled = false;
  }
}

/* ---------- TIC lookup ---------- */
let _ticCache = [];
async function fetchTICs(){
  const ta = document.getElementById('tic-input');
  const out = document.getElementById('tic-results');
  const btn = document.getElementById('tic-fetch-btn');
  if(!ta || !out) return;

  const raw = ta.value.trim();
  if(!raw){
    out.innerHTML = '<div class="alert alert-warn">Masukkan minimal satu ID TIC terlebih dahulu.</div>';
    return;
  }
  const ids = raw.split(/[\s,;]+/).map(s => s.replace(/^TIC[-\s]*/i,'')).filter(Boolean);
  if(!ids.length){
    out.innerHTML = '<div class="alert alert-warn">Format ID TIC tidak valid.</div>';
    return;
  }

  if(btn) btn.disabled = true;
  showLoading('Mencari kandidat pada arsip NASA…');
  try{
    const data = await api(API.lookupTIC, {
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body: JSON.stringify({tic_ids: ids})
    });
    const list = Array.isArray(data) ? data : (pick(data,'results','matches','items','objects') || []);
    const expanded = [];
    list.forEach(item => {
      if(Array.isArray(item.tois) && item.tois.length){
        item.tois.forEach(toi => expanded.push({...item, ...toi, found: true}));
      } else {
        expanded.push(item);
      }
    });
    _ticCache = expanded;
    if(!expanded.length){
      out.innerHTML = '<div class="empty">Tidak ada objek yang ditemukan untuk ID TIC tersebut.</div>';
      return;
    }
    renderTICResults(expanded);
    showToast(expanded.length + ' hasil ditemukan');
  }catch(e){
    out.innerHTML = '<div class="alert alert-error">Pencarian TIC gagal: ' + esc(e.message) + '</div>';
  }finally{
    if(btn) btn.disabled = false;
    hideLoading();
  }
}

function renderTICResults(list){
  const out = document.getElementById('tic-results');
  if(!out) return;
  out.innerHTML = '<div class="table-wrap scroll"><table class="data">' +
    '<thead><tr>' +
      '<th>ID TIC</th>' +
      '<th>TOI</th>' +
      '<th>Status Katalog</th>' +
      '<th class="num">Periode (hari)</th>' +
      '<th class="num">Durasi (jam)</th>' +
      '<th class="num">Kedalaman (ppm)</th>' +
      '<th class="num">Jari-jari (R⊕)</th>' +
      '<th class="right">Aksi</th>' +
    '</tr></thead><tbody>' +
    list.map((item, idx) => {
      const f = item.features || item;
      const tic = pick(item,'tic_id','tid','tic') ?? '—';
      const toi = pick(item,'toi','toi_id','object_id','name') ?? '—';
      const disp = pick(item,'tfopwg_disp','disposition','status');
      const per = pick(f,'pl_orbper','period');
      const dur = pick(f,'pl_trandurh','duration');
      const dep = pick(f,'pl_trandep','depth');
      const rad = pick(f,'pl_rade','radius');
      const ok = item.found !== false && (per !== undefined || dur !== undefined || dep !== undefined || rad !== undefined);
      const errMsg = item.error || item.reason;
      return '<tr>' +
        '<td class="mono">' + esc(tic) + '</td>' +
        '<td class="mono">' + esc(toi) + '</td>' +
        '<td>' + (disp ? '<span class="badge badge-neutral">' + esc(disp) + '</span>' :
          (errMsg ? '<span class="cell-muted">' + esc(errMsg) + '</span>' : '—')) + '</td>' +
        '<td class="num">' + fmtNum(per, 2) + '</td>' +
        '<td class="num">' + fmtNum(dur, 2) + '</td>' +
        '<td class="num">' + fmtNum(dep, 0) + '</td>' +
        '<td class="num">' + fmtNum(rad, 2) + '</td>' +
        '<td class="right"><div class="table-actions">' +
          (ok ? '<button type="button" class="btn btn-accent-3d btn-sm" onclick="closeupTIC(' + idx + ')">3D</button>' +
                '<button type="button" class="btn btn-secondary btn-sm" onclick="fillFromTIC(' + idx + ')">Isi Form</button>' +
                '<button type="button" class="btn btn-primary btn-sm" onclick="analyzeTIC(' + idx + ')">Analisis</button>'
              : '<span class="cell-muted">Tidak tersedia</span>') +
        '</div></td>' +
      '</tr>';
    }).join('') +
  '</tbody></table></div>';
}

function closeupTIC(idx){
  const item = _ticCache[idx];
  if(!item) return;
  const f = item.features || item;
  const tic = pick(item,'tic_id','tid','tic');
  const toi = pick(item,'toi','toi_id','object_id','name');
  openPlanetCloseupModal({
    ...f,
    name: toi ? ('TOI ' + toi) : (tic ? ('TIC ' + tic) : 'Kandidat TOI'),
    object_id: toi ? ('TOI ' + toi) : (tic ? ('TIC ' + tic) : 'Kandidat TOI'),
    tic_id: tic
  });
}

function fillFromTIC(idx){
  const item = _ticCache[idx];
  if(!item) return;
  const f = item.features || item;
  const tic = pick(item,'tic_id','tid','tic');
  const toi = pick(item,'toi','toi_id','object_id','name');

  const setVal = (id, v) => {
    const el = document.getElementById(id);
    if(el) el.value = (v !== undefined && v !== null) ? v : '';
  };
  setVal('in-object_id', toi ? ('TOI ' + toi) : (tic ? ('TIC ' + tic) : ''));
  setVal('in-tic_id', tic || '');
  setVal('in-pl_orbper', pick(f,'pl_orbper','period'));
  setVal('in-pl_trandurh', pick(f,'pl_trandurh','duration'));
  setVal('in-pl_trandep', pick(f,'pl_trandep','depth'));
  setVal('in-pl_rade', pick(f,'pl_rade','radius'));
  setVal('in-pl_insol', pick(f,'pl_insol','insolation'));
  setVal('in-pl_eqt', pick(f,'pl_eqt','eq_temp'));
  setVal('in-st_tmag', pick(f,'st_tmag','tmag'));
  setVal('in-st_dist', pick(f,'st_dist','distance'));
  setVal('in-st_teff', pick(f,'st_teff','teff'));
  setVal('in-st_logg', pick(f,'st_logg','logg'));
  setVal('in-st_rad', pick(f,'st_rad','st_radius'));

  showToast('Parameter diisi ke formulir');
  const form = document.getElementById('manual-form');
  if(form) form.scrollIntoView({behavior:'smooth', block:'start'});
}

async function analyzeTIC(idx){
  fillFromTIC(idx);
  await analyzeManual();
}

/* ---------- History ---------- */
let _historyRows = [];

async function loadHistory(){
  const el = document.getElementById('history-table');
  const badge = document.getElementById('history-count-badge');
  if(!el) return;
  try{
    const data = await api(API.history);
    const rows = Array.isArray(data) ? data : (pick(data,'rows','history','items','records') || []);
    _historyRows = rows;
    if(badge) badge.textContent = fmtNum(rows.length, 0);
    if(!rows.length){
      el.innerHTML = '<div class="empty">Belum ada riwayat analisis.</div>';
      return;
    }
    el.innerHTML = '<div class="table-wrap scroll"><table class="data">' +
      '<thead><tr>' +
        '<th>Waktu</th>' +
        '<th>Objek</th>' +
        '<th>Hasil</th>' +
        '<th class="num">Probabilitas Planet</th>' +
        '<th class="num">Periode (hari)</th>' +
        '<th class="num">Jari-jari (R⊕)</th>' +
        '<th class="right">Visual &amp; Laporan</th>' +
      '</tr></thead><tbody>' +
      rows.slice(0, 50).map((r, rIdx) => {
        const ts = pick(r,'timestamp','analyzed_at','created_at','time');
        const id = pick(r,'identifier','object_id','tic_id','toi','name') || '—';
        const pred = pick(r,'prediction','label','classification');
        const prob = pick(r,'prob_planet_like','probability_planet','planet_probability','probability');
        const per = pick(r,'pl_orbper','period');
        const rad = pick(r,'pl_rade','radius');
        const repId = pick(r,'report_id','id');
        return '<tr>' +
          '<td class="mono small muted">' + esc(ts ? fmtDateTime(ts) : '—') + '</td>' +
          '<td class="mono">' + esc(id) + '</td>' +
          '<td>' + renderPredBadge(pred) + '</td>' +
          '<td class="num">' + (prob !== undefined && prob !== null ? fmtPct(prob, 1) : '—') + '</td>' +
          '<td class="num">' + fmtNum(per, 2) + '</td>' +
          '<td class="num">' + fmtNum(rad, 2) + '</td>' +
          '<td class="right"><div class="table-actions">' +
            '<button type="button" class="btn btn-accent-3d btn-sm" onclick="openHistoryCloseup(' + rIdx + ')">3D</button>' +
            '<button type="button" class="btn btn-secondary btn-sm" onclick="openShareFromHistory(' + rIdx + ')">Bagikan</button>' +
            (repId ? '<a class="btn btn-ghost btn-sm" href="' + API.downloadReport + '?report_id=' + encodeURIComponent(repId) + '" download>JSON</a>' : '') +
          '</div></td>' +
        '</tr>';
      }).join('') +
    '</tbody></table></div>';
  }catch(e){
    el.innerHTML = '<div class="empty">Gagal memuat riwayat: ' + esc(e.message) + '</div>';
  }
}

function openHistoryCloseup(idx){
  const r = _historyRows[idx];
  if(!r) return;
  openPlanetCloseupModal({
    ...r,
    name: r.identifier || r.tic_id || 'Objek Riwayat',
    object_id: r.identifier || r.tic_id || 'Objek Riwayat'
  });
}

async function clearHistory(){
  if(!confirm('Hapus semua riwayat analisis?')) return;
  showLoading('Menghapus riwayat…');
  try{
    await api(API.historyClear, {
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body: JSON.stringify({confirm: 'yes'})
    });
    showToast('Riwayat dibersihkan');
    await loadHistory();
  }catch(e){
    showToast('Gagal menghapus riwayat: ' + e.message);
  }finally{
    hideLoading();
  }
}

/* ---------- Manual analysis ---------- */
async function analyzeManual(){
  const form = document.getElementById('manual-form');
  if(!form) return;

  const payload = {};
  const fields = [
    'object_id','tic_id',
    'pl_orbper','pl_trandurh','pl_trandep','pl_rade','pl_insol','pl_eqt',
    'st_tmag','st_dist','st_teff','st_logg','st_rad'
  ];
  fields.forEach(name => {
    const el = document.getElementById('in-' + name);
    if(!el) return;
    const v = el.value.trim();
    if(v === ''){ payload[name] = null; return; }
    if(name === 'object_id' || name === 'tic_id'){
      payload[name] = v;
    } else {
      const n = Number(v);
      payload[name] = isFinite(n) ? n : v;
    }
  });
  const thEl = document.getElementById('in-threshold');
  const th = thEl ? Number(thEl.value) : 0.60;
  payload.confidence_threshold = isFinite(th) ? th : 0.60;
  payload.threshold = payload.confidence_threshold;

  showLoading('Menganalisis objek…');
  try{
    const report = await api(API.predict, {
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body: JSON.stringify(payload)
    });
    renderReport(report);
    showToast('Analisis selesai');
    loadHistory();
  }catch(e){
    const panel = document.getElementById('result-panel');
    if(panel){
      panel.innerHTML = '<div class="alert alert-error">Analisis gagal: ' + esc(e.message) + '</div>';
      panel.scrollIntoView({behavior:'smooth', block:'start'});
    }
  }finally{
    hideLoading();
  }
}

function resetManualForm(){
  const form = document.getElementById('manual-form');
  if(!form) return;
  form.reset();
  const th = document.getElementById('in-threshold');
  if(th) th.value = '0.60';
  showToast('Formulir diatur ulang');
}

/* ---------- Tampilkan laporan klasifikasi dan visualisasi 3D ---------- */
function renderPredBadge(pred){
  if(!pred) return '<span class="badge badge-neutral">—</span>';
  const s = String(pred).toLowerCase();
  if(s.indexOf('planet_like') !== -1 || s === 'planet' || s === 'confirmed' || s.indexOf('mirip planet') !== -1){
    return '<span class="badge badge-planet">Kandidat Mirip Planet</span>';
  }
  if(s.indexOf('false') !== -1 || s.indexOf('positif palsu') !== -1 || s === 'fp'){
    return '<span class="badge badge-fp">Mirip Positif Palsu</span>';
  }
  if(s.indexOf('review') !== -1 || s.indexOf('tinjau') !== -1 || s === 'uncertain'){
    return '<span class="badge badge-review">Perlu Ditinjau</span>';
  }
  return '<span class="badge badge-neutral">' + esc(pred) + '</span>';
}


function setReport3DMode(mode, btn){
  if(btn){
    btn.parentElement.querySelectorAll('.cam-pill').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  }
  if(reportEngine) reportEngine.setCameraMode(mode);
}

function toggleJSON(){
  const p = document.getElementById('json-panel');
  if(p) p.classList.toggle('hidden');
}

function copyJSON(){
  const p = document.getElementById('json-panel');
  if(!p) return;
  navigator.clipboard.writeText(p.textContent)
    .then(() => showToast('Data JSON berhasil disalin ke papan klip.'))
    .catch(() => showToast('Data JSON gagal disalin.'));
}

/* ---------- CSV upload ---------- */
function updateCSVFileInfo(){
  const inp = document.getElementById('csv-file');
  const info = document.getElementById('csv-file-info');
  const prev = document.getElementById('csv-preview');
  if(!inp || !info) return;
  const f = inp.files && inp.files[0];
  if(!f){
    info.classList.remove('show');
    info.textContent = '';
    if(prev) prev.innerHTML = '';
    return;
  }
  const kb = Math.max(1, Math.round(f.size / 1024));
  info.textContent = f.name + ' · ' + fmtNum(kb, 0) + ' KB';
  info.classList.add('show');

  const reader = new FileReader();
  reader.onload = ev => {
    const text = String(ev.target?.result || '');
    const lines = text.split(/\r?\n/).filter(l => l.trim().length > 0).slice(0, 6);
    if(lines.length < 2 || !prev) return;
    const headers = lines[0].split(',').map(h => h.trim());
    const rows = lines.slice(1).map(l => l.split(','));
    prev.innerHTML =
      '<div class="small muted" style="margin-bottom:8px">Pratinjau (' + rows.length + ' baris pertama)</div>' +
      '<div class="table-wrap scroll"><table class="data">' +
        '<thead><tr>' + headers.map(h => '<th>' + esc(h) + '</th>').join('') + '</tr></thead>' +
        '<tbody>' + rows.map(r =>
          '<tr>' + headers.map((_, i) => '<td class="mono small">' + esc((r[i] || '').trim()) + '</td>').join('') + '</tr>'
        ).join('') + '</tbody>' +
      '</table></div>';
  };
  reader.readAsText(f);
}

async function uploadCSV(){
  const inp = document.getElementById('csv-file');
  const out = document.getElementById('csv-result');
  const dl = document.getElementById('csv-download');
  if(!inp || !inp.files || !inp.files[0]){
    showToast('Pilih berkas CSV terlebih dahulu.');
    return;
  }
  const fd = new FormData();
  fd.append('file', inp.files[0]);

  showLoading('Memproses berkas CSV…');
  try{
    const res = await api(API.predictCSV, {method:'POST', body: fd});
    const rows = Array.isArray(res) ? res : (pick(res,'preview','results','rows','predictions') || []);
    const downloadUrl = pick(res,'download_url');
    if(dl){
      if(downloadUrl){ dl.href = downloadUrl; dl.classList.remove('hidden'); }
      else { dl.classList.add('hidden'); }
    }
    if(out){
      if(!rows.length){
        out.innerHTML = '<div class="empty">Tidak ada hasil dari berkas CSV tersebut.</div>';
      } else {
        out.innerHTML =
          '<div class="alert alert-success">' + fmtNum(res.n_processed || rows.length, 0) + ' objek berhasil dianalisis.</div>' +
          '<div class="table-wrap scroll"><table class="data">' +
            '<thead><tr>' +
              '<th>Objek</th>' +
              '<th>Hasil</th>' +
              '<th class="num">Probabilitas Planet</th>' +
            '</tr></thead><tbody>' +
            rows.slice(0, 100).map(r => {
              const id = pick(r,'identifier','object_id','tic_id','toi','name') || '—';
              const pred = pick(r,'prediction','label','classification');
              const prob = pick(r,'probability_planet_like','probability_planet','planet_probability','probability');
              return '<tr>' +
                '<td class="mono">' + esc(id) + '</td>' +
                '<td>' + renderPredBadge(pred) + '</td>' +
                '<td class="num">' + (prob !== undefined && prob !== null ? fmtPct(prob, 1) : '—') + '</td>' +
              '</tr>';
            }).join('') +
          '</tbody></table></div>';
      }
    }
    showToast('Berkas CSV selesai dianalisis.');
    loadHistory();
  }catch(e){
    if(out) out.innerHTML = '<div class="alert alert-error">Gagal memproses CSV: ' + esc(e.message) + '</div>';
  }finally{
    hideLoading();
  }
}

/* ---------- Drag & drop CSV ---------- */
(function initCSVDrop(){
  const drop = document.getElementById('csv-drop');
  const inp = document.getElementById('csv-file');
  if(!drop || !inp) return;
  ['dragenter','dragover'].forEach(ev => drop.addEventListener(ev, e => {
    e.preventDefault(); e.stopPropagation(); drop.classList.add('dragover');
  }));
  ['dragleave','drop'].forEach(ev => drop.addEventListener(ev, e => {
    e.preventDefault(); e.stopPropagation(); drop.classList.remove('dragover');
  }));
  drop.addEventListener('drop', e => {
    const files = e.dataTransfer && e.dataTransfer.files;
    if(files && files.length){ inp.files = files; updateCSVFileInfo(); }
  });
})();

/* ---------- Init ---------- */
document.addEventListener('keydown', e => {
  if(e.key === 'Escape'){
    closeQRScannerModal();
    closeSharePlanetModal();
    closePlanetCloseupModal();
    closeRefreshModal();
  }
  if(e.key === 'Enter' && e.target && e.target.classList && e.target.classList.contains('nav-item')){
    e.target.click();
  }
});


function dismissSplash(){
  const splash = document.getElementById('splash-screen');
  if(!splash || splash.classList.contains('is-hidden')) return;
  splash.classList.add('is-hidden');
  setTimeout(() => { splash.style.display = 'none'; }, 550);
}


/* =========================================================
   QR SCANNER FOR TIC ID SEARCH
   ========================================================= */
let _qrScanner = null;
let _qrRunning = false;
let _qrCurrentMode = 'camera';
let _qrCameras = [];
let _qrLastDecoded = '';
let _qrLastDecodedAt = 0;
let _lastReportSharePayload = null;

function setQRStatus(msg, state){
  const el = document.getElementById('qr-scan-status');
  if(!el) return;
  el.textContent = msg;
  el.className = 'qr-scan-status' + (state ? (' ' + state) : '');
}

function extractTicIdsFromQrText(rawText){
  const text = String(rawText || '').trim();
  if(!text) return {ticIds: [], shareId: null, raw: text};

  const found = [];
  const pushClean = (val) => {
    const cleaned = String(val || '').trim().toUpperCase().replace(/^TIC[\s:-]*/i, '').replace(/\.0$/, '');
    if(/^\d{5,12}$/.test(cleaned)){
      const norm = cleaned.replace(/^0+/, '') || '0';
      if(found.indexOf(norm) === -1) found.push(norm);
    }
  };

  let shareId = null;

  // 1. Check URL format (including our /share/<id>?tic=...)
  if(/^https?:\/\//i.test(text) || text.startsWith('/share/')){
    try{
      const url = new URL(text, window.location.origin);
      const qTic = url.searchParams.get('tic') || url.searchParams.get('tic_id') || url.searchParams.get('tid');
      if(qTic){
        qTic.split(/[\s,;]+/).forEach(pushClean);
      }
      const mShare = url.pathname.match(/\/share\/([0-9a-zA-Z_-]{6,40})/);
      if(mShare) shareId = mShare[1];
    }catch(_){}
  }

  // 2. Check JSON format
  if(text.startsWith('{') || text.startsWith('[')){
    try{
      const obj = JSON.parse(text);
      const collect = (node) => {
        if(!node) return;
        if(Array.isArray(node)){ node.forEach(collect); return; }
        if(typeof node === 'object'){
          ['tic_id','tid','tic','TIC','TIC_ID'].forEach(k => {
            if(node[k] !== undefined && node[k] !== null) pushClean(node[k]);
          });
          if(Array.isArray(node.tic_ids)) node.tic_ids.forEach(pushClean);
          if(node.share_id && !shareId) shareId = String(node.share_id);
        } else {
          pushClean(node);
        }
      };
      collect(obj);
    }catch(_){}
  }

  // 3. Explicit TIC prefix matches: "TIC 261136712", "TIC-261136712", "TIC:261136712"
  const prefixRe = /\bTIC[\s:_-]*(\d{5,12})\b/gi;
  let m;
  while((m = prefixRe.exec(text)) !== null){
    pushClean(m[1]);
  }

  // 4. Plain numeric tokens if nothing matched yet (excluding URLs without tic param)
  if(!found.length && !/^https?:\/\//i.test(text)){
    const numRe = /\b(\d{5,12})\b/g;
    while((m = numRe.exec(text)) !== null){
      pushClean(m[1]);
    }
  }

  return {ticIds: found, shareId, raw: text};
}

async function handleQRDecoded(decodedText){
  const now = Date.now();
  if(decodedText === _qrLastDecoded && (now - _qrLastDecodedAt) < 2500){
    return;
  }
  _qrLastDecoded = decodedText;
  _qrLastDecodedAt = now;

  const parsed = extractTicIdsFromQrText(decodedText);

  // If QR points to a shared planet link without explicit ?tic=, resolve via API
  if(!parsed.ticIds.length && parsed.shareId){
    setQRStatus('QR tautan planet terdeteksi (/share/' + parsed.shareId + '). Mengambil data TIC…', 'ok');
    try{
      const res = await api(API.share + '/' + encodeURIComponent(parsed.shareId));
      const sh = res.share;
      if(sh && sh.tic_id){
        parsed.ticIds.push(String(sh.tic_id));
      } else if(sh){
        await closeQRScannerModal();
        openPlanetCloseupModal({...sh, _isSharedView: true});
        showToast('Membuka planet dari kode QR yang dipindai.');
        return;
      }
    }catch(_){}
  }

  if(!parsed.ticIds.length){
    setQRStatus('QR terbaca ("' + decodedText.slice(0, 80) + '"), tetapi tidak ditemukan angka TIC ID yang valid (5–12 digit).', 'err');
    return;
  }

  setQRStatus('TIC ID terdeteksi: ' + parsed.ticIds.join(', '), 'ok');

  const ta = document.getElementById('tic-input');
  if(ta){
    const existing = ta.value.trim();
    const existingIds = existing ? existing.split(/[\s,;]+/).map(s => s.replace(/^TIC[-\s]*/i, '')).filter(Boolean) : [];
    const merged = [...parsed.ticIds];
    existingIds.forEach(id => {
      if(merged.indexOf(id) === -1) merged.push(id);
    });
    ta.value = parsed.ticIds.join('\n');
    ta.focus();
  }

  const autoSearch = document.getElementById('qr-auto-search')?.checked !== false;
  await closeQRScannerModal();
  switchPage('analysis');
  if(typeof switchInputMethod==='function') switchInputMethod('tic');
  showToast('Kode QR terbaca. Nomor TIC: ' + parsed.ticIds.join(', '));

  if(autoSearch){
    setTimeout(() => fetchTICs(), 180);
  }
}

async function openQRScannerModal(){
  const modal = document.getElementById('qr-scanner-modal');
  if(!modal) return;
  modal.classList.add('show');
  modal.setAttribute('aria-hidden', 'false');
  _qrLastDecoded = '';
  switchQRMode('camera');
}

async function closeQRScannerModal(){
  await stopQRCamera();
  const modal = document.getElementById('qr-scanner-modal');
  if(!modal) return;
  modal.classList.remove('show');
  modal.setAttribute('aria-hidden', 'true');
}

function switchQRMode(mode){
  _qrCurrentMode = mode;
  const camPane = document.getElementById('qr-camera-pane');
  const filePane = document.getElementById('qr-file-pane');
  const tabCam = document.getElementById('qr-tab-camera');
  const tabFile = document.getElementById('qr-tab-file');

  if(mode === 'camera'){
    if(camPane) camPane.classList.remove('hidden');
    if(filePane) filePane.classList.add('hidden');
    if(tabCam){ tabCam.className = 'btn btn-primary btn-sm'; }
    if(tabFile){ tabFile.className = 'btn btn-secondary btn-sm'; }
    populateQRCamerasAndStart();
  } else {
    stopQRCamera();
    if(camPane) camPane.classList.add('hidden');
    if(filePane) filePane.classList.remove('hidden');
    if(tabCam){ tabCam.className = 'btn btn-secondary btn-sm'; }
    if(tabFile){ tabFile.className = 'btn btn-primary btn-sm'; }
    setQRStatus('Pilih file gambar QR (PNG/JPG) untuk mendeteksi TIC ID.', '');
  }
}

async function populateQRCamerasAndStart(){
  if(typeof window.Html5Qrcode === 'undefined'){
    setQRStatus('Pustaka pemindai QR belum termuat (periksa koneksi internet). Anda tetap dapat mengetik TIC ID secara manual.', 'err');
    return;
  }
  const sel = document.getElementById('qr-camera-select');
  setQRStatus('Meminta izin akses kamera…', '');
  try{
    const devices = await Html5Qrcode.getCameras();
    _qrCameras = devices || [];
    if(sel){
      if(_qrCameras.length){
        sel.innerHTML = _qrCameras.map((d, idx) =>
          '<option value="' + esc(d.id) + '">' + esc(d.label || ('Kamera ' + (idx + 1))) + '</option>'
        ).join('');
        // Prefer back/environment camera when available
        const rear = _qrCameras.find(d => /back|rear|environment/i.test(d.label || ''));
        if(rear) sel.value = rear.id;
      } else {
        sel.innerHTML = '<option value="">Tidak ada kamera terdeteksi</option>';
      }
    }
    if(!_qrCameras.length){
      setQRStatus('Kamera tidak ditemukan. Gunakan tab "Unggah Gambar QR" untuk memindai dari file gambar.', 'err');
      return;
    }
    await startQRCamera();
  }catch(err){
    const msg = String(err && err.message ? err.message : err);
    setQRStatus('Akses kamera ditolak atau tidak tersedia (' + msg + '). Gunakan tab "Unggah Gambar QR" atau izinkan kamera pada browser.', 'err');
  }
}

async function startQRCamera(){
  if(typeof window.Html5Qrcode === 'undefined') return;
  if(_qrRunning) await stopQRCamera();

  const sel = document.getElementById('qr-camera-select');
  const cameraId = sel && sel.value ? sel.value : {facingMode: 'environment'};

  try{
    if(!_qrScanner){
      _qrScanner = new Html5Qrcode('qr-reader');
    }
    setQRStatus('Kamera aktif. Arahkan kode QR TIC ke dalam kotak bidik…', '');
    await _qrScanner.start(
      cameraId,
      {fps: 10, qrbox: {width: 230, height: 230}, aspectRatio: 1.333},
      (decodedText) => { handleQRDecoded(decodedText); },
      () => {}
    );
    _qrRunning = true;
  }catch(err){
    _qrRunning = false;
    setQRStatus('Gagal memulai kamera: ' + (err?.message || err) + '. Coba pilih kamera lain atau unggah gambar QR.', 'err');
  }
}

async function restartQRCamera(){
  if(_qrCurrentMode !== 'camera') return;
  await startQRCamera();
}

async function stopQRCamera(){
  if(_qrScanner && _qrRunning){
    try{
      await _qrScanner.stop();
    }catch(_){}
    _qrRunning = false;
  }
}

async function scanQRFromFile(file){
  if(!file) return;
  setQRStatus('Membaca kode QR dari gambar "' + file.name + '"…', '');

  // Try Html5Qrcode.scanFile first
  if(typeof window.Html5Qrcode !== 'undefined'){
    try{
      if(!_qrScanner) _qrScanner = new Html5Qrcode('qr-reader');
      if(_qrRunning) await stopQRCamera();
      const decoded = await _qrScanner.scanFile(file, false);
      await handleQRDecoded(decoded);
      return;
    }catch(_){
      // Fall through to native BarcodeDetector if available
    }
  }

  // Fallback: native browser BarcodeDetector API
  if('BarcodeDetector' in window){
    try{
      const detector = new window.BarcodeDetector({formats: ['qr_code']});
      const bmp = await createImageBitmap(file);
      const codes = await detector.detect(bmp);
      if(codes && codes.length && codes[0].rawValue){
        await handleQRDecoded(codes[0].rawValue);
        return;
      }
    }catch(_){}
  }

  setQRStatus('Kode QR tidak terbaca dari gambar tersebut. Pastikan gambar tajam, cukup kontras, dan tidak terpotong.', 'err');
  const inp = document.getElementById('qr-image-input');
  if(inp) inp.value = '';
}

(function initQRFileDrop(){
  const drop = document.getElementById('qr-file-drop');
  if(!drop) return;
  ['dragenter','dragover'].forEach(ev => drop.addEventListener(ev, e => {
    e.preventDefault(); e.stopPropagation(); drop.classList.add('dragover');
  }));
  ['dragleave','drop'].forEach(ev => drop.addEventListener(ev, e => {
    e.preventDefault(); e.stopPropagation(); drop.classList.remove('dragover');
  }));
  drop.addEventListener('drop', e => {
    const files = e.dataTransfer && e.dataTransfer.files;
    if(files && files.length){ scanQRFromFile(files[0]); }
  });
})();

/* =========================================================
   SHARE PLANET FROM HISTORY / REPORT / 3D CLOSE-UP
   ========================================================= */
let _activeSharePlanet = null;
let _activeShareRecord = null;
let _activeShareUrl = '';

function openShareFromHistory(idx){
  const r = _historyRows[idx];
  if(!r) return;
  openSharePlanetModal({
    ...r,
    name: r.identifier || (r.tic_id ? ('TIC ' + r.tic_id) : 'Objek Riwayat'),
    identifier: r.identifier || (r.tic_id ? ('TIC ' + r.tic_id) : 'Objek Riwayat'),
    source: r.source || 'history'
  });
}

function openShareFromReport(){
  openSharePlanetModal(_lastReportSharePayload || currentCloseupPlanet);
}

function buildShareSummaryText(){
  const p = _activeShareRecord || _activeSharePlanet || {};
  const phys = classifyExoplanetPhysics(p);
  const name = p.identifier || p.name || 'Kandidat Eksoplanet';
  const lines = ['[Eksoplanet · Catatan Riset NASA TESS]'];
  lines.push('Objek: ' + name + (p.tic_id ? (' (TIC ' + p.tic_id + ')') : ''));
  if(p.prediction){
    const predText = String(p.prediction).toLowerCase().includes('planet')
      ? 'Kandidat Mirip Planet'
      : (String(p.prediction).toLowerCase().includes('false') ? 'Mirip Positif Palsu' : 'Perlu Ditinjau');
    const probPart = (p.prob_planet_like !== undefined && p.prob_planet_like !== null && isFinite(Number(p.prob_planet_like)))
      ? (' (' + fmtPct(p.prob_planet_like, 1) + ')') : '';
    lines.push('Klasifikasi ML: ' + predText + probPart);
  }
  lines.push('Tipe Fisik: ' + phys.planetType + ' · ' + phys.thermalZone);
  lines.push('Parameter: R=' + fmtNum(phys.rade, 2) + ' R⊕ | Teq=' + fmtNum(phys.eqt, 0) + ' K | P=' + fmtNum(phys.orbper, 2) + ' hari | Depth=' + fmtNum(phys.displayDepthPpm, 0) + ' ppm');
  if(p.note) lines.push('Catatan: "' + p.note + '"');
  if(_activeShareUrl) lines.push('Lihat 3D Interaktif: ' + _activeShareUrl);
  return lines.join('\n');
}

function renderShareModalUI(){
  const p = _activeShareRecord || _activeSharePlanet || {};
  const phys = classifyExoplanetPhysics(p);
  const name = p.identifier || p.name || 'Kandidat Eksoplanet';

  const titleEl = document.getElementById('share-modal-title');
  if(titleEl) titleEl.textContent = 'Bagikan · ' + name;

  const sumEl = document.getElementById('share-planet-summary');
  if(sumEl){
    const probHtml = (p.prob_planet_like !== undefined && p.prob_planet_like !== null && isFinite(Number(p.prob_planet_like)))
      ? ('<div class="kv"><span>Probabilitas Planet (RF)</span><span>' + fmtPct(p.prob_planet_like, 1) + '</span></div>') : '';
    sumEl.innerHTML =
      '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:10px;">' +
        '<div>' +
          '<div class="section-eyebrow" style="margin-bottom:2px;">' + (p.tic_id ? ('TIC ' + esc(p.tic_id)) : 'KANDIDAT EKSOPLANET') + '</div>' +
          '<div style="font-family:var(--font-serif);font-size:21px;color:#2b2730;line-height:1.15;">' + esc(name) + '</div>' +
        '</div>' +
        (p.prediction ? renderPredBadge(p.prediction) : '<span class="badge badge-neutral">' + esc(phys.planetType) + '</span>') +
      '</div>' +
      probHtml +
      '<div class="kv"><span>Klasifikasi Fisik</span><span>' + esc(phys.planetType) + '</span></div>' +
      '<div class="kv"><span>Rezim Termal</span><span>' + esc(phys.thermalZone) + '</span></div>' +
      '<div class="kv"><span>Jari-jari / Suhu / Periode</span><span>' + fmtNum(phys.rade, 2) + ' R⊕ · ' + fmtNum(phys.eqt, 0) + ' K · ' + fmtNum(phys.orbper, 2) + ' h</span></div>' +
      '<div class="kv"><span>Kedalaman Transit</span><span>' + fmtNum(phys.displayDepthPpm, 0) + ' ppm</span></div>';
  }

  const urlInp = document.getElementById('share-url-input');
  if(urlInp) urlInp.value = _activeShareUrl || 'Membuat tautan…';

  // Update social share links
  const text = buildShareSummaryText();
  const encText = encodeURIComponent(text);
  const encUrl = encodeURIComponent(_activeShareUrl || window.location.href);
  const encSubj = encodeURIComponent('Eksoplanet ' + name + ' · Visualisasi 3D & Klasifikasi');

  const wa = document.getElementById('share-wa-link');
  const tg = document.getElementById('share-tg-link');
  const xl = document.getElementById('share-x-link');
  const ml = document.getElementById('share-mail-link');
  if(wa) wa.href = 'https://wa.me/?text=' + encText;
  if(tg) tg.href = 'https://t.me/share/url?url=' + encUrl + '&text=' + encodeURIComponent('Lihat eksoplanet ' + name + ' dalam 3D!');
  if(xl) xl.href = 'https://twitter.com/intent/tweet?text=' + encodeURIComponent('Eksplorasi eksoplanet ' + name + ' (' + phys.planetType + ') secara 3D:') + '&url=' + encUrl;
  if(ml) ml.href = 'mailto:?subject=' + encSubj + '&body=' + encText;

  const nativeBtn = document.getElementById('share-native-btn');
  if(nativeBtn){
    nativeBtn.style.display = navigator.share ? '' : 'none';
  }

  // Generate QR code encoding the shareable URL (which includes ?tic=... for Pindai QR TIC compatibility)
  const qrBox = document.getElementById('share-qr-container');
  const qrCap = document.getElementById('share-qr-caption');
  if(qrBox){
    qrBox.innerHTML = '';
    const qrPayload = _activeShareUrl || (p.tic_id ? ('TIC ' + p.tic_id) : window.location.href);
    if(typeof window.QRCode !== 'undefined'){
      try{
        new window.QRCode(qrBox, {
          text: qrPayload,
          width: 154,
          height: 154,
          colorDark: '#29262d',
          colorLight: '#ffffff',
          correctLevel: window.QRCode.CorrectLevel.M
        });
      }catch(_){
        qrBox.innerHTML = '<span class="mono small muted">QR tidak tersedia</span>';
      }
    } else {
      qrBox.innerHTML = '<span class="mono small muted">QR memerlukan koneksi CDN</span>';
    }
  }
  if(qrCap){
    qrCap.textContent = p.tic_id
      ? ('QR memuat tautan 3D & TIC ' + p.tic_id + ' (dapat dipindai langsung lewat Pindai QR TIC).')
      : 'Pindai kode QR ini untuk membuka visualisasi planet dalam tampilan dekat 3D.';
  }
}

async function createOrUpdateShareLink(noteText){
  if(!_activeSharePlanet) return;
  const payload = {
    ..._activeSharePlanet,
    share_id: _activeShareRecord ? _activeShareRecord.share_id : undefined,
    note: noteText !== undefined ? noteText : (document.getElementById('share-note-input')?.value || '').trim()
  };
  try{
    const res = await api(API.share, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(payload)
    });
    _activeShareRecord = res.planet || {...payload, share_id: res.share_id};
    _activeShareUrl = res.share_url || (window.location.origin + res.share_path);
    renderShareModalUI();
  }catch(e){
    showToast('Gagal membuat tautan: ' + e.message);
  }
}

async function openSharePlanetModal(planetObj){
  _activeSharePlanet = {...(planetObj || currentCloseupPlanet || EXOPLANET_SPECIMENS.trappist1e)};
  _activeShareRecord = null;
  _activeShareUrl = '';

  const noteInp = document.getElementById('share-note-input');
  if(noteInp) noteInp.value = _activeSharePlanet.note || '';

  const modal = document.getElementById('share-planet-modal');
  if(!modal) return;
  modal.classList.add('show');
  modal.setAttribute('aria-hidden', 'false');

  renderShareModalUI();
  await createOrUpdateShareLink(noteInp ? noteInp.value.trim() : '');
}

function closeSharePlanetModal(){
  const modal = document.getElementById('share-planet-modal');
  if(!modal) return;
  modal.classList.remove('show');
  modal.setAttribute('aria-hidden', 'true');
}

async function regenerateShareWithNote(){
  const btn = document.getElementById('share-save-note-btn');
  if(btn) btn.disabled = true;
  try{
    const note = (document.getElementById('share-note-input')?.value || '').trim();
    await createOrUpdateShareLink(note);
    showToast('Catatan & tautan berbagi diperbarui');
  }finally{
    if(btn) btn.disabled = false;
  }
}

function copyShareLink(){
  if(!_activeShareUrl) return;
  navigator.clipboard.writeText(_activeShareUrl)
    .then(() => showToast('Tautan planet disalin ke papan klip'))
    .catch(() => {
      const inp = document.getElementById('share-url-input');
      if(inp){ inp.select(); document.execCommand('copy'); showToast('Tautan disalin'); }
    });
}

function copyShareSummaryText(){
  const txt = buildShareSummaryText();
  navigator.clipboard.writeText(txt)
    .then(() => showToast('Ringkasan planet disalin'))
    .catch(() => showToast('Gagal menyalin ringkasan'));
}

async function triggerNativeShare(){
  if(!navigator.share) return;
  const p = _activeShareRecord || _activeSharePlanet || {};
  try{
    await navigator.share({
      title: (p.identifier || p.name || 'Eksoplanet') + ' · Eksoplanet 3D',
      text: buildShareSummaryText(),
      url: _activeShareUrl || window.location.href
    });
  }catch(_){}
}

function downloadShareQRPNG(){
  const box = document.getElementById('share-qr-container');
  if(!box) return;
  const canvas = box.querySelector('canvas');
  const img = box.querySelector('img');
  let dataUrl = '';
  if(canvas){
    dataUrl = canvas.toDataURL('image/png');
  } else if(img && img.src){
    dataUrl = img.src;
  }
  if(!dataUrl){
    showToast('Kode QR belum tersedia.');
    return;
  }
  const p = _activeShareRecord || _activeSharePlanet || {};
  const safeName = String(p.tic_id || p.identifier || 'planet').replace(/[^a-zA-Z0-9_-]+/g, '_');
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = 'qr_eksoplanet_' + safeName + '.png';
  a.click();
  showToast('Kode QR berhasil diunduh.');
}

function downloadShareCardPNG(){
  const p = _activeShareRecord || _activeSharePlanet || {};
  const phys = classifyExoplanetPhysics(p);
  const name = p.identifier || p.name || 'Kandidat Eksoplanet';

  const W = 1080, H = 620;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d');

  // Archival paper background
  ctx.fillStyle = '#e9e5dc';
  ctx.fillRect(0, 0, W, H);

  // Subtle engineering grid
  ctx.strokeStyle = 'rgba(48, 42, 51, 0.05)';
  ctx.lineWidth = 1;
  for(let gx = 0; gx < W; gx += 28){ ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke(); }
  for(let gy = 0; gy < H; gy += 28){ ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke(); }

  // Outer card border & top accent
  ctx.fillStyle = '#f8f5ed';
  ctx.fillRect(28, 28, W - 56, H - 56);
  ctx.strokeStyle = '#29262d';
  ctx.lineWidth = 2;
  ctx.strokeRect(28, 28, W - 56, H - 56);
  ctx.fillStyle = '#29262d';
  ctx.fillRect(28, 28, W - 56, 52);

  // Header bar text
  ctx.fillStyle = '#c4d36c';
  ctx.font = '600 13px "IBM Plex Mono", monospace';
  ctx.fillText('EKSOPLANET · CATATAN RISET & OBSERVATORIUM 3D', 50, 59);
  ctx.fillStyle = '#d4ccd4';
  ctx.textAlign = 'right';
  ctx.fillText(p.tic_id ? ('NASA TESS · TIC ' + p.tic_id) : 'NASA TESS / TOI ARCHIVE', W - 50, 59);
  ctx.textAlign = 'left';

  // Left dark planet plate
  const px = 54, py = 104, pw = 340, ph = 340;
  ctx.fillStyle = '#18161c';
  ctx.fillRect(px, py, pw, ph);
  ctx.strokeStyle = 'rgba(42,37,45,0.45)';
  ctx.strokeRect(px, py, pw, ph);

  // Stars in plate
  ctx.fillStyle = 'rgba(245,241,232,0.55)';
  for(let i = 0; i < 42; i++){
    const sx = px + 14 + ((i * 73) % (pw - 28));
    const sy = py + 14 + ((i * 131) % (ph - 28));
    ctx.fillRect(sx, sy, (i % 3 === 0) ? 2 : 1, (i % 3 === 0) ? 2 : 1);
  }

  // Stylized planet sphere inside plate
  const cx = px + pw / 2, cy = py + ph / 2, r = 104;
  const hexAtm = '#' + phys.atmosColor.toString(16).padStart(6, '0');
  const glow = ctx.createRadialGradient(cx, cy, r * 0.85, cx, cy, r * 1.32);
  glow.addColorStop(0, hexAtm + 'aa');
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(cx, cy, r * 1.32, 0, Math.PI * 2); ctx.fill();

  const bodyGrad = ctx.createRadialGradient(cx - r * 0.35, cy - r * 0.32, r * 0.12, cx, cy, r);
  const styleColors = {
    lava: ['#ff8a47', '#782616', '#1e1010'],
    arid: ['#e8b074', '#9e5d38', '#331c13'],
    ice: ['#e8f6ff', '#8abbd8', '#2a4259'],
    subneptune: ['#82e2e8', '#368aa8', '#152d42'],
    icegiant: ['#7aa4f0', '#355fb8', '#15244a'],
    hotjupiter: ['#ffb066', '#c4522d', '#3a1610'],
    gasgiant: ['#edd0a4', '#b08256', '#3d2a1b'],
    temperate: ['#75c48e', '#2d6fa8', '#122640']
  };
  const pal = styleColors[phys.surfaceStyle] || styleColors.temperate;
  bodyGrad.addColorStop(0, pal[0]);
  bodyGrad.addColorStop(0.55, pal[1]);
  bodyGrad.addColorStop(1, pal[2]);
  ctx.fillStyle = bodyGrad;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();

  if(phys.hasRings){
    ctx.strokeStyle = 'rgba(226, 206, 170, 0.65)';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.ellipse(cx, cy, r * 1.55, r * 0.34, -0.25, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Reticle corners
  ctx.strokeStyle = '#c4d36c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(px + 14, py + 28); ctx.lineTo(px + 14, py + 14); ctx.lineTo(px + 28, py + 14);
  ctx.moveTo(px + pw - 14, py + ph - 28); ctx.lineTo(px + pw - 14, py + ph - 14); ctx.lineTo(px + pw - 28, py + ph - 14);
  ctx.stroke();

  // Right side details
  const rx = 424;
  ctx.fillStyle = '#8b818a';
  ctx.font = '600 12px "IBM Plex Mono", monospace';
  ctx.fillText(phys.thermalZone.toUpperCase(), rx, 122);

  ctx.fillStyle = '#29262d';
  ctx.font = '400 38px Georgia, serif';
  ctx.fillText(name.slice(0, 28), rx, 166);

  // Prediction badge box
  const predTxt = p.prediction
    ? (String(p.prediction).toLowerCase().includes('planet') ? 'KANDIDAT MIRIP PLANET'
      : (String(p.prediction).toLowerCase().includes('false') ? 'MIRIP POSITIF PALSU' : 'PERLU DITINJAU'))
    : phys.planetType.toUpperCase();
  const probStr = (p.prob_planet_like !== undefined && p.prob_planet_like !== null && isFinite(Number(p.prob_planet_like)))
    ? (' · ' + fmtPct(p.prob_planet_like, 1)) : '';
  ctx.fillStyle = String(p.prediction || '').toLowerCase().includes('false') ? '#f0ddd4' : '#d9e3a2';
  ctx.fillRect(rx, 182, 360, 32);
  ctx.strokeStyle = 'rgba(48,42,51,0.28)';
  ctx.lineWidth = 1;
  ctx.strokeRect(rx, 182, 360, 32);
  ctx.fillStyle = '#29262d';
  ctx.font = '600 13px "IBM Plex Mono", monospace';
  ctx.fillText(predTxt + probStr, rx + 12, 203);

  // Telemetry grid (2x2)
  const cells = [
    ['JARI-JARI PLANET', fmtNum(phys.rade, 2) + ' R⊕'],
    ['SUHU KESETIMBANGAN', fmtNum(phys.eqt, 0) + ' K'],
    ['PERIODE ORBIT', fmtNum(phys.orbper, 2) + ' hari'],
    ['KEDALAMAN TRANSIT', fmtNum(phys.displayDepthPpm, 0) + ' ppm']
  ];
  cells.forEach(([lbl, val], i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const bx = rx + col * 204, by = 232 + row * 82;
    ctx.fillStyle = '#f0ece3';
    ctx.fillRect(bx, by, 192, 70);
    ctx.strokeStyle = 'rgba(48,42,51,0.2)';
    ctx.strokeRect(bx, by, 192, 70);
    ctx.fillStyle = '#867d87';
    ctx.font = '600 10px "IBM Plex Mono", monospace';
    ctx.fillText(lbl, bx + 12, by + 23);
    ctx.fillStyle = '#29262d';
    ctx.font = '600 22px "IBM Plex Mono", monospace';
    ctx.fillText(val, bx + 12, by + 54);
  });

  // Note line
  if(p.note){
    ctx.fillStyle = '#5a525e';
    ctx.font = 'italic 14px Georgia, serif';
    ctx.fillText('"' + String(p.note).slice(0, 74) + '"', rx, 424);
  }

  // Bottom strip: QR code + link
  ctx.strokeStyle = 'rgba(48,42,51,0.2)';
  ctx.beginPath(); ctx.moveTo(54, 466); ctx.lineTo(W - 54, 466); ctx.stroke();

  ctx.fillStyle = '#6d646e';
  ctx.font = '600 11px "IBM Plex Mono", monospace';
  ctx.fillText('TAUTAN INTERAKTIF 3D & PINDAI QR TIC:', 54, 496);
  ctx.fillStyle = '#29262d';
  ctx.font = '500 13px "IBM Plex Mono", monospace';
  ctx.fillText((_activeShareUrl || window.location.href).slice(0, 72), 54, 520);
  ctx.fillStyle = '#867d87';
  ctx.font = '400 11px "IBM Plex Sans", sans-serif';
  ctx.fillText('Dibuat dengan Eksoplanet Classifier & 3D Observatory Workbench · Sumber katalog: NASA Exoplanet Archive', 54, 554);

  // Embed QR code on bottom-right
  const qrBox = document.getElementById('share-qr-container');
  const qrCanvas = qrBox ? qrBox.querySelector('canvas') : null;
  const qrImg = qrBox ? qrBox.querySelector('img') : null;
  const qx = W - 186, qy = 446, qs = 128;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(qx - 6, qy - 6, qs + 12, qs + 12);
  ctx.strokeStyle = 'rgba(48,42,51,0.28)';
  ctx.strokeRect(qx - 6, qy - 6, qs + 12, qs + 12);
  if(qrCanvas){
    ctx.drawImage(qrCanvas, qx, qy, qs, qs);
  } else if(qrImg && qrImg.complete){
    ctx.drawImage(qrImg, qx, qy, qs, qs);
  }

  const safeName = String(name).replace(/[^a-zA-Z0-9_-]+/g, '_').slice(0, 40);
  const a = document.createElement('a');
  a.href = c.toDataURL('image/png');
  a.download = 'kartu_eksoplanet_' + safeName + '.png';
  a.click();
  showToast('Kartu planet PNG diunduh');
}

function loadSharedPlanetToAnalysis(){
  closePlanetCloseupModal();
  fillFormValues(modalPlanetState);
  switchPage('analysis');
  if(typeof switchInputMethod==='function') switchInputMethod('manual');
  showToast('Data planet dari tautan berbagi dimasukkan ke formulir.');
}

function checkInitialSharedPlanet(){
  const scriptEl = document.getElementById('initial-share-data');
  if(!scriptEl) return;
  let shared = null;
  try{
    shared = JSON.parse(scriptEl.textContent || 'null');
  }catch(_){ shared = null; }
  if(!shared) return;

  if(shared.not_found){
    showToast('Tautan planet yang dibagikan tidak ditemukan.');
    return;
  }

  setTimeout(() => {
    openPlanetCloseupModal({...shared, _isSharedView: true});
    showToast('Menampilkan planet dari tautan berbagi: ' + (shared.identifier || shared.name || 'Eksoplanet'));
  }, 620);
}



/* ---------- Bantuan Hub Search & Expand/Collapse ---------- */
function filterHelp(query){
  const q = String(query || '').trim().toLowerCase();
  const groups = document.querySelectorAll('#help-container .help-group');
  let visibleCount = 0;

  groups.forEach(group => {
    const items = group.querySelectorAll('.help-item');
    let groupVisible = 0;
    items.forEach(item => {
      const text = item.textContent.toLowerCase();
      const match = !q || text.includes(q);
      item.style.display = match ? '' : 'none';
      if(match){
        groupVisible++;
        visibleCount++;
        if(q) item.open = true;
      }
    });
    group.style.display = groupVisible ? '' : 'none';
  });

  const emptyEl = document.getElementById('help-empty');
  if(emptyEl) emptyEl.style.display = visibleCount ? 'none' : 'block';
}

function toggleAllHelp(openState){
  document.querySelectorAll('#help-container .help-item').forEach(el => {
    if(el.style.display !== 'none') el.open = openState;
  });
}

/* =========================================================
   INTERACTIVE BUTTON-BY-BUTTON TUTORIAL WITH CURVED ARROW
   ========================================================= */
const TUTORIAL_STORAGE_KEY = 'eksoplanet_tutorial_seen_v2';
let _tourIndex = -1;
let _tourActive = false;

const TUTORIAL_STEPS = [
  {
    page: 'archive',
    selector: '#journey-stepper',
    title: '1. Alur Langkah 1 sampai 5',
    desc: 'Bilah ini selalu tampil di bagian atas agar Anda tahu posisi Anda sekarang. Cukup ikuti berurutan dari Langkah 1 (Persiapan) hingga Langkah 5 (Bantuan).',
    tip: 'Kapan dipakai: Kapan saja ingin berpindah antar tahap tanpa bingung mencari menu.'
  },
  {
    page: 'archive',
    selector: '#refresh-btn',
    title: '2. Tombol "Perbarui Data NASA"',
    desc: 'Tombol ini mengambil daftar kandidat TESS (TOI) dan data planet yang sudah terkonfirmasi dari NASA, lalu melatih model Random Forest (hutan acak) secara otomatis.',
    tip: 'Kapan dipakai: Saat pertama kali membuka aplikasi jika model belum siap, atau saat ingin mengambil data terbaru dan melatih ulang model.'
  },
  {
    page: 'archive',
    selector: '#diag-btn',
    title: '3. Tombol "Periksa Koneksi"',
    desc: 'Menguji apakah koneksi internet Anda dan server Arsip Eksoplanet NASA sedang aktif serta menampilkan kecepatan responnya.',
    tip: 'Kapan dipakai: Jika proses Perbarui Data NASA terasa lambat atau mengalami kegagalan.'
  },
  {
    page: 'archive',
    selector: '#topbar-3d-btn',
    title: '4. Tombol "Tampilan Dekat 3D"',
    desc: 'Membuka layar inspeksi 3D planet ukuran besar kapan saja. Anda bisa memutar planet 360°, membandingkannya dengan Bumi, dan membagikan kartunya.',
    tip: 'Kapan dipakai: Kapan saja ingin mengamati visualisasi planet dari dekat.'
  },
  {
    page: 'analysis',
    method: 'tic',
    selector: '#input-method-tabs',
    title: '5. Pilih Satu Cara Input (Tahap 2A)',
    desc: 'Di Langkah 2, semua cara input dipisahkan rapi menjadi 3 tab: (1) Cari Nomor TIC / Pindai QR, (2) Isi Manual / Contoh Cepat, dan (3) Unggah CSV Massal.',
    tip: 'Kapan dipakai: Pilih 1 tab yang paling sesuai kebutuhan agar halaman tetap bersih dan fokus.'
  },
  {
    page: 'analysis',
    method: 'tic',
    selector: '#tic-action-group',
    title: '6. Cari Nomor TIC & Pindai QR',
    desc: 'Ketik nomor TIC di kotak sebelah kiri lalu klik "Cari Objek", klik "Isi TIC Contoh" untuk mencoba cepat, atau tekan "Pindai QR TIC" untuk memindai kode QR lewat kamera maupun gambar.',
    tip: 'Kapan dipakai: Ketika Anda memiliki kode bintang TESS (TIC) atau kartu QR planet.'
  },
  {
    page: 'analysis',
    method: 'manual',
    selector: '#preset-bar-wrap',
    title: '7. Contoh Planet 1-Klik & Form Manual',
    desc: 'Baru pertama mencoba? Klik salah satu tombol planet terkenal (seperti TRAPPIST-1e atau WASP-12b) untuk mengisi seluruh angka otomatis, lalu klik "Analisis Kandidat Sekarang" di bawah form.',
    tip: 'Kapan dipakai: Cara paling mudah untuk melihat hasil klasifikasi model beserta penjelasan sederhananya.'
  },
  {
    page: 'analysis',
    method: 'csv',
    selector: '#csv-drop',
    title: '8. Unggah CSV Massal & Riwayat',
    desc: 'Seret berkas .csv (hingga 500 baris) ke kotak ini untuk menganalisis banyak kandidat sekaligus. Semua hasil otomatis tercatat di tabel Riwayat (Tahap 2C) dan bisa dibagikan lewat tautan/QR/PNG.',
    tip: 'Kapan dipakai: Saat menganalisis banyak kandidat dari lembar kerja atau katalog.'
  },
  {
    page: 'studio',
    selector: '#studio-sandbox-card',
    title: '9. Simulasi 3D Planet & Penggeser Fisika',
    desc: 'Geser ukuran planet, suhu, periode orbit, atau jenis bintang induk untuk melihat permukaan planet 3D dan kurva redupan cahaya berubah secara langsung!',
    tip: 'Kapan dipakai: Untuk mencoba berbagai kondisi planet secara visual, lalu mengirim hasilnya ke proses klasifikasi.'
  },
  {
    page: 'help',
    selector: '#help-replay-tour-btn',
    title: '10. Pusat Bantuan & Ulangi Panduan Interaktif',
    desc: 'Halaman bantuan ini berisi panduan setiap tombol, kamus 11 parameter planet dan bintang, penjelasan nilai hasil klasifikasi, serta solusi kendala. Klik tombol ini kapan saja untuk mengulang panduan.',
    tip: 'Selesai! Anda siap menggunakan Laboratorium Klasifikasi Eksoplanet.'
  }
];

function openTutorialGate(){
  const gate = document.getElementById('tutorial-gate');
  if(gate) gate.classList.add('show');
}

function skipTutorialGate(){
  const gate = document.getElementById('tutorial-gate');
  if(gate) gate.classList.remove('show');
  try{ localStorage.setItem(TUTORIAL_STORAGE_KEY, '1'); }catch(_){}
}

function startInteractiveTutorial(startIdx){
  const gate = document.getElementById('tutorial-gate');
  if(gate) gate.classList.remove('show');
  if(window.innerWidth <= 1024) toggleSidebar(false);

  _tourActive = true;
  _tourIndex = typeof startIdx === 'number' ? startIdx : 0;
  const layer = document.getElementById('tour-layer');
  if(layer) layer.classList.add('active');
  renderTutorialStep();
}

function endInteractiveTutorial(){
  _tourActive = false;
  _tourIndex = -1;
  const layer = document.getElementById('tour-layer');
  if(layer) layer.classList.remove('active');
  try{ localStorage.setItem(TUTORIAL_STORAGE_KEY, '1'); }catch(_){}
  showToast('Panduan selesai — Anda bisa mengulanginya kapan saja lewat tombol Panduan atau menu Bantuan');
}

function prevTutorialStep(){
  if(!_tourActive) return;
  if(_tourIndex > 0){
    _tourIndex--;
    renderTutorialStep();
  }
}

function nextTutorialStep(){
  if(!_tourActive) return;
  if(_tourIndex < TUTORIAL_STEPS.length - 1){
    _tourIndex++;
    renderTutorialStep();
  } else {
    endInteractiveTutorial();
    switchPage('archive');
  }
}

function renderTutorialStep(){
  if(!_tourActive) return;
  const step = TUTORIAL_STEPS[_tourIndex];
  if(!step) return;

  if(step.page) switchPage(step.page);
  if(step.method) switchInputMethod(step.method);

  // Update text content
  const counter = document.getElementById('tour-step-counter');
  const titleEl = document.getElementById('tour-popover-title');
  const descEl = document.getElementById('tour-popover-desc');
  const tipEl = document.getElementById('tour-popover-tip');
  const dotsEl = document.getElementById('tour-dots');
  const prevBtn = document.getElementById('tour-prev-btn');
  const nextBtn = document.getElementById('tour-next-btn');

  if(counter) counter.textContent = 'Panduan · Langkah ' + (_tourIndex + 1) + ' / ' + TUTORIAL_STEPS.length;
  if(titleEl) titleEl.textContent = step.title;
  if(descEl) descEl.textContent = step.desc;
  if(tipEl) tipEl.textContent = step.tip;
  if(prevBtn) prevBtn.disabled = (_tourIndex === 0);
  if(nextBtn) nextBtn.textContent = (_tourIndex === TUTORIAL_STEPS.length - 1) ? 'Selesai & Mulai Pakai ✓' : 'Berikutnya →';

  if(dotsEl){
    dotsEl.innerHTML = TUTORIAL_STEPS.map((_, idx) => {
      const cls = idx < _tourIndex ? 'tour-dot done' : (idx === _tourIndex ? 'tour-dot active' : 'tour-dot');
      return '<span class="' + cls + '"></span>';
    }).join('');
  }

  // Wait briefly for page/tab transition & layout, then scroll & position spotlight + arrow
  setTimeout(() => {
    const target = document.querySelector(step.selector);
    if(target){
      const rect = target.getBoundingClientRect();
      const inView = rect.top >= 70 && rect.bottom <= window.innerHeight - 60;
      if(!inView){
        target.scrollIntoView({behavior:'smooth', block:'center'});
        setTimeout(() => positionTourVisuals(target), 320);
      } else {
        positionTourVisuals(target);
      }
    }
  }, 90);
}

function positionTourVisuals(target){
  if(!_tourActive || !target) return;
  const spot = document.getElementById('tour-spotlight');
  const pop = document.getElementById('tour-popover');
  const arrowPath = document.getElementById('tour-arrow-path');
  if(!spot || !pop || !arrowPath) return;

  const r = target.getBoundingClientRect();
  const pad = 7;
  const sLeft = Math.max(4, r.left - pad);
  const sTop = Math.max(4, r.top - pad);
  const sW = Math.min(window.innerWidth - sLeft - 4, r.width + pad * 2);
  const sH = Math.min(window.innerHeight - sTop - 4, r.height + pad * 2);

  spot.style.left = sLeft + 'px';
  spot.style.top = sTop + 'px';
  spot.style.width = Math.max(24, sW) + 'px';
  spot.style.height = Math.max(24, sH) + 'px';

  // Measure popover
  const popW = Math.min(380, window.innerWidth - 28);
  const popH = pop.offsetHeight || 255;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const gap = 36;

  // Choose best placement without overlapping spotlight
  let pLeft, pTop;
  let placement = 'bottom';

  if(sTop + sH + gap + popH < vh - 12){
    placement = 'bottom';
    pTop = sTop + sH + gap;
    pLeft = Math.max(14, Math.min(vw - popW - 14, sLeft + sW / 2 - popW / 2));
  } else if(sTop - gap - popH > 12){
    placement = 'top';
    pTop = sTop - gap - popH;
    pLeft = Math.max(14, Math.min(vw - popW - 14, sLeft + sW / 2 - popW / 2));
  } else if(sLeft - gap - popW > 12){
    placement = 'left';
    pLeft = sLeft - gap - popW;
    pTop = Math.max(14, Math.min(vh - popH - 14, sTop + sH / 2 - popH / 2));
  } else if(sLeft + sW + gap + popW < vw - 12){
    placement = 'right';
    pLeft = sLeft + sW + gap;
    pTop = Math.max(14, Math.min(vh - popH - 14, sTop + sH / 2 - popH / 2));
  } else {
    placement = 'bottom';
    pTop = Math.max(14, vh - popH - 16);
    pLeft = Math.max(14, Math.min(vw - popW - 14, vw / 2 - popW / 2));
  }

  pop.style.left = pLeft + 'px';
  pop.style.top = pTop + 'px';

  // Compute curved SVG arrow from popover edge to spotlight edge
  const targetCx = sLeft + sW / 2;
  const targetCy = sTop + sH / 2;
  let sx, sy, ex, ey, cx, cy;

  if(placement === 'bottom'){
    sx = Math.max(pLeft + 24, Math.min(pLeft + popW - 24, targetCx));
    sy = pTop - 2;
    ex = targetCx;
    ey = sTop + sH + 6;
    cx = (sx + ex) / 2 + (sx < ex ? -26 : 26);
    cy = (sy + ey) / 2;
  } else if(placement === 'top'){
    sx = Math.max(pLeft + 24, Math.min(pLeft + popW - 24, targetCx));
    sy = pTop + popH + 2;
    ex = targetCx;
    ey = sTop - 6;
    cx = (sx + ex) / 2 + (sx < ex ? -26 : 26);
    cy = (sy + ey) / 2;
  } else if(placement === 'left'){
    sx = pLeft + popW + 2;
    sy = pTop + popH / 2;
    ex = sLeft - 6;
    ey = targetCy;
    cx = (sx + ex) / 2;
    cy = (sy + ey) / 2 - 28;
  } else {
    sx = pLeft - 2;
    sy = pTop + popH / 2;
    ex = sLeft + sW + 6;
    ey = targetCy;
    cx = (sx + ex) / 2;
    cy = (sy + ey) / 2 - 28;
  }

  arrowPath.setAttribute('d', `M ${sx.toFixed(1)} ${sy.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`);
}

window.addEventListener('resize', () => {
  if(_tourActive && TUTORIAL_STEPS[_tourIndex]){
    const target = document.querySelector(TUTORIAL_STEPS[_tourIndex].selector);
    if(target) positionTourVisuals(target);
  }
});
window.addEventListener('scroll', () => {
  if(_tourActive && TUTORIAL_STEPS[_tourIndex]){
    const target = document.querySelector(TUTORIAL_STEPS[_tourIndex].selector);
    if(target) positionTourVisuals(target);
  }
}, {passive: true});
window.addEventListener('keydown', (e) => {
  if(!_tourActive) return;
  if(e.key === 'Escape') endInteractiveTutorial();
  else if(e.key === 'ArrowRight') nextTutorialStep();
  else if(e.key === 'ArrowLeft') prevTutorialStep();
});

/* ---------- App Boot ---------- */
(function init(){
  const splashStart = Date.now();
  const minSplashMs = 520;
  setTimeout(dismissSplash, 2000);

  init3DEngines();
  renderStudioSpecimens();
  onSandboxSliderChange('TRAPPIST-1e');
  renderEduQuiz();
  initPaperCardTilt();

  // Detect whether opened via direct /share/<id> link
  let hasInitialShare = false;
  try{
    const shEl = document.getElementById('initial-share-data');
    if(shEl){
      const parsed = JSON.parse(shEl.textContent || 'null');
      if(parsed && !parsed.not_found) hasInitialShare = true;
    }
  }catch(_){}

  checkInitialSharedPlanet();

  Promise.allSettled([loadStatus(), loadHistory()]).finally(() => {
    const wait = Math.max(0, minSplashMs - (Date.now() - splashStart));
    setTimeout(() => {
      dismissSplash();
      // Show welcome tutorial gate on first visit (unless opened via shared link)
      let seen = false;
      try{ seen = localStorage.getItem(TUTORIAL_STORAGE_KEY) === '1'; }catch(_){}
      if(!seen && !hasInitialShare){
        setTimeout(openTutorialGate, 360);
      }
    }, wait);
  });
})();


/* Manual status reload: prevent duplicate clicks and keep the label informative. */
async function reloadStatus(){
  const button = document.getElementById('reload-status-btn');
  if(button && button.disabled) return null;
  const oldLabel = button ? button.textContent : '';
  if(button){ button.disabled = true; button.textContent = 'Memuat status…'; }
  try{
    const result = await loadStatus();
    if(result) showToast('Status sistem berhasil diperbarui');
    return result;
  }finally{
    if(button){ button.disabled = false; button.textContent = oldLabel || 'Muat Ulang Status'; }
  }
}
