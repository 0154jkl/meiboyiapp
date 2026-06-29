/* ============================================================
 * platform.js —— ScalpCare 跨平台能力抽象层
 * 优先调用 Capacitor 原生插件 → 回退 Web 标准 API → 最后回退 Mock
 * 暴露：window.Platform = { storage, bluetooth, camera, share, toast, statusBar, isNative, env }
 * ============================================================ */
(function () {
  const isNative = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
  const env = isNative ? (window.Capacitor.getPlatform() || 'native') : 'web';

  const Cap = window.Capacitor || null;
  const plugin = (name) => (Cap && Cap.Plugins && Cap.Plugins[name]) ? Cap.Plugins[name] : null;

  /* ---------------- Storage（Preferences / localStorage） ---------------- */
  const Pref = plugin('Preferences');
  const storage = {
    async get(key) {
      try {
        if (Pref) { const r = await Pref.get({ key }); return r && r.value ? JSON.parse(r.value) : null; }
        const v = localStorage.getItem(key); return v ? JSON.parse(v) : null;
      } catch (e) { return null; }
    },
    async set(key, val) {
      const s = JSON.stringify(val);
      try {
        if (Pref) { await Pref.set({ key, value: s }); return; }
        localStorage.setItem(key, s);
      } catch (e) {}
    },
    async remove(key) {
      try { if (Pref) { await Pref.remove({ key }); return; } localStorage.removeItem(key); } catch (e) {}
    }
  };

  /* ---------------- Toast ---------------- */
  const ToastP = plugin('Toast');
  const toast = async (msg) => {
    if (ToastP) { try { await ToastP.show({ text: msg, duration: 'short' }); return; } catch (e) {} }
    // 回退到 app.js 的 toast，由 UI 层注入
    if (window.__uiToast) window.__uiToast(msg);
  };

  /* ---------------- Status Bar ---------------- */
  const SB = plugin('StatusBar');
  const statusBar = {
    async setStyle(dark) {
      if (!SB) return;
      try { await SB.setStyle({ style: dark ? 'DARK' : 'LIGHT' }); } catch (e) {}
    }
  };

  /* ---------------- Share ---------------- */
  const ShareP = plugin('Share');
  const share = {
    async send({ title, text, url }) {
      if (ShareP) { try { await ShareP.share({ title, text, url, dialogTitle: title }); return true; } catch (e) {} }
      if (navigator.share) { try { await navigator.share({ title, text, url }); return true; } catch (e) {} }
      try { await navigator.clipboard.writeText(`${title}\n${text}\n${url || ''}`); toast('内容已复制到剪贴板'); return true; } catch (e) {}
      toast('当前环境暂不支持分享'); return false;
    }
  };

  /* ---------------- Camera ---------------- */
  const CamP = plugin('Camera');
  const camera = {
    /**
     * 拍摄一张头皮采集图，返回 { dataUrl, source }
     * 优先 Capacitor Camera → getUserMedia 抓帧 → Mock 渐变图
     */
    async capture() {
      // Capacitor 原生
      if (CamP) {
        try {
          const photo = await CamP.getPhoto({
            quality: 80,
            allowEditing: false,
            resultType: 'dataUrl',
            source: 'CAMERA',
            saveToGallery: false,
            direction: 'REAR'
          });
          if (photo && photo.dataUrl) return { dataUrl: photo.dataUrl, source: 'native' };
        } catch (e) { /* 用户取消或失败 → 走 web/mock */ }
      }
      // Web getUserMedia
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.isSecureContext !== false) {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
          const video = document.createElement('video');
          video.srcObject = stream; video.playsInline = true; video.muted = true;
          await video.play();
          await new Promise(r => setTimeout(r, 350));
          const c = document.createElement('canvas');
          c.width = video.videoWidth || 640; c.height = video.videoHeight || 480;
          c.getContext('2d').drawImage(video, 0, 0, c.width, c.height);
          stream.getTracks().forEach(t => t.stop());
          return { dataUrl: c.toDataURL('image/jpeg', 0.85), source: 'web' };
        } catch (e) { /* 权限拒绝 → mock */ }
      }
      // Mock
      return { dataUrl: mockScalpImage(), source: 'mock' };
    },
    /** 评估图像清晰度：返回 0-1 的得分，越高越清晰 */
    async sharpness(dataUrl) {
      try {
        const img = await loadImage(dataUrl);
        const c = document.createElement('canvas');
        const w = 96, h = 96 * (img.height / img.width || .75);
        c.width = w; c.height = h;
        const ctx = c.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        const d = ctx.getImageData(0, 0, w, h).data;
        // 简单 Laplacian-like 方差
        let sum = 0, sum2 = 0, n = 0;
        for (let y = 1; y < h - 1; y++) {
          for (let x = 1; x < w - 1; x++) {
            const i = (y * w + x) * 4;
            const g = (d[i] + d[i+1] + d[i+2]) / 3;
            const gl = (d[i-4] + d[i-3] + d[i-2]) / 3;
            const gr = (d[i+4] + d[i+5] + d[i+6]) / 3;
            const gu = (d[i-w*4] + d[i-w*4+1] + d[i-w*4+2]) / 3;
            const gd = (d[i+w*4] + d[i+w*4+1] + d[i+w*4+2]) / 3;
            const lap = Math.abs(4 * g - gl - gr - gu - gd);
            sum += lap; sum2 += lap * lap; n++;
          }
        }
        const mean = sum / n;
        const v = Math.max(0, sum2 / n - mean * mean);
        return Math.min(1, v / 600);
      } catch (e) { return 0.7; }
    }
  };

  function loadImage(src) {
    return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
  }

  function mockScalpImage() {
    const c = document.createElement('canvas'); c.width = 480; c.height = 480;
    const x = c.getContext('2d');
    const g = x.createRadialGradient(240, 220, 40, 240, 240, 320);
    g.addColorStop(0, '#cbe7df'); g.addColorStop(1, '#7faea3');
    x.fillStyle = g; x.fillRect(0, 0, 480, 480);
    for (let i = 0; i < 90; i++) {
      x.fillStyle = `rgba(15,${50 + Math.random()*40},${40 + Math.random()*40},${.25 + Math.random()*.4})`;
      x.beginPath(); x.arc(Math.random()*480, Math.random()*480, 2 + Math.random()*8, 0, 6.28); x.fill();
    }
    for (let i = 0; i < 25; i++) {
      x.strokeStyle = `rgba(20,${60 + Math.random()*40},${50 + Math.random()*40},${.3 + Math.random()*.4})`;
      x.lineWidth = 1 + Math.random() * 1.4;
      x.beginPath();
      const sx = Math.random() * 480, sy = Math.random() * 480;
      x.moveTo(sx, sy); x.bezierCurveTo(sx + 30, sy + 30, sx + 60, sy + 10, sx + 90, sy + 50);
      x.stroke();
    }
    return c.toDataURL('image/jpeg', 0.82);
  }

  /* ---------------- Bluetooth ---------------- */
  const BLE = plugin('BluetoothLe');
  const NAME_PREFIX = 'Scalp-Detector';
  const bluetooth = {
    /** 搜索设备：返回 [{ id, name, rssi, signal }] */
    async scan(timeoutMs = 4000) {
      // Capacitor BLE
      if (BLE) {
        try {
          await BLE.initialize({ androidNeverForLocation: true });
          const devices = [];
          await BLE.requestLEScan({ namePrefix: NAME_PREFIX, allowDuplicates: false }, (r) => {
            const id = r.device && r.device.deviceId;
            const name = r.device && r.device.name;
            if (!id || !name) return;
            if (devices.find(d => d.id === id)) return;
            devices.push({ id, name, rssi: r.rssi || -70, signal: rssiToLabel(r.rssi || -70) });
          });
          await wait(timeoutMs);
          try { await BLE.stopLEScan(); } catch (e) {}
          return devices.length ? devices : mockDevices();
        } catch (e) { /* fallthrough */ }
      }
      // Web Bluetooth
      if (navigator.bluetooth && navigator.bluetooth.requestDevice) {
        try {
          const dev = await navigator.bluetooth.requestDevice({
            filters: [{ namePrefix: NAME_PREFIX }],
            optionalServices: ['battery_service']
          });
          return [{ id: dev.id, name: dev.name || 'Scalp-Detector A1', rssi: -55, signal: '信号强', _ref: dev }];
        } catch (e) { /* fallthrough */ }
      }
      // Mock
      await wait(900);
      return mockDevices();
    },
    /** 连接设备：返回 { id, name, battery, signal } */
    async connect(device) {
      if (BLE && !device._ref) {
        try {
          await BLE.connect({ deviceId: device.id });
          let battery = 80 + Math.floor(Math.random() * 18);
          try {
            const v = await BLE.read({ deviceId: device.id, service: '0000180f-0000-1000-8000-00805f9b34fb', characteristic: '00002a19-0000-1000-8000-00805f9b34fb' });
            if (v && v.getUint8) battery = v.getUint8(0);
          } catch (e) {}
          return { id: device.id, name: device.name, battery, signal: device.signal || rssiToLabel(device.rssi || -65) };
        } catch (e) { throw e; }
      }
      if (device._ref && device._ref.gatt) {
        try {
          const server = await device._ref.gatt.connect();
          let battery = 82;
          try {
            const svc = await server.getPrimaryService('battery_service');
            const ch = await svc.getCharacteristic('battery_level');
            const v = await ch.readValue();
            battery = v.getUint8(0);
          } catch (e) {}
          return { id: device.id, name: device.name, battery, signal: device.signal };
        } catch (e) { throw e; }
      }
      // Mock：信号弱 70% 概率失败
      if ((device.signal || '').includes('弱') && Math.random() < 0.7) {
        const err = new Error('connect-failed'); err.code = 'WEAK_SIGNAL'; throw err;
      }
      await wait(700);
      return { id: device.id, name: device.name, battery: 82, signal: device.signal };
    },
    async disconnect(deviceId) {
      if (BLE && deviceId) { try { await BLE.disconnect({ deviceId }); } catch (e) {} }
    }
  };

  function rssiToLabel(rssi) {
    if (rssi >= -60) return '信号强';
    if (rssi >= -78) return '信号中';
    return '信号弱';
  }
  function mockDevices() {
    return [
      { id: 'mock-a1', name: 'Scalp-Detector A1', rssi: -55, signal: '信号强' },
      { id: 'mock-b2', name: 'Scalp-Detector B2', rssi: -72, signal: '信号中' },
      { id: 'mock-c3', name: 'Scalp-Detector C3', rssi: -88, signal: '信号弱' }
    ];
  }
  function wait(ms) { return new Promise(r => setTimeout(r, ms)); }

  window.Platform = { storage, bluetooth, camera, share, toast, statusBar, isNative, env };
})();
