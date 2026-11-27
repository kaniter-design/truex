const wait = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  const results = [];
  const check = (name, condition) => results.push({ name, pass: !!condition });
  const click = (a, v) => {
    const b = [...app.querySelectorAll('button[data-a]')].find(
      (x) => x.dataset.a === a && (v === undefined || x.dataset.v === v)
    );
    if (!b) throw Error(`missing button ${a}:${v}`);
    b.click();
  };

  try {
    // 1. All 8 Adaptive Home Presets + Horizontal Overflow
    for (const preset of Object.keys(DICT.th.presets)) {
      reset(preset);
      check(`preset ${preset}`, !!app.querySelector('main') && !!app.querySelector('nav'));
      check(`no horizontal overflow ${preset}`, $('main').scrollWidth <= $('main').clientWidth + 1);
    }

    // 2. T1: Visible summary above the fold + honest status
    reset('mixed');
    const st = app.querySelector('.status');
    const mainEl = app.querySelector('main');
    check('T1 visible summary', !!st && st.getBoundingClientRect().bottom <= mainEl.getBoundingClientRect().bottom);
    reset('offline');
    check('T1 offline not safe', !app.querySelector('.status.safe') && !!app.querySelector('.status.warn'));

    // 3. T2: CCTV Live, Sound, Talk, Zoom, Switch, Multi-Camera
    reset('mixed');
    click('live', 'c1');
    check('T2 direct camera', route === 'live' && selectedId === 'c1');
    click('sound');
    check('T2 sound toggle', S.liveSession.sound === true);
    click('talk');
    check('T2 talk toggle', S.liveSession.talk === true && !!app.querySelector('.talk-banner'));
    click('zoom');
    check('T2 zoom 2x', S.liveSession.zoom === 2);
    click('switch');
    check('T2 switch camera', selectedId === 'c2');
    click('allcams');
    check('T2 multi camera view', app.querySelectorAll('.camera').length === 2);

    // 4. T3: Shared Bulb State, Brightness, Plug Toggle, Command Failure, Lock Confirmation
    reset('mixed');
    click('nav', 'devices');
    click('toggle', 'b1');
    await wait(420);
    check('T3 bulb off', !getDev('b1').on);
    click('nav', 'home');
    check('T3 shared home summary', app.textContent.includes('ไฟเปิด 0'));

    click('nav', 'devices');
    click('toggle', 'p1');
    await wait(420);
    check('T3 plug on', getDev('p1').on);
    S.failNext = true;
    click('toggle', 'p1');
    await wait(420);
    check('T3 command failure preserves state', getDev('p1').on && feedback.includes('ไม่สำเร็จ'));

    click('detail', 'b1');
    if (!getDev('b1').on) {
      click('toggle', 'b1');
      await wait(420);
    }
    const slider = app.querySelector('[data-bright]');
    slider.value = 36;
    slider.dispatchEvent(new Event('change', { bubbles: true }));
    await wait(420);
    check('T3 bulb brightness', getDev('b1').brightness === 36);

    click('nav', 'devices');
    click('detail', 'l1');
    click('lock', 'l1');
    check('T3 unlock confirmation modal', !!app.querySelector('[role="dialog"]'));
    click('confirmUnlock', 'l1');
    await wait(420);
    check('T3 unlock state', !getDev('l1').locked);

    // 5. T4: Empty state first device (Manual + Fail/Retry, QR, Nearby)
    reset('empty');
    click('add');
    click('method', 'manual');
    click('choose', 'bulb');
    S.failNext = true;
    click('pair');
    await wait(580);
    check('T4 pair failure', addFlow.step === 5 && S.devices.length === 0);
    click('pairRetry');
    await wait(580);
    check('T4 first device added', S.devices.length === 1 && addFlow.step === 4);

    for (const method of ['qr', 'nearby']) {
      reset('empty');
      click('add');
      click('method', method);
      click('choose', 'camera');
      click('pair');
      await wait(580);
      check(`T4 add ${method}`, S.devices.length === 1 && addFlow.step === 4);
    }

    // 6. Offline recovery & Sensor Alert
    reset('offline');
    click('live', 'c1');
    check('offline state shown', app.textContent.includes('ออฟไลน์'));
    click('retry', 'c1');
    check('offline recover', getDev('c1').online);

    reset('alert');
    click('nav', 'notifications');
    click('readAll');
    check('notifications read all', unreadCount() === 0);
    click('nav', 'home');
    check('read does not clear hazard', getDev('s1').triggered && !!app.querySelector('.status.alert'));

    reset('mixed');
    click('nav', 'notifications');
    click('event', S.events[0].id);
    check('notification detail', route === 'event' && S.events[0].read);
    click('detail', 'c1');
    click('back');
    check('event back', route === 'event');

    // 7. Settings: Home Rename, Rooms, Members, Alerts, Dark Mode, Large Text, Language TH/EN, Automation
    click('nav', 'settings');
    click('setting', 'homeName');
    $('#homeName').value = 'บ้านทดสอบ';
    click('saveHome');
    click('nav', 'home');
    check('settings home rename', S.homeName === 'บ้านทดสอบ' && app.textContent.includes('บ้านทดสอบ'));

    click('nav', 'settings');
    click('setting', 'rooms');
    $('#newItem').value = 'โรงจอดรถ';
    click('addItem', 'rooms');
    check('settings add room', S.rooms.includes('โรงจอดรถ'));
    click('back');
    click('setting', 'members');
    $('#newItem').value = 'คุณแม่';
    click('addItem', 'members');
    check('settings add member', S.members.includes('คุณแม่'));
    click('back');
    click('setting', 'prefs');
    click('pref', 'alerts');
    check('settings alerts toggle', !S.prefs.alerts);
    click('back');
    click('setting', 'display');
    click('pref', 'dark');
    check('settings dark mode', app.classList.contains('dark'));
    click('pref', 'large');
    check('settings large text', app.classList.contains('large'));
    click('back');
    click('setting', 'language');
    click('language', 'en');
    check('settings language EN', S.prefs.language === 'en' && app.querySelector('nav').textContent.includes('Home'));
    click('language', 'th');

    click('nav', 'devices');
    click('automation');
    check('secondary automation route', route === 'automation');

    // 8. Ergonomics on Home (mixed, light, standard text)
    reset('mixed');
    const controls = [...app.querySelectorAll('button')].map((b) => b.getBoundingClientRect());
    check('44px touch targets', controls.every((r) => r.width >= 44 && r.height >= 44));

    const texts = [...app.querySelectorAll('*')].filter(
      (e) => e.childNodes.length && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())
    );
    check('minimum font >=12px', texts.every((e) => parseFloat(getComputedStyle(e).fontSize) >= 12));

    const scrollRatio = +($('main').scrollHeight / $('main').clientHeight).toFixed(2);
    const coreRatio=+(($('#tx-commercial').offsetTop-$('main').offsetTop)/$('main').clientHeight).toFixed(2);
    check('core scroll ratio <= 1.6',coreRatio<=1.6);

    // Visual refinement regression: semantic icon SVGs, control geometry and state integrity.
    check('offline SVG icon paths', [...app.querySelectorAll('svg.ico')].every(e=>!!e.querySelector('path[d]')));
    getDev('b1').online=false;render();
    check('offline light count explicit unknown', app.textContent.includes('ไม่ทราบ 1') && !!app.querySelector('.status.warn'));
    reset('mixed');getDev('b1').online=false;click('nav','devices');click('automation');click('runScene','sc1');
    check('scene leaves offline device unchanged',getDev('b1').on && feedback.includes('ออฟไลน์'));
    reset('mixed');click('nav','devices');click('automation');S.failNext=true;click('runScene','sc1');
    check('scene respects simulated command failure',getDev('b1').on && feedback.includes('ไม่สำเร็จ'));
    reset('mixed');click('nav','settings');click('setting','rooms');click('removeItem','rooms:1');
    check('room deletion keeps devices assigned',S.devices.every(d=>S.rooms.includes(d.room)));
    for(const screen of ['devices','notifications','settings','live','allcams','add','detail']){
      reset('mixed');route=screen;selectedId=screen==='detail'?'b1':'c1';if(screen==='add')addFlow={step:0};render();
      check('44px controls '+screen,[...app.querySelectorAll('button')].every(b=>{let r=b.getBoundingClientRect();return r.width>=44&&r.height>=44}));
      check('no horizontal overflow '+screen,$('main').scrollWidth<=$('main').clientWidth+1);
    }
    reset('mixed');S.prefs.dark=true;S.prefs.large=true;render();
    check('dark large no horizontal overflow',$('main').scrollWidth<=$('main').clientWidth+1);
    reset('mixed');
    results.push({
      viewport: [innerWidth, innerHeight],
      scrollRatio,coreRatio,
      buttonCount: controls.length,
      textCount: texts.length,
    });
  } catch (e) {
    results.push({ error: e.message, stack: e.stack });
  }

  const out = document.createElement('pre');
  out.id = 'qa-result';
  out.textContent = JSON.stringify(results);
  document.body.append(out);
})();
