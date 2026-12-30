(function () {
  'use strict';

  var Store = window.NanyaStore;
  var reqMode = 'in-person';
  var reqWhen = 'now';
  var reqDuration = 1;

  function fillSelect(el, items) {
    el.innerHTML = items.map(function (item) {
      return '<option value="' + Store.escapeHTML(item) + '">' + Store.escapeHTML(item) + '</option>';
    }).join('');
  }

  function statusBadge(status) {
    var map = {
      requested: { cls: 'pill-amber', label: 'Waiting for Teacher' },
      accepted: { cls: 'pill-brand', label: 'Tutor Matched' },
      in_progress: { cls: 'pill-live', label: 'In Progress' },
      completed: { cls: 'pill-live', label: 'Completed' },
      cancelled: { cls: 'pill-danger', label: 'Cancelled' }
    };
    var info = map[status] || { cls: 'pill-muted', label: status };
    return '<span class="pill ' + info.cls + '">' + Store.escapeHTML(info.label) + '</span>';
  }

  function updatePricePreview() {
    var subject = document.getElementById('reqSubject').value;
    var p = Store.calcRequestPricing(subject, reqMode, reqDuration);
    document.getElementById('reqPriceBox').innerHTML =
      '<div class="price-row"><span>Tuition (' + Store.formatNaira(p.hourlyRate) + ' × ' + reqDuration + (reqDuration === 1 ? ' hr' : ' hrs') + ')</span><span>' + Store.formatNaira(p.tuition) + '</span></div>' +
      '<div class="price-row"><span>Enugu transport' + (reqMode === 'online' ? ' (online)' : '') + '</span><span>' + Store.formatNaira(p.transport) + '</span></div>' +
      '<div class="price-row"><span>Service fee (5%)</span><span>' + Store.formatNaira(p.serviceFee) + '</span></div>' +
      '<div class="price-row is-total"><span>Total upfront</span><span>' + Store.formatNaira(p.total) + '</span></div>';

    document.getElementById('inPersonFields').classList.toggle('hidden', reqMode === 'online');
  }

  function getRelevantRequests(state) {
    if (!state.parentProfile) {
      return state.requests.slice();
    }
    var targetName = state.parentProfile.name.toLowerCase();
    var mine = state.requests.filter(function (r) {
      return r.parentName.toLowerCase() === targetName;
    });
    // If parent is brand new and unchecked auto-request, show empty cleanly (or their own).
    return mine;
  }

  function getRelevantLogs(state) {
    if (!state.parentProfile) {
      return state.progressLogs.slice();
    }
    var targetName = state.parentProfile.name.toLowerCase();
    return state.progressLogs.filter(function (l) {
      return l.parentName.toLowerCase() === targetName;
    });
  }

  function render() {
    var state = Store.getState();
    var profile = state.parentProfile;
    var banner = document.getElementById('parentDemoBanner');

    banner.classList.toggle('hidden', Boolean(profile));

    if (profile) {
      document.getElementById('parentGreeting').textContent = 'Welcome, ' + profile.name;
      document.getElementById('parentMeta').innerHTML =
        '<span class="pill pill-brand">' + Store.escapeHTML(profile.area) + ', Enugu</span>' +
        '<span class="pill pill-muted">Student: ' + Store.escapeHTML(profile.studentName) + '</span>' +
        '<span>' + Store.escapeHTML(profile.studentLevel) + '</span>';

      document.getElementById('reqSubject').value = profile.subject || Store.SUBJECTS[0];
      document.getElementById('reqArea').value = profile.area || Store.AREAS[0];
    } else {
      document.getElementById('parentGreeting').textContent = 'Parent / Student Portal';
      document.getElementById('parentMeta').innerHTML =
        '<span class="pill pill-brand">Enugu</span>' +
        '<span>Previewing sample Enugu activity — sign up or load demo parent</span>';
    }

    var reqs = getRelevantRequests(state);
    var logs = getRelevantLogs(state);

    var activeCount = reqs.filter(function (r) {
      return r.status === 'requested' || r.status === 'accepted' || r.status === 'in_progress';
    }).length;
    var completedCount = reqs.filter(function (r) {
      return r.status === 'completed';
    }).length;
    var progressPct = Math.min(100, Math.round((completedCount / Store.TARGET_LESSONS_FOR_PARENT) * 100));

    document.getElementById('metricActive').textContent = String(activeCount);
    document.getElementById('metricCompleted').textContent = String(completedCount);
    document.getElementById('metricProgress').textContent = progressPct + '%';
    document.getElementById('metricProgressBar').style.width = progressPct + '%';

    var latestScore = logs.length ? logs[0].score : null;
    document.getElementById('metricProgressSub').textContent = latestScore
      ? 'Latest score: ' + latestScore + ' • Target: ' + Store.TARGET_LESSONS_FOR_PARENT + ' lessons'
      : 'Target: ' + Store.TARGET_LESSONS_FOR_PARENT + ' completed lessons';

    document.getElementById('requestsCountPill').textContent = reqs.length + (reqs.length === 1 ? ' request' : ' requests');
    document.getElementById('progressLogCountPill').textContent = logs.length + ' logged';

    renderRequestsList(reqs);
    renderProgressLogs(logs);
    updatePricePreview();
  }

  function statusHintHTML(r) {
    if (r.status === 'requested') {
      return '<div class="status-hint is-muted">Waiting for an available Enugu teacher to accept your request.</div>';
    }
    if (r.status === 'accepted') {
      return '<div class="status-hint">Tutor matched! Share your Start PIN (<strong>' + Store.escapeHTML(r.pin) + '</strong>) only when ' + Store.escapeHTML(r.assignedTeacherName || 'your tutor') + ' arrives or joins online.</div>';
    }
    if (r.status === 'in_progress') {
      return '<div class="status-hint">Lesson is currently in progress. Progress notes will appear below once finished.</div>';
    }
    if (r.status === 'completed') {
      return '<div class="status-hint">Lesson completed. <a href="#progress-updates">View teacher progress update ↓</a></div>';
    }
    return '';
  }

  function renderRequestsList(reqs) {
    var listEl = document.getElementById('parentRequestsList');
    if (reqs.length === 0) {
      listEl.innerHTML =
        '<div class="empty-box">' +
          '<strong>No tutor requests yet.</strong><br>' +
          'Use the form on the left to request an in-person or online tutor in Enugu.' +
        '</div>';
      return;
    }

    listEl.innerHTML = reqs.map(function (r) {
      var canCancel = r.status === 'requested';
      var teacherLine = r.assignedTeacherName
        ? 'Teacher: <strong>' + Store.escapeHTML(r.assignedTeacherName) + '</strong> (' + Store.escapeHTML(r.assignedTeacherPhone || '') + ')'
        : 'Teacher: <em>Waiting for an Enugu teacher to accept…</em>';

      return (
        '<article class="item-card">' +
          '<div class="item-card-head">' +
            '<div>' +
              '<div class="item-title">' + Store.escapeHTML(r.subject) + '</div>' +
              '<div class="item-sub">' + Store.escapeHTML(r.id) + ' • ' + Store.escapeHTML(r.studentName) + ' • ' + Store.escapeHTML(r.area) + ' (' + (r.mode === 'online' ? 'Online' : 'In-Person') + ')</div>' +
            '</div>' +
            statusBadge(r.status) +
          '</div>' +

          Store.renderStepperHTML(r.status) +
          statusHintHTML(r) +

          '<div class="item-details">' +
            '<div>' + teacherLine + '</div>' +
            '<div>When: <strong>' + Store.escapeHTML(r.date) + ' (' + Store.escapeHTML(r.time) + ')</strong> • Duration: <strong>' + r.duration + (r.duration === 1 ? ' hr' : ' hrs') + '</strong></div>' +
            '<div>Topic: ' + Store.escapeHTML(r.topic) + '</div>' +
          '</div>' +

          '<div class="item-foot">' +
            '<div style="display:flex; flex-wrap:wrap; align-items:center; gap:10px;">' +
              '<strong>' + Store.formatNaira(r.pricing.total) + '</strong>' +
              (r.status !== 'cancelled'
                ? '<button type="button" class="pin-inline pin-btn" data-copy-pin="' + Store.escapeHTML(r.pin) + '" title="Click to copy Start PIN">PIN ' + Store.escapeHTML(r.pin) + ' <span class="pin-copy-hint">Copy</span></button>'
                : '') +
            '</div>' +
            '<div class="item-actions">' +
              (canCancel ? '<button type="button" class="btn btn-danger-outline btn-sm" data-cancel-req="' + Store.escapeHTML(r.id) + '">Cancel</button>' : '') +
            '</div>' +
          '</div>' +
        '</article>'
      );
    }).join('');
  }

  function renderProgressLogs(logs) {
    var el = document.getElementById('parentProgressList');
    if (logs.length === 0) {
      el.innerHTML =
        '<div class="empty-box">' +
          'Progress notes will appear here as soon as a teacher completes a lesson.' +
        '</div>';
      return;
    }

    el.innerHTML = logs.map(function (log) {
      return (
        '<div class="progress-log-card">' +
          '<div class="progress-log-head">' +
            '<strong>' + Store.escapeHTML(log.subject) + ' • ' + Store.escapeHTML(log.studentName) + '</strong>' +
            '<div style="display:flex; gap:6px; flex-wrap:wrap;">' +
              '<span class="pill pill-live">' + Store.escapeHTML(log.score) + '</span>' +
              '<span class="pill pill-brand">' + Store.escapeHTML(log.statusLabel) + '</span>' +
            '</div>' +
          '</div>' +
          '<div style="font-size:0.86rem; font-weight:700; color:var(--ink-soft);">Topic: ' + Store.escapeHTML(log.topic) + '</div>' +
          '<div style="font-size:0.85rem; color:var(--muted);">' + Store.escapeHTML(log.note) + '</div>' +
          '<div class="update-time">Logged by ' + Store.escapeHTML(log.teacherName) + ' • ' + Store.escapeHTML(Store.formatTimeLabel(log.date)) + '</div>' +
        '</div>'
      );
    }).join('');
  }

  function handleNewRequest(e) {
    e.preventDefault();
    var state = Store.getState();
    var errEl = document.getElementById('reqFormError');
    errEl.classList.add('hidden');

    var profile = state.parentProfile;
    if (!profile) {
      Store.useDemoParent();
      profile = Store.getState().parentProfile;
      Store.showToast('Using demo parent account (' + profile.name + ') to post request.');
    }

    var area = document.getElementById('reqArea').value;
    var address = document.getElementById('reqAddress').value.trim();
    if (reqMode === 'in-person' && !address) {
      address = area + ', Enugu';
    }

    var req = Store.createRequest({
      parentName: profile.name,
      parentPhone: profile.phone,
      studentName: profile.studentName,
      studentLevel: profile.studentLevel,
      subject: document.getElementById('reqSubject').value,
      mode: reqMode,
      area: area,
      address: address,
      when: reqWhen,
      date: document.getElementById('reqDate').value,
      time: document.getElementById('reqTime').value,
      duration: reqDuration,
      topic: document.getElementById('reqTopic').value.trim()
    });

    document.getElementById('reqTopic').value = '';
    document.getElementById('reqAddress').value = '';
    Store.showToast('Request ' + req.id + ' sent! Enugu teachers can see it now.');
    render();
  }

  function bindEvents() {
    document.getElementById('loadDemoParentBtn').addEventListener('click', function () {
      Store.useDemoParent();
      Store.showToast('Demo parent account loaded!');
      render();
    });

    document.getElementById('reqSubject').addEventListener('change', updatePricePreview);

    document.querySelectorAll('[data-req-mode]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        reqMode = btn.getAttribute('data-req-mode');
        document.querySelectorAll('[data-req-mode]').forEach(function (b) {
          b.classList.toggle('is-active', b === btn);
        });
        updatePricePreview();
      });
    });

    document.querySelectorAll('[data-req-when]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        reqWhen = btn.getAttribute('data-req-when');
        document.querySelectorAll('[data-req-when]').forEach(function (b) {
          b.classList.toggle('is-active', b === btn);
        });
        document.getElementById('reqScheduleFields').classList.toggle('hidden', reqWhen !== 'later');
      });
    });

    document.querySelectorAll('[data-req-duration]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        reqDuration = Number(btn.getAttribute('data-req-duration'));
        document.querySelectorAll('[data-req-duration]').forEach(function (b) {
          b.classList.toggle('is-active', b === btn);
        });
        updatePricePreview();
      });
    });

    document.getElementById('newRequestForm').addEventListener('submit', handleNewRequest);

    document.getElementById('parentRequestsList').addEventListener('click', function (e) {
      var pinBtn = e.target.closest('[data-copy-pin]');
      if (pinBtn) {
        var pin = pinBtn.getAttribute('data-copy-pin');
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(pin).catch(function () {});
        }
        Store.showToast('PIN ' + pin + ' copied!');
        return;
      }

      var btn = e.target.closest('[data-cancel-req]');
      if (!btn) return;
      var id = btn.getAttribute('data-cancel-req');
      Store.cancelRequest(id);
      Store.showToast('Request ' + id + ' cancelled.');
      render();
    });

    document.getElementById('resetDemoBtn').addEventListener('click', function () {
      Store.resetDemo();
      Store.showToast('Demo data reset.');
      render();
    });

    window.addEventListener('storage', function (e) {
      if (e.key === 'nanya_enugu_state_v1') {
        render();
      }
    });
  }

  function init() {
    Store.bindSharedHeader();
    fillSelect(document.getElementById('reqSubject'), Store.SUBJECTS);
    fillSelect(document.getElementById('reqArea'), Store.AREAS);
    document.getElementById('reqDate').value = Store.getTomorrowISO();
    document.getElementById('reqDate').min = Store.getTomorrowISO();
    bindEvents();
    render();
  }

  init();
})();
