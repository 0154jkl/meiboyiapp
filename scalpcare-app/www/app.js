/* ============================================================
 * app.js —— ScalpCare 主程序：路由 / Store / 16 个页面 / 真实设备能力
 * ============================================================ */

const STORAGE_KEY = 'scalpcare-store-v2';

const Store = {
  user: { name: '未命名用户', avatar: 'M' },
  device: null,           // { id, name, battery, signal }
  scanResults: [],
  scanning: false,
  permissions: { bluetooth: false, camera: false, album: false },
  capture: null,          // { dataUrl, source, sharpness }
  reports: [],
  currentReportId: null,
  pendingDelete: null,
  filter: '近7天',
  bootHydrated: false,
};

const seedReports = () => ([
  { id:'r3', date:'04-20 09:12', label:'核心等级：较差', oil:8, follicle:5, dandruff:7, hair:6, advice:'减少油腻饮食、提升清洁频率，必要时使用控油洗发水。' },
  { id:'r2', date:'昨天 10:30', label:'核心等级：良好', oil:4, follicle:8, dandruff:3, hair:8, advice:'保持当前作息与清洁习惯即可。' },
  { id:'r1', date:'今天 14:20', label:'核心等级：一般', oil:7, follicle:6, dandruff:4, hair:7, advice:'减少油腻饮食，保持规律清洁；建议仅供参考。' },
]);

async function hydrate() {
  try {
    const s = await Platform.storage.get(STORAGE_KEY);
    if (s) {
      Object.assign(Store, s);
      // capture 不持久化，避免巨大 dataUrl
      Store.capture = null;
    } else {
      Store.reports = seedReports();
    }
  } catch (e) { Store.reports = seedReports(); }
  Store.bootHydrated = true;
}
async function persist() {
  const { capture, scanResults, scanning, ...rest } = Store;
  try { await Platform.storage.set(STORAGE_KEY, rest); } catch (e) {}
}

/* ---------------- Router ---------------- */
const Pages = {};
const Hooks = {};
function go(hash){ location.hash = '#' + hash; }
function render(){
  const h = (location.hash || '#splash').slice(1);
  const [name, ...args] = h.split('/');
  const fn = Pages[name] || Pages.home;
  const screen = document.getElementById('screen');
  screen.innerHTML = fn(args);
  screen.className = 'screen' + (Pages[name+'_dark'] ? ' dark' : '');
  Platform.statusBar.setStyle(!!Pages[name+'_dark']);
  if (Hooks[name]) Hooks[name](args);
}
window.addEventListener('hashchange', render);

/* ---------------- UI helpers ---------------- */
function statusbar(){
  const battery = Store.device ? Store.device.battery + '%' : '100%';
  return `<div class="notch"></div>
  <div class="status"><span>9:41</span><span>●●● ${battery}</span></div>`;
}
function nav(title, opts={}){
  const back = opts.back ? `<div class="icon-btn" onclick="history.back()">‹</div>` : `<div style="width:34px"></div>`;
  const right = opts.right ? `<div class="icon-btn" onclick="${opts.rightAction||''}">${opts.right}</div>` : `<div style="width:34px"></div>`;
  return `<div class="nav">${back}<div class="nav-title">${title}</div>${right}</div>`;
}
function tabbar(active){
  const t = (k,i,l) => `<div class="${active===k?'active':''}" onclick="go('${k}')"><b>${i}</b>${l}</div>`;
  return `<div class="tabbar">${t('home','⌂','首页')}${t('history','◷','报告')}${t('settings','◎','我的')}</div>`;
}
function uiToast(msg){
  const old = document.querySelector('.toast'); if (old) old.remove();
  const el = document.createElement('div'); el.className='toast'; el.textContent = msg;
  const screen = document.querySelector('.screen'); if (!screen) return;
  screen.appendChild(el);
  requestAnimationFrame(() => el.classList.add('show'));
  setTimeout(() => { el.classList.remove('show'); setTimeout(()=>el.remove(),300); }, 1800);
}
window.__uiToast = uiToast;
const toast = (m) => Platform.toast(m).catch(() => uiToast(m));

/* ---------------- Modal ---------------- */
function showModal(opt){
  hideModal();
  const wrap = document.createElement('div');
  wrap.className = 'overlay'; wrap.id = 'overlay';
  const btns = (opt.buttons || []).map((b,i) => `<div class="btn ${b.kind||''}" data-idx="${i}" style="margin-top:${i===0?'0':'10px'}">${b.text}</div>`).join('');
  wrap.innerHTML = `<div class="modal"><h3>${opt.title}</h3><p>${opt.content}</p>
    <div class="${(opt.buttons||[]).length>1?'grid2':''}">${btns}</div></div>`;
  document.querySelector('.screen').appendChild(wrap);
  wrap.addEventListener('click', (e) => {
    const idx = e.target.closest('[data-idx]')?.dataset.idx;
    if (idx == null) return;
    const b = opt.buttons[+idx];
    if (b && b.action) b.action(); else hideModal();
  });
}
function hideModal(){ const w = document.getElementById('overlay'); if (w) w.remove(); }

/* ============================================================
 * Pages
 * ============================================================ */

/* 01 启动页 */
Pages.splash = () => `
  ${statusbar()}
  <div class="logo-mark">SC</div>
  <div class="splash-text">
    <h2>ScalpCare</h2>
    <p>AI 头皮健康检测助手<br/>连接设备，洞察头皮状态</p>
  </div>
  <div style="position:absolute;left:22px;right:22px;bottom:60px;">
    <div class="btn" onclick="go('permission')">进入应用</div>
  </div>`;
Pages.splash_dark = true;

/* 02 权限引导 */
Pages.permission = () => `
  ${statusbar()}${nav('权限说明')}
  <div class="body">
    <div class="hero"><h2>开启检测所需权限</h2><p>仅申请必要权限，检测数据默认保存在本地。</p></div>
    ${permItem('bluetooth','蓝牙权限','用于连接头皮检测仪')}
    ${permItem('camera','相机权限','用于图像采集辅助')}
    ${permItem('album','相册权限','用于保存报告图片')}
    <div class="card flat small">拒绝权限后，可前往系统设置手动开启。当前环境：<b style="color:var(--pri-d)">${Platform.env}</b></div>
    <div class="btn" style="margin-top:18px" onclick="go(Store.device?'home':'connect')">我知道了，继续</div>
  </div>`;
function permItem(k,t,s){
  const on = Store.permissions[k];
  return `<div class="device-item">
    <div><strong>${t}</strong><span>${s}</span></div>
    <div class="chip ${on?'solid':''}" onclick="grant('${k}')">${on?'已开启':'去开启'}</div>
  </div>`;
}
async function grant(k){
  // 真实环境下：蓝牙/相机权限会在调用 API 时由系统弹窗触发，这里仅做 UI 标记
  if (k === 'bluetooth') {
    try { await Platform.bluetooth.scan(50); } catch (e) {}
  } else if (k === 'camera' && navigator.mediaDevices) {
    try { const s = await navigator.mediaDevices.getUserMedia({ video: true }); s.getTracks().forEach(t=>t.stop()); } catch (e) {}
  }
  Store.permissions[k] = true; await persist(); render(); toast('权限已开启');
}

/* 03 蓝牙连接 */
Pages.connect = () => {
  const list = Store.scanResults.length ? Store.scanResults : [];
  return `${statusbar()}${nav('连接设备',{back:true,right:'↻',rightAction:"rescan()"})}
  <div class="body">
    <div class="card blue row">
      <div><strong>${Store.scanning?'正在搜索设备...':'扫描已完成'}</strong>
        <div class="small">${Platform.isNative?'通过原生蓝牙扫描':(navigator.bluetooth?'通过 Web Bluetooth 扫描':'未检测到蓝牙能力 · 显示 Mock 设备')}</div></div>
      <div class="chip">${Store.scanning?'扫描中':'已停止'}</div>
    </div>
    <div class="section-hd">可连接设备 <span class="more">${list.length} 台</span></div>
    ${list.length ? list.map((d,i) => `<div class="device-item">
      <div><strong>${d.name}</strong><span>${d.signal} · RSSI ${d.rssi||'--'} dBm</span></div>
      ${d.signal.includes('强')?`<div class="signal"><i></i><i></i><i></i></div>`:''}
      <div class="chip" onclick="connectIdx(${i})">连接</div>
    </div>`).join('') : `<div class="empty-state"><div><strong>${Store.scanning?'搜索中…':'暂无设备'}</strong><br/><span class="small">请确保设备已开机且距离 ≤ 5 米</span></div></div>`}
    <div class="section-hd">历史连接</div>
    <div class="device-item">
      <div><strong>Scalp-Detector A0</strong><span>上次连接：昨天</span></div>
      <div class="more" onclick="toast('已删除历史连接')">删除</div>
    </div>
    <div class="card flat small">仅支持指定型号设备（前缀：Scalp-Detector）。</div>
  </div>`;
};
Hooks.connect = () => { if (!Store.scanResults.length && !Store.scanning) rescan(); };
async function rescan(){
  Store.scanning = true; render();
  try {
    const list = await Platform.bluetooth.scan(3500);
    Store.scanResults = list;
  } catch (e) { Store.scanResults = []; toast('扫描失败：' + (e.message || '请检查蓝牙开关')); }
  Store.scanning = false; render();
}
async function connectIdx(i){
  const d = Store.scanResults[i]; if (!d) return;
  toast('正在连接 ' + d.name);
  try {
    const conn = await Platform.bluetooth.connect(d);
    Store.device = conn; await persist();
    toast('连接成功'); setTimeout(() => go('home'), 500);
  } catch (e) {
    showModal({
      title:'连接失败',
      content:'请检查设备是否开机、距离是否过远，或重新尝试连接。',
      buttons:[
        { text:'取消', kind:'secondary', action: hideModal },
        { text:'重新连接', action: () => { hideModal(); connectIdx(i); } }
      ]
    });
  }
}

/* 04/05 首页 */
Pages.home = () => {
  const c = !!Store.device;
  return `${statusbar()}<div class="nav"><div class="nav-title">头皮检测</div><div class="icon-btn" onclick="go('settings')">⚙</div></div>
  <div class="body">
    ${c ? `
      <div class="hero">
        <div class="row"><div><h2>设备已连接</h2><p>${Store.device.name} · 电量 ${Store.device.battery}% · 数据同步完成</p></div><span style="font-size:36px">◌</span></div>
      </div>
      <div class="card row">
        <div class="row"><div class="avatar">${Store.user.avatar}</div><div><strong>${Store.user.name}</strong><div class="small">今日适合完成一次检测</div></div></div>
        <div class="more" onclick="editName()">编辑</div>
      </div>
      <div class="card warn">头皮油脂偏多，建议注意日常清洁与饮食。</div>
      <div class="btn" onclick="go('camera')">开始检测</div>
      <div class="grid2" style="margin-top:14px">
        <div class="card blue" onclick="go('history')"><strong>历史报告</strong><div class="small">最近 ${Store.reports.length} 次</div></div>
        <div class="card flat" onclick="toast('健康建议已生成')"><strong>健康建议</strong><div class="small">已生成</div></div>
      </div>
      <div class="section-hd">最近报告 <span class="more" onclick="go('history')">查看全部</span></div>
      ${Store.reports.slice(-2).reverse().map(r => `<div class="report-item" onclick="openReport('${r.id}')">
        <div class="thumb"></div><div><strong>${r.date}</strong><span>${r.label}</span></div><span>›</span>
      </div>`).join('')}
    ` : `
      <div class="card alert row"><strong>未连接设备</strong><div class="chip red" onclick="go('connect')">去连接</div></div>
      <div class="card row">
        <div class="row"><div class="avatar">${Store.user.avatar}</div><div><strong>${Store.user.name}</strong><div class="small">完成首次检测解锁建议</div></div></div>
      </div>
      <div class="empty-state"><div><strong>请连接头皮检测仪</strong><br/><span class="small">连接后即可开始头皮采集</span></div></div>
      <div class="btn disabled" onclick="toast('请先连接设备')">开始检测</div>
      <div class="card blue" onclick="go('history')"><strong>历史报告</strong><div class="small">可查看本地历史检测记录</div></div>
    `}
  </div>
  ${tabbar('home')}`;
};
function editName(){
  const n = prompt('输入用户名', Store.user.name);
  if (n && n.trim()) {
    Store.user.name = n.trim();
    Store.user.avatar = n.trim().charAt(0).toUpperCase();
    persist(); render();
  }
}

/* 06 拍摄页 */
Pages.camera = () => {
  const has = !!Store.capture;
  const bg = has ? `<img src="${Store.capture.dataUrl}" alt="scalp"/>` : '<div class="badge">实时头皮影像</div>';
  return `${statusbar()}${nav(has?'确认图像':'拍摄检测',{back:true})}
  <div class="body">
    <div class="card" style="background:rgba(255,255,255,.12);color:#dffdfa;border-color:rgba(255,255,255,.12)">
      ${has?'拍摄完成：图像清晰度 '+Math.round((Store.capture.sharpness||.7)*100)+'%，可确认检测':'请将检测仪贴近头皮，保持稳定'}
    </div>
    <div class="preview ${has?'has-image':''}">${bg}<div class="flash" onclick="toast('闪光灯已开启')">⚡</div></div>
    <div class="controls">
      <div class="ctrl-btn ${has?'':'disabled'}" onclick="${has?"retake()":"toast('请先拍摄')"}">重拍</div>
      <div class="capture" onclick="doCapture()"></div>
      <div class="ctrl-btn ${has?'':'disabled'}" onclick="${has?"confirmCapture()":"toast('请先拍摄')"}">确认</div>
    </div>
    <div class="small" style="text-align:center;margin-top:16px;color:rgba(255,255,255,.6)">
      ${Platform.isNative?'原生相机模式':'Web 相机模式'} · 双击放大 · 设备响应 ≤ 1 秒
    </div>
  </div>`;
};
Pages.camera_dark = true;
async function doCapture(){
  toast('正在采集图像...');
  try {
    const r = await Platform.camera.capture();
    const sh = await Platform.camera.sharpness(r.dataUrl);
    if (sh < 0.18) {
      showModal({title:'图像不清晰', content:'请重新对准头皮并保持稳定，必要时开启闪光灯。',
        buttons:[{ text:'重新拍摄', action: hideModal }]});
      return;
    }
    Store.capture = { dataUrl: r.dataUrl, source: r.source, sharpness: sh };
    toast('拍摄完成 · 来源：' + r.source); render();
  } catch (e) { toast('拍摄失败'); }
}
function retake(){ Store.capture = null; render(); }
function confirmCapture(){ go('analyzing'); }

/* 08 报告生成中 */
Pages.analyzing = () => `${statusbar()}${nav('生成报告')}
  <div class="body" style="text-align:center">
    <div class="progress-ring" id="ring"><span id="ringText">0%</span></div>
    <h2 style="margin:0 0 8px">正在解析头皮图像</h2>
    <p class="small">请保持设备连接稳定，报告将在 10 秒内生成。</p>
    <div class="card blue" style="text-align:left"><strong>解析项目</strong>
      <div class="small">油脂分泌、毛囊状态、头屑数量、发质损伤</div></div>
  </div>`;
Hooks.analyzing = () => {
  let p = 0;
  const ring = document.getElementById('ring');
  const txt = document.getElementById('ringText');
  const timer = setInterval(() => {
    p += 6 + Math.random()*8;
    if (p >= 100) { p = 100; clearInterval(timer); setTimeout(genReport, 400); }
    if (ring) { ring.style.setProperty('--p', p+'%'); txt.textContent = Math.floor(p)+'%'; }
  }, 250);
};
async function genReport(){
  // 把 capture 的色彩特征作为评分输入，使报告与图像有一定相关性
  let oil = 6, fol = 7, dan = 4, hair = 7;
  if (Store.capture && Store.capture.dataUrl) {
    try {
      const stats = await imageStats(Store.capture.dataUrl);
      oil = clamp(2 + Math.round(stats.brightness * 9), 1, 10);
      fol = clamp(10 - Math.round(stats.spotDensity * 9), 1, 10);
      dan = clamp(2 + Math.round(stats.brightnessVariance * 8), 1, 10);
      hair = clamp(5 + Math.round((1 - stats.warmness) * 5), 1, 10);
    } catch (e) {}
  }
  const grade = oil >= 7 || fol <= 4 ? '一般' : (oil <= 4 && fol >= 7 ? '良好' : '一般');
  const id = 'r' + Date.now();
  const d = new Date();
  const date = `今天 ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;
  const r = {
    id, date, label: '核心等级：' + grade, oil, follicle: fol, dandruff: dan, hair,
    advice: oil > 6 ? '减少油腻饮食、保持规律清洁；建议仅供参考。' : '保持当前作息与清洁习惯，定期检测。',
    image: Store.capture ? Store.capture.dataUrl : null
  };
  Store.reports.push(r);
  Store.currentReportId = id;
  Store.capture = null;
  await persist();
  go('report/' + id);
}
function clamp(n,lo,hi){ return Math.max(lo, Math.min(hi, n)); }
async function imageStats(dataUrl){
  return new Promise((res) => {
    const i = new Image();
    i.onload = () => {
      const c = document.createElement('canvas'); c.width = 80; c.height = 80;
      const x = c.getContext('2d'); x.drawImage(i, 0, 0, 80, 80);
      const d = x.getImageData(0, 0, 80, 80).data;
      let r=0,g=0,b=0,n=80*80, vals=[];
      for (let p=0; p<d.length; p+=4){ r+=d[p]; g+=d[p+1]; b+=d[p+2]; vals.push((d[p]+d[p+1]+d[p+2])/3); }
      const br = (r+g+b)/(3*n)/255;
      const mean = vals.reduce((a,b)=>a+b,0)/vals.length;
      const variance = vals.reduce((a,b)=>a+(b-mean)*(b-mean),0)/vals.length / 6000;
      const warm = (r/n) / ((b/n) || 1);
      let spots = 0;
      for (let p=0; p<vals.length; p++) if (vals[p] < mean*0.55) spots++;
      const spotDensity = spots / vals.length;
      res({ brightness: br, brightnessVariance: Math.min(1, variance), warmness: Math.min(1, Math.max(0, warm-.7)), spotDensity });
    };
    i.onerror = () => res({ brightness:.5, brightnessVariance:.4, warmness:.4, spotDensity:.3 });
    i.src = dataUrl;
  });
}

/* 09 报告详情 */
Pages.report = (args) => {
  const id = args[0] || Store.currentReportId || (Store.reports[Store.reports.length-1]&&Store.reports[Store.reports.length-1].id);
  const r = Store.reports.find(x => x.id === id) || Store.reports[Store.reports.length-1];
  if (!r) return Pages.history();
  const img = r.image ? `style="background-image:url('${r.image}')"` : '';
  return `${statusbar()}${nav('检测报告',{back:true,right:'↗',rightAction:"shareReport('"+r.id+"')"})}
  <div class="body">
    <div class="card blue"><strong>${r.date}</strong><div class="small">${Store.device?Store.device.name:'A1'} · 头皮整体 · 本地保存</div></div>
    <div class="preview ${r.image?'has-image':''}" ${img} style="height:140px;${img?img.slice(7):''}">${r.image?'':'<div class="badge">采集影像</div>'}</div>
    ${scoreCard(r.oil,'油脂分泌：'+(r.oil>=7?'偏多':r.oil<=4?'正常':'一般'),'油脂'+(r.oil>=7?'旺盛，易堵塞毛囊':'分泌平稳'))}
    ${scoreCard(r.follicle,'毛囊状态：'+(r.follicle>=7?'良好':'一般'),'毛囊'+(r.follicle>=7?'通畅':'存在轻微堵塞风险'))}
    ${scoreCard(r.dandruff,'头屑数量：'+(r.dandruff<=3?'少':'偏多'),'头皮'+(r.dandruff<=3?'清洁状态良好':'代谢偏快'))}
    ${scoreCard(r.hair,'发质损伤：'+(r.hair>=7?'轻微':'中等'),'整体'+(r.hair>=7?'有韧性':'需注意修复'))}
    <div class="card warn"><strong>健康建议</strong><div class="small">${r.advice}</div></div>
    <div class="grid2" style="margin-top:14px">
      <div class="btn secondary" onclick="saveImage('${r.id}')">保存图片</div>
      <div class="btn" onclick="shareReport('${r.id}')">分享报告</div>
    </div>
  </div>`;
};
function scoreCard(n,t,s){
  const p = Math.min(100, n*10) + '%';
  return `<div class="score-card">
    <div class="score" style="--p:${p}"><b>${n}</b></div>
    <div><strong>${t}</strong><div class="small">${s}</div></div>
  </div>`;
}
async function shareReport(id){
  const r = Store.reports.find(x => x.id === id); if (!r) return;
  const text = `我在 ScalpCare 完成了一次头皮检测：\n${r.date} · ${r.label}\n油脂 ${r.oil} / 毛囊 ${r.follicle} / 头屑 ${r.dandruff} / 发质 ${r.hair}\n建议：${r.advice}`;
  await Platform.share.send({ title:'ScalpCare 检测报告', text, url: location.href });
}
function saveImage(id){
  const r = Store.reports.find(x => x.id === id); if (!r || !r.image) { toast('暂无可保存图像'); return; }
  const a = document.createElement('a'); a.href = r.image; a.download = `scalpcare-${id}.jpg`; a.click();
  toast('已保存到下载目录');
}

/* 10 历史报告 */
Pages.history = () => {
  const list = Store.reports.slice().reverse();
  const fil = ['近7天','近30天','全部'];
  return `${statusbar()}${nav('历史报告',{back:true,right:'⌕',rightAction:"toast('搜索报告')"})}
  <div class="body">
    <div class="filter">${fil.map(f => `<div class="chip ${Store.filter===f?'solid':''}" onclick="setFilter('${f}')">${f}</div>`).join('')}</div>
    ${list.length ? list.map(r => `<div class="report-item" onclick="openReport('${r.id}')" oncontextmenu="askDelete(event,'${r.id}')">
      <div class="thumb" style="${r.image?`background-image:url('${r.image}')`:''}"></div><div><strong>${r.date}</strong><span>${r.label}</span></div>
      <div onclick="event.stopPropagation();askDelete(null,'${r.id}')" style="color:var(--red);font-weight:800">删除</div>
    </div>`).join('') : `<div class="empty-state"><div><strong>暂无历史报告</strong><br/><span class="small">完成一次检测后会自动保存</span></div></div>`}
    <div class="card flat small">长按报告项可删除；最多保存 100 条，超出后会提示用户。</div>
  </div>
  ${tabbar('history')}`;
};
function setFilter(f){ Store.filter = f; render(); }
function openReport(id){ Store.currentReportId = id; go('report/'+id); }
function askDelete(e,id){
  if (e) e.preventDefault();
  Store.pendingDelete = id;
  showModal({
    title:'删除报告？', content:'删除后不可恢复，是否确认删除该检测报告？',
    buttons:[
      { text:'取消', kind:'secondary', action: hideModal },
      { text:'确认删除', kind:'danger', action: async () => {
        Store.reports = Store.reports.filter(r => r.id !== Store.pendingDelete);
        Store.pendingDelete = null; await persist(); hideModal(); render(); toast('已删除');
      }}
    ]
  });
}

/* 11 设置 */
Pages.settings = () => {
  const d = Store.device;
  return `${statusbar()}${nav('设置',{back:true})}
  <div class="body">
    ${d?`<div class="card green row"><div><strong>${d.name}</strong><div class="small">已连接 · 电量 ${d.battery}% · ${Platform.env}</div></div><div class="chip">正常</div></div>`:`<div class="card alert row"><strong>未连接设备</strong><div class="chip red" onclick="go('connect')">去连接</div></div>`}
    ${settingItem('蓝牙设置','›',"go('connect')")}
    ${settingItem('APP 版本','V1.0 · '+Platform.env+' ›',"toast('当前已是最新版本')")}
    ${settingItem('帮助中心','›',"go('faq')")}
    ${settingItem('反馈建议','›',"go('feedback')")}
    ${settingItem('关于我们','›',"toast('ScalpCare © 2026')")}
    ${settingItem('清除本地数据','›',"clearData()")}
    ${d?`<div class="btn danger" style="margin-top:18px" onclick="disconnect()">断开连接</div>`:''}
  </div>
  ${tabbar('settings')}`;
};
function settingItem(t,a,act){ return `<div class="device-item" onclick="${act}"><strong>${t}</strong><span>${a}</span></div>`; }
function disconnect(){
  showModal({title:'断开当前连接？',content:'断开后需要重新搜索并连接设备才可继续检测。',
    buttons:[
      { text:'取消', kind:'secondary', action: hideModal },
      { text:'确认断开', kind:'danger', action: async () => {
        if (Store.device) await Platform.bluetooth.disconnect(Store.device.id);
        Store.device = null; await persist(); hideModal(); render(); toast('已断开');
      }}
    ]});
}
function clearData(){
  showModal({title:'清除本地数据？',content:'将清除报告、设备记录、用户信息，无法恢复。',
    buttons:[
      { text:'取消', kind:'secondary', action: hideModal },
      { text:'确认清除', kind:'danger', action: async () => {
        await Platform.storage.remove(STORAGE_KEY);
        Object.assign(Store, { device:null, reports: seedReports(), capture:null, currentReportId:null });
        hideModal(); render(); toast('已清除');
      }}
    ]});
}

/* 12 帮助中心 */
Pages.faq = () => {
  const qs = ['蓝牙连接失败怎么办？','报告生成失败怎么办？','如何提高拍摄清晰度？','报告数据保存在哪里？','长时间未使用如何保养？'];
  return `${statusbar()}${nav('帮助中心',{back:true})}
  <div class="body">
    <input class="field" placeholder="搜索问题：蓝牙连接、报告生成、拍摄失败..." />
    <div class="section-hd">常见问题</div>
    ${qs.map(q => `<div class="device-item" onclick="toast('展开问题详情')"><strong>${q}</strong><span>›</span></div>`).join('')}
    <div class="card blue" onclick="go('feedback')"><strong>仍未解决？</strong><div class="small">前往反馈建议提交问题。</div></div>
  </div>`;
};

/* 16 反馈建议 */
Pages.feedback = () => `${statusbar()}${nav('反馈建议',{back:true})}
  <div class="body">
    <input class="field" id="fbType" placeholder="问题类型：连接问题 / 报告问题 / 功能建议" />
    <textarea class="field" id="fbContent" placeholder="请描述你遇到的问题或建议..."></textarea>
    <input class="field" id="fbContact" placeholder="联系方式（选填）" />
    <input class="field" placeholder="添加截图 / 报告图片（选填）" />
    <div class="btn" style="margin-top:18px" onclick="submitFeedback()">提交反馈</div>
  </div>`;
function submitFeedback(){
  const c = document.getElementById('fbContent').value.trim();
  if (!c) { toast('请填写内容'); return; }
  toast('反馈已提交，感谢你的支持');
  setTimeout(() => history.back(), 700);
}

/* ============================================================
 * Boot
 * ============================================================ */
(async function boot(){
  await hydrate();
  const badge = document.getElementById('envBadge');
  if (badge) badge.textContent = '运行环境：' + Platform.env + (navigator.bluetooth?' · 支持蓝牙':' · 蓝牙Mock');
  if (!location.hash) location.hash = '#splash';
  render();
})();
