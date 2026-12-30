(function () {
  'use strict';

  var Store = window.NanyaStore;

  function statusBadge(status) {
    var map = {
      requested: { cls: 'pill-amber', label: 'Open Request' },
      accepted: { cls: 'pill-brand', label: 'Matched' },
      in_progress: { cls: 'pill-live', label: 'In Progress' },
      completed: { cls: 'pill-live', label: 'Completed' },
      cancelled: { cls: 'pill-danger', label: 'Cancelled' }
    };
    var info = map[status] || { cls: 'pill-muted', label: status };
    return '<span class="pill ' + info.cls + '">' + Store.escapeHTML(info.label) + '</span>';
  }

  function getActiveTeacher(state) {
    return state.teacherProfile || {
      name: 'Kenechukwu Obi',
      phone: '0809 441 7720',
      area: 'GRA Enugu',
      primarySubject: 'Mathematics',
      hourlyRate: 5500,
      online: true
    };
  }

  function render() {
    var state = Store.getState();
    var profile = state.teacherProfile;
    var teacher = getActiveTeacher(state);
    var isOnline = profile ? Boolean(profile.online) : true;

    document.getElementById('teacherDemoBanner').classList.toggle('hidden', Boolean(profile));

    if (profile) {
      document.getElementById('teacherGreeting').textContent = 'Welcome, ' + profile.name;
      document.getElementById('teacherMeta').innerHTML =
        '<span class="pill pill-brand">' + Store.escapeHTML(profile.area) + ', Enugu</span>' +
        '<span class="pill pill-live">NIN Verified</span>' +
        '<span>' + Store.escapeHTML(profile.primarySubject) + (profile.extraSubjects ? ' • ' + Store.escapeHTML(profile.extraSubjects) : '') + '</span>';
    } else {
      document.getElementById('teacherGreeting').textContent = 'Teacher Portal';
      document.getElementById('teacherMeta').innerHTML =
        '<span class="pill pill-brand">Enugu</span>' +
        '<span>Previewing Enugu requests — sign up or load demo teacher</span>';
    }

    var toggleBtn = document.getElementById('onlineToggleBtn');
    toggleBtn.classList.toggle('is-online', isOnline);
    toggleBtn.setAttribute('aria-pressed', isOnline ? 'true' : 'false');
    document.getElementById('onlineToggleLabel').textContent = isOnline
      ? 'Online — Receiving Enugu requests'
      : 'Offline — Paused';
    document.getElementById('offlineNotice').classList.toggle('hidden', isOnline);

    var declined = Array.isArray(state.declinedRequestIds) ? state.declinedRequestIds : [];
    var openRequests = state.requests.filter(function (r) {
      return r.status === 'requested' && declined.indexOf(r.id) === -1;
    });

    var myLessons = state.requests.filter(function (r) {
      if (r.status === 'requested' || r.status === 'cancelled') return false;
      if (!profile) return true;
      return r.assignedTeacherName === profile.name;
    });

    var completedLessons = myLessons.filter(function (r) { return r.status === 'completed'; });
    var totalEarnings = completedLessons.reduce(function (sum, r) {
      return sum + (r.pricing ? r.pricing.teacherPayout : 0);
    }, 0);
    var milestonePct = Math.min(100, Math.round((completedLessons.length / Store.TARGET_LESSONS_FOR_TEACHER) * 100));

    document.getElementById('metricOpen').textContent = String(openRequests.length);
    document.getElementById('metricDone').textContent = String(completedLessons.length);
    document.getElementById('metricEarnings').textContent = Store.formatNaira(totalEarnings);
    document.getElementById('teacherMilestoneBar').style.width = milestonePct + '%';
    document.getElementById('teacherMilestoneSub').textContent =
      completedLessons.length + ' / ' + Store.TARGET_LESSONS_FOR_TEACHER + ' lessons to Top Tutor badge';

    document.getElementById('openReqBadge').textContent = openRequests.length + ' open';
    document.getElementById('myLessonsBadge').textContent = myLessons.length + (myLessons.length === 1 ? ' lesson' : ' lessons');

    renderUpdates(state.updates);
    renderIncoming(openRequests, isOnline);
    renderMyLessons(myLessons, state.progressLogs);
  }

  function renderUpdates(updates) {
    var el = document.getElementById('teacherUpdatesList');
    if (!updates || updates.length === 0) {
      el.innerHTML = '<div class="empty-box">No updates yet.</div>';
      return;
    }
    el.innerHTML = updates.slice(0, 6).map(function (u) {
      return (
        '<div class="update-item">' +
          '<div class="update-title">' + Store.escapeHTML(u.title) + '</div>' +
          '<div class="update-msg">' + Store.escapeHTML(u.message) + '</div>' +
          '<div class="update-time">' + Store.escapeHTML(Store.formatTimeLabel(u.createdAt)) + '</div>' +
        '</div>'
      );
    }).join('');
  }

  function renderIncoming(openRequests, isOnline) {
    var el = document.getElementById('incomingRequestsList');
    if (openRequests.length === 0) {
      el.innerHTML =
        '<div class="empty-box">' +
          '<strong>All caught up!</strong><br>' +
          'New requests from Enugu parents will appear here automatically.' +
        '</div>';
      return;
    }

    el.innerHTML = openRequests.map(function (r) {
      return (
        '<article class="item-card' + (isOnline ? '' : ' is-dimmed') + '">' +
          '<div class="item-card-head">' +
            '<div>' +
              '<div class="item-title">' + Store.escapeHTML(r.subject) + ' • ' + Store.escapeHTML(r.area) + '</div>' +
              '<div class="item-sub">' + Store.escapeHTML(r.id) + ' • Parent: ' + Store.escapeHTML(r.parentName) + ' • Student: ' + Store.escapeHTML(r.studentName) + '</div>' +
            '</div>' +
            '<span class="pill pill-live">' + (r.mode === 'online' ? 'Online' : 'In-Person') + '</span>' +
          '</div>' +
          '<div class="item-details">' +
            '<div>Level: <strong>' + Store.escapeHTML(r.studentLevel) + '</strong> • Duration: <strong>' + r.duration + (r.duration === 1 ? ' hr' : ' hrs') + '</strong> • ' + Store.escapeHTML(r.date) + ' (' + Store.escapeHTML(r.time) + ')</div>' +
            '<div>Topic: ' + Store.escapeHTML(r.topic) + '</div>' +
          '</div>' +
          '<div class="item-foot">' +
            '<div>' +
              '<span style="font-size:0.78rem; color:var(--muted); display:block;">Your payout</span>' +
              '<strong style="font-size:1.05rem;">' + Store.formatNaira(r.pricing.teacherPayout) + '</strong>' +
            '</div>' +
            '<div class="item-actions">' +
              '<button type="button" class="btn btn-outline btn-sm" data-decline-req="' + Store.escapeHTML(r.id) + '">Decline</button>' +
              '<button type="button" class="btn btn-primary btn-sm" data-accept-req="' + Store.escapeHTML(r.id) + '"' + (isOnline ? '' : ' disabled') + '>Accept Request</button>' +
            '</div>' +
          '</div>' +
        '</article>'
      );
    }).join('');
  }

  function renderMyLessons(lessons, progressLogs) {
    var el = document.getElementById('myLessonsList');
    if (lessons.length === 0) {
      el.innerHTML =
        '<div class="empty-box">' +
          'Accepted lessons will appear here so you can start, finish, and log student progress.' +
        '</div>';
      return;
    }

    el.innerHTML = lessons.map(function (r) {
      var log = progressLogs.find(function (l) { return l.requestId === r.id; });
      var actionBlock = '';

      if (r.status === 'accepted') {
        actionBlock =
          '<div class="item-foot">' +
            '<div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">' +
              '<strong>' + Store.formatNaira(r.pricing.teacherPayout) + '</strong>' +
              '<span class="pin-inline">PIN ' + Store.escapeHTML(r.pin) + '</span>' +
            '</div>' +
            '<button type="button" class="btn btn-dark btn-sm" data-start-lesson="' + Store.escapeHTML(r.id) + '">Start Lesson</button>' +
          '</div>';
      } else if (r.status === 'in_progress') {
        actionBlock =
          '<form class="complete-form" data-complete-form="' + Store.escapeHTML(r.id) + '">' +
            '<div style="font-weight:800; font-size:0.9rem;">Complete Lesson &amp; Log Student Progress</div>' +
            '<div class="form-grid-2">' +
              '<div class="field">' +
                '<label class="field-label">Topic covered *</label>' +
                '<input class="input" name="topic" type="text" required value="' + Store.escapeHTML(r.topic) + '">' +
              '</div>' +
              '<div class="field">' +
                '<label class="field-label">Score / result *</label>' +
                '<input class="input" name="score" type="text" required placeholder="e.g. 85%">' +
              '</div>' +
            '</div>' +
            '<div class="form-grid-2">' +
              '<div class="field">' +
                '<label class="field-label">Progress rating</label>' +
                '<select class="select" name="statusLabel">' +
                  '<option value="Excellent">Excellent</option>' +
                  '<option value="Good" selected>Good</option>' +
                  '<option value="Needs Practice">Needs Practice</option>' +
                '</select>' +
              '</div>' +
              '<div class="field">' +
                '<label class="field-label">Note for parent *</label>' +
                '<input class="input" name="note" type="text" required placeholder="What went well &amp; next focus">' +
              '</div>' +
            '</div>' +
            '<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">' +
              '<span style="font-size:0.84rem; color:var(--muted);">Payout on completion: <strong>' + Store.formatNaira(r.pricing.teacherPayout) + '</strong></span>' +
              '<button type="submit" class="btn btn-primary btn-sm">Finish Lesson &amp; Save Progress</button>' +
            '</div>' +
          '</form>';
      } else if (r.status === 'completed' && log) {
        actionBlock =
          '<div class="progress-log-card">' +
            '<div class="progress-log-head">' +
              '<strong style="font-size:0.86rem;">Progress logged: ' + Store.escapeHTML(log.topic) + '</strong>' +
              '<span class="pill pill-live">' + Store.escapeHTML(log.score) + ' • ' + Store.escapeHTML(log.statusLabel) + '</span>' +
            '</div>' +
            '<div style="font-size:0.82rem; color:var(--muted);">' + Store.escapeHTML(log.note) + '</div>' +
            '<div style="font-size:0.8rem; font-weight:700; color:var(--brand);">Earned: ' + Store.formatNaira(r.pricing.teacherPayout) + '</div>' +
          '</div>';
      }

      return (
        '<article class="item-card">' +
          '<div class="item-card-head">' +
            '<div>' +
              '<div class="item-title">' + Store.escapeHTML(r.subject) + ' — ' + Store.escapeHTML(r.studentName) + '</div>' +
              '<div class="item-sub">' + Store.escapeHTML(r.id) + ' • ' + Store.escapeHTML(r.parentName) + ' • ' + Store.escapeHTML(r.area) + '</div>' +
            '</div>' +
            statusBadge(r.status) +
          '</div>' +
          (r.status !== 'completed'
            ? '<div class="item-details">' +
                '<div>Location: <strong>' + Store.escapeHTML(r.address || r.area) + '</strong> • ' + Store.escapeHTML(r.date) + ' (' + Store.escapeHTML(r.time) + ')</div>' +
                '<div>Parent contact: <strong>' + Store.escapeHTML(r.parentPhone || 'Provided') + '</strong> • Topic: ' + Store.escapeHTML(r.topic) + '</div>' +
              '</div>'
            : '') +
          Store.renderStepperHTML(r.status) +
          actionBlock +
        '</article>'
      );
    }).join('');
  }

  function bindEvents() {
    document.getElementById('loadDemoTeacherBtn').addEventListener('click', function () {
      Store.useDemoTeacher();
      Store.showToast('Demo Enugu teacher account loaded!');
      render();
    });

    document.getElementById('onlineToggleBtn').addEventListener('click', function () {
      var state = Store.getState();
      if (!state.teacherProfile) {
        Store.useDemoTeacher();
        state = Store.getState();
      }
      var nextOnline = !state.teacherProfile.online;
      Store.toggleTeacherOnline(nextOnline);
      Store.showToast(nextOnline ? 'You are online and receiving Enugu requests.' : 'You are now offline.');
      render();
    });

    document.getElementById('incomingRequestsList').addEventListener('click', function (e) {
      var acceptBtn = e.target.closest('[data-accept-req]');
      if (acceptBtn) {
        var state = Store.getState();
        if (!state.teacherProfile) {
          Store.useDemoTeacher();
          state = Store.getState();
        }
        var id = acceptBtn.getAttribute('data-accept-req');
        Store.acceptRequest(id, state.teacherProfile);
        Store.showToast('Accepted ' + id + '! Added to My Lessons.');
        render();
        return;
      }

      var declineBtn = e.target.closest('[data-decline-req]');
      if (declineBtn) {
        var decId = declineBtn.getAttribute('data-decline-req');
        Store.declineRequest(decId);
        Store.showToast('Request ' + decId + ' declined.');
        render();
      }
    });

    document.getElementById('myLessonsList').addEventListener('click', function (e) {
      var startBtn = e.target.closest('[data-start-lesson]');
      if (!startBtn) return;
      var id = startBtn.getAttribute('data-start-lesson');
      Store.startLesson(id);
      Store.showToast('Lesson ' + id + ' started! Log progress when finished.');
      render();
    });

    document.getElementById('myLessonsList').addEventListener('submit', function (e) {
      var form = e.target.closest('[data-complete-form]');
      if (!form) return;
      e.preventDefault();
      var id = form.getAttribute('data-complete-form');
      var topic = form.topic.value.trim();
      var score = form.score.value.trim();
      var note = form.note.value.trim();
      if (!topic || !score || !note) {
        Store.showToast('Please enter topic, score, and note for the parent.');
        return;
      }
      Store.completeLesson(id, {
        topic: topic,
        score: score,
        statusLabel: form.statusLabel.value,
        note: note
      });
      Store.showToast('Lesson completed! Progress saved for the parent.');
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
    bindEvents();
    render();
  }

  init();
})();
