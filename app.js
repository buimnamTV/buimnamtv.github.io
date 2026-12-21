// 부임남TV 홈페이지: data.json(하루 1회 자동 갱신)을 읽어 숫자와 영상 목록을 채웁니다.
(function () {
  var data = null;
  var current = 'popular';

  function man(n) {
    // 140000 -> "14만", 11000 -> "1.1만", 8200 -> "8,200"
    if (n >= 100000) return Math.floor(n / 10000) + '만';
    if (n >= 10000) return (Math.floor(n / 1000) / 10).toString().replace(/\.0$/, '') + '만';
    return n.toLocaleString('ko-KR');
  }
  function floorTo(n, unit) { return Math.floor(n / unit) * unit; }

  function setText(id, text) {
    var el = document.getElementById(id);
    if (el && text) el.textContent = text;
  }

  function renderStats(d) {
    if (d.subscriberCount) setText('stat-subs', floorTo(d.subscriberCount, 100).toLocaleString('ko-KR') + '+');
    if (d.videoCount) setText('stat-videos', floorTo(d.videoCount, 10).toLocaleString('ko-KR') + '+');
    if (d.totalViewCount) setText('stat-views', (Math.floor(d.totalViewCount / 1000) / 10).toFixed(1) + '만+');
  }

  function renderVideos() {
    var list = document.getElementById('video-list');
    var items = data && data[current];
    if (!list || !items || !items.length) return;
    list.innerHTML = '';
    items.slice(0, 3).forEach(function (v) {
      var a = document.createElement('a');
      a.className = 'vid';
      a.href = 'https://www.youtube.com/watch?v=' + encodeURIComponent(v.id);
      a.target = '_blank';
      a.rel = 'noopener';
      var t = document.createElement('div');
      t.className = 'thumb';
      t.style.backgroundImage = 'url("' + v.thumbnail + '")';
      var box = document.createElement('div');
      var title = document.createElement('div');
      title.className = 'vt';
      title.textContent = v.title;
      var meta = document.createElement('div');
      meta.className = 'vm';
      meta.textContent = '조회수 ' + man(v.viewCount) + (current === 'latest' ? ' · ' + v.publishedAt.slice(0, 10).replace(/-/g, '.') : '');
      box.appendChild(title);
      box.appendChild(meta);
      a.appendChild(t);
      a.appendChild(box);
      list.appendChild(a);
    });
  }

  document.querySelectorAll('.tab').forEach(function (btn) {
    btn.addEventListener('click', function () {
      current = btn.getAttribute('data-tab');
      document.querySelectorAll('.tab').forEach(function (b) {
        b.classList.toggle('on', b === btn);
        b.setAttribute('aria-selected', b === btn ? 'true' : 'false');
      });
      renderVideos();
    });
  });

  fetch('data.json', { cache: 'no-cache' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (d) {
      if (!d || !d.updatedAt) return; // 아직 첫 갱신 전이면 화면의 기본값을 그대로 둡니다
      data = d;
      renderStats(d);
      renderVideos();
      setText('updated', '유튜브 정보 ' + d.updatedAt.slice(0, 10).replace(/-/g, '.') + ' 기준 자동 갱신');
    })
    .catch(function () {});
})();

// 광고 문의: 메일 앱이 없는 PC를 위해 이메일 주소 복사 버튼
(function () {
  var btn = document.getElementById('copy-email');
  var msg = document.getElementById('copy-msg');
  if (!btn) return;
  var email = 'kcj45253@gmail.com';
  function done(ok) {
    msg.textContent = ok ? '이메일 주소가 복사되었습니다. 메일에 붙여넣어 보내주세요.' : email + ' 로 메일 보내주세요.';
  }
  btn.addEventListener('click', function () {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(email).then(function () { done(true); }, function () { done(false); });
    } else {
      var t = document.createElement('textarea');
      t.value = email; document.body.appendChild(t); t.select();
      var ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(t); done(ok);
    }
  });
})();

// 매도 매물 접수: 구글 폼 준비 전 안내
(function () {
  var btn = document.getElementById('sell-btn');
  var msg = document.getElementById('sell-msg');
  if (!btn || !msg) return;
  btn.addEventListener('click', function () {
    msg.textContent = '현재 준비중입니다.';
  });
})();

// 방문자 분석: 어떤 버튼을 눌렀는지 GoatCounter에 이벤트로 기록합니다
(function () {
  var rules = [
    ['open.kakao.com', '오픈톡방'],
    ['forms.gle/Daqvm5yPrcMmPUtB8', '부동산 상담문의'],
    ['1FAIpQLSfZh--NRO3eD', '광고 협업 문의'],
    ['1FAIpQLScFiuZOcQ4p', '내 집 내놓기'],
    ['class101.net', '클래스101'],
    ['blog.naver.com/ohssung', '블로그 ohssung'],
    ['blog.naver.com/kkim-ootj', '블로그 kkim-ootj'],
    ['instagram.com', '인스타그램'],
    ['youtube.com/watch', '유튜브 영상'],
    ['youtube.com/playlist', '유튜브 시리즈'],
    ['youtube.com', '유튜브 채널'],
    ['tel:', '전화']
  ];
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || !window.goatcounter || !window.goatcounter.count) return;
    var href = a.getAttribute('href');
    for (var i = 0; i < rules.length; i++) {
      if (href.indexOf(rules[i][0]) !== -1) {
        window.goatcounter.count({ path: '클릭: ' + rules[i][1], title: rules[i][1], event: true });
        return;
      }
    }
  });
})();
