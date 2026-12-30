(function () {
  'use strict';

  var STORAGE_KEY = 'nanya_enugu_state_v1';
  var CITY = 'Enugu';
  var TRANSPORT_FEE_IN_PERSON = 1000;
  var PLATFORM_FEE_RATE = 0.05;
  var TEACHER_KEEP_RATE = 0.85;
  var TARGET_LESSONS_FOR_PARENT = 5;
  var TARGET_LESSONS_FOR_TEACHER = 10;

  var AREAS = [
    'GRA Enugu',
    'Independence Layout',
    'New Haven',
    'Trans-Ekulu',
    'Uwani',
    'Achara Layout',
    'Ogui',
    'Maryland',
    'Abakpa'
  ];

  var SUBJECTS = [
    'Mathematics',
    'WAEC & JAMB Prep',
    'Physics & Chemistry',
    'English Language',
    'Primary School',
    'Igbo Language',
    'Coding & Tech',
    'Economics & Accounting'
  ];

  var LEVELS = [
    'Primary / Common Entrance',
    'JSS (Junior Secondary)',
    'SSS / WAEC & JAMB',
    'University',
    'Adult Learner'
  ];

  var BASE_RATES = {
    'Mathematics': 5500,
    'WAEC & JAMB Prep': 5500,
    'Physics & Chemistry': 6000,
    'English Language': 5000,
    'Primary School': 4500,
    'Igbo Language': 5000,
    'Coding & Tech': 7500,
    'Economics & Accounting': 5500
  };

  function generateCode(prefix) {
    var num = Math.floor(1000 + Math.random() * 9000);
    if (window.crypto && window.crypto.getRandomValues) {
      var arr = new Uint16Array(1);
      window.crypto.getRandomValues(arr);
      num = 1000 + (arr[0] % 9000);
    }
    return prefix ? prefix + '-' + num : String(num);
  }

  function escapeHTML(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatNaira(amount) {
    return '₦' + Math.round(Number(amount) || 0).toLocaleString('en-NG');
  }

  function formatTimeLabel(iso) {
    try {
      var d = new Date(iso);
      return d.toLocaleDateString('en-NG', {
        month: 'short',
        day: 'numeric'
      }) + ' • ' + d.toLocaleTimeString('en-NG', {
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (_e) {
      return 'Just now';
    }
  }

  function getTomorrowISO() {
    var d = new Date();
    d.setDate(d.getDate() + 1);
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + m + '-' + day;
  }

  function calcRequestPricing(subject, mode, durationHrs, customHourlyRate) {
    var dur = Number(durationHrs) || 1;
    var hourly = Number(customHourlyRate) || BASE_RATES[subject] || 5500;
    var tuition = Math.round(hourly * dur);
    var transport = mode === 'in-person' ? TRANSPORT_FEE_IN_PERSON : 0;
    var serviceFee = Math.round((tuition + transport) * PLATFORM_FEE_RATE);
    var total = tuition + transport + serviceFee;
    var teacherPayout = Math.round(tuition * TEACHER_KEEP_RATE) + transport;

    return {
      hourlyRate: hourly,
      tuition: tuition,
      transport: transport,
      serviceFee: serviceFee,
      total: total,
      teacherPayout: teacherPayout
    };
  }

  function buildSeedState() {
    var now = Date.now();
    var p1 = calcRequestPricing('Primary School', 'in-person', 1);
    var p2 = calcRequestPricing('WAEC & JAMB Prep', 'in-person', 1.5);
    var p3 = calcRequestPricing('Mathematics', 'in-person', 1);

    return {
      parentProfile: null,
      teacherProfile: null,
      declinedRequestIds: [],
      requests: [
        {
          id: 'NT-4108',
          parentName: 'Mrs. Adaora Eze',
          parentPhone: '0803 555 2109',
          studentName: 'Kamsi',
          studentLevel: 'Primary / Common Entrance',
          subject: 'Primary School',
          mode: 'in-person',
          area: 'New Haven',
          address: '14 Chime Avenue, New Haven, Enugu',
          when: 'now',
          date: 'Today',
          time: 'Instant',
          duration: 1,
          topic: 'Fractions homework & Common Entrance verbal reasoning',
          pin: '5832',
          status: 'requested',
          assignedTeacherName: null,
          assignedTeacherPhone: null,
          pricing: p1,
          createdAt: new Date(now - 1000 * 60 * 14).toISOString(),
          completedAt: null
        },
        {
          id: 'NT-3942',
          parentName: 'Mrs. Ngozi Umeh',
          parentPhone: '0806 234 9912',
          studentName: 'Chinedu',
          studentLevel: 'SSS / WAEC & JAMB',
          subject: 'WAEC & JAMB Prep',
          mode: 'in-person',
          area: 'GRA Enugu',
          address: '8 Ekulu Avenue, GRA Enugu',
          when: 'later',
          date: 'Today',
          time: '16:30',
          duration: 1.5,
          topic: 'Physics electricity formulas & timed JAMB questions',
          pin: '7419',
          status: 'accepted',
          assignedTeacherName: 'Kenechukwu Obi',
          assignedTeacherPhone: '0809 441 7720',
          pricing: p2,
          createdAt: new Date(now - 1000 * 60 * 180).toISOString(),
          completedAt: null
        },
        {
          id: 'NT-3815',
          parentName: 'Mrs. Ngozi Umeh',
          parentPhone: '0806 234 9912',
          studentName: 'Chinedu',
          studentLevel: 'SSS / WAEC & JAMB',
          subject: 'Mathematics',
          mode: 'in-person',
          area: 'Independence Layout',
          address: 'Plot 12 Independence Layout, Enugu',
          when: 'later',
          date: 'Yesterday',
          time: '15:00',
          duration: 1,
          topic: 'Quadratic equations & factorization drills',
          pin: '2640',
          status: 'completed',
          assignedTeacherName: 'Kenechukwu Obi',
          assignedTeacherPhone: '0809 441 7720',
          pricing: p3,
          createdAt: new Date(now - 1000 * 60 * 60 * 26).toISOString(),
          completedAt: new Date(now - 1000 * 60 * 60 * 24).toISOString()
        }
      ],
      progressLogs: [
        {
          id: 'LOG-101',
          requestId: 'NT-3815',
          studentName: 'Chinedu',
          parentName: 'Mrs. Ngozi Umeh',
          teacherName: 'Kenechukwu Obi',
          subject: 'Mathematics',
          topic: 'Quadratic equations & factorization drills',
          score: '88%',
          statusLabel: 'Excellent',
          note: 'Chinedu mastered splitting the middle term and solved 8/9 WAEC practice items independently. Next lesson: word problems.',
          date: new Date(now - 1000 * 60 * 60 * 24).toISOString()
        }
      ],
      updates: [
        {
          id: 'UPD-3',
          audience: 'all',
          title: 'New request in New Haven',
          message: 'Mrs. Adaora Eze requested Primary School help (In-Person, 1 hr) — ' + formatNaira(p1.teacherPayout) + ' teacher payout.',
          createdAt: new Date(now - 1000 * 60 * 14).toISOString()
        },
        {
          id: 'UPD-2',
          audience: 'all',
          title: 'Lesson matched in GRA Enugu',
          message: 'Kenechukwu Obi accepted NT-3942 (WAEC & JAMB Prep) for Chinedu.',
          createdAt: new Date(now - 1000 * 60 * 165).toISOString()
        },
        {
          id: 'UPD-1',
          audience: 'all',
          title: 'Payout credited • ' + formatNaira(p3.teacherPayout),
          message: 'Lesson NT-3815 completed with progress note logged (Score: 88%).',
          createdAt: new Date(now - 1000 * 60 * 60 * 24).toISOString()
        }
      ]
    };
  }

  function getState() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        var seeded = buildSeedState();
        saveState(seeded);
        return seeded;
      }
      var parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.requests)) {
        var fresh = buildSeedState();
        saveState(fresh);
        return fresh;
      }
      return parsed;
    } catch (_err) {
      return buildSeedState();
    }
  }

  function saveState(next) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch (_err) {
      // Ignore storage quota or private-mode errors gracefully.
    }
    return next;
  }

  function resetDemo() {
    var fresh = buildSeedState();
    saveState(fresh);
    return fresh;
  }

  function pushUpdate(state, title, message, audience) {
    state.updates.unshift({
      id: generateCode('UPD'),
      audience: audience || 'all',
      title: title,
      message: message,
      createdAt: new Date().toISOString()
    });
    if (state.updates.length > 15) {
      state.updates = state.updates.slice(0, 15);
    }
  }

  function saveParentProfile(profile) {
    var state = getState();
    state.parentProfile = {
      name: String(profile.name || '').trim(),
      phone: String(profile.phone || '').trim(),
      area: profile.area || AREAS[0],
      studentName: String(profile.studentName || '').trim(),
      studentLevel: profile.studentLevel || LEVELS[2],
      subject: profile.subject || SUBJECTS[0],
      mode: profile.mode === 'online' ? 'online' : 'in-person'
    };
    pushUpdate(
      state,
      'New parent joined in ' + state.parentProfile.area,
      state.parentProfile.name + ' signed up for ' + state.parentProfile.studentName + ' (' + state.parentProfile.studentLevel + ').',
      'parent'
    );
    return saveState(state);
  }

  function saveTeacherProfile(profile) {
    var state = getState();
    state.teacherProfile = {
      name: String(profile.name || '').trim(),
      phone: String(profile.phone || '').trim(),
      area: profile.area || AREAS[0],
      primarySubject: profile.primarySubject || SUBJECTS[0],
      extraSubjects: String(profile.extraSubjects || '').trim(),
      mode: profile.mode || 'Both In-Person & Online',
      hourlyRate: Math.max(2500, Number(profile.hourlyRate) || 5500),
      qualification: String(profile.qualification || '').trim(),
      online: true,
      verified: true
    };
    pushUpdate(
      state,
      'Teacher profile active',
      state.teacherProfile.name + ' is now online in ' + state.teacherProfile.area + ' teaching ' + state.teacherProfile.primarySubject + '.',
      'teacher'
    );
    return saveState(state);
  }

  function useDemoParent() {
    var state = getState();
    state.parentProfile = {
      name: 'Mrs. Ngozi Umeh',
      phone: '0806 234 9912',
      area: 'Independence Layout',
      studentName: 'Chinedu',
      studentLevel: 'SSS / WAEC & JAMB',
      subject: 'Mathematics',
      mode: 'in-person'
    };
    return saveState(state);
  }

  function useDemoTeacher() {
    var state = getState();
    state.teacherProfile = {
      name: 'Kenechukwu Obi',
      phone: '0809 441 7720',
      area: 'GRA Enugu',
      primarySubject: 'Mathematics',
      extraSubjects: 'Physics & Chemistry, WAEC & JAMB Prep',
      mode: 'Both In-Person & Online',
      hourlyRate: 5500,
      qualification: 'B.Eng Electrical Engineering, UNN',
      online: true,
      verified: true
    };
    return saveState(state);
  }

  function toggleTeacherOnline(isOnline) {
    var state = getState();
    if (!state.teacherProfile) return state;
    state.teacherProfile.online = Boolean(isOnline);
    pushUpdate(
      state,
      state.teacherProfile.online ? 'You are now online' : 'You went offline',
      state.teacherProfile.online
        ? 'Incoming Enugu tutor requests are visible and open to accept.'
        : 'New requests are paused until you switch back online.',
      'teacher'
    );
    return saveState(state);
  }

  function createRequest(payload) {
    var state = getState();
    var mode = payload.mode === 'online' ? 'online' : 'in-person';
    var pricing = calcRequestPricing(payload.subject, mode, payload.duration);
    var req = {
      id: generateCode('NT'),
      parentName: String(payload.parentName || '').trim(),
      parentPhone: String(payload.parentPhone || '').trim(),
      studentName: String(payload.studentName || '').trim(),
      studentLevel: payload.studentLevel || LEVELS[2],
      subject: payload.subject || SUBJECTS[0],
      mode: mode,
      area: mode === 'in-person' ? (payload.area || AREAS[0]) : 'Online',
      address: mode === 'in-person'
        ? String(payload.address || payload.area || 'Enugu').trim()
        : 'Nanya Live Classroom',
      when: payload.when === 'later' ? 'later' : 'now',
      date: payload.when === 'later' ? (payload.date || getTomorrowISO()) : 'Today',
      time: payload.when === 'later' ? (payload.time || '16:00') : 'Instant',
      duration: Number(payload.duration) || 1,
      topic: String(payload.topic || '').trim() || 'General tutoring & revision',
      pin: generateCode(''),
      status: 'requested',
      assignedTeacherName: null,
      assignedTeacherPhone: null,
      pricing: pricing,
      createdAt: new Date().toISOString(),
      completedAt: null
    };

    state.requests.unshift(req);
    pushUpdate(
      state,
      'New request in ' + req.area,
      req.parentName + ' requested ' + req.subject + ' (' + (mode === 'online' ? 'Online' : 'In-Person') + ', ' + req.duration + (req.duration === 1 ? ' hr' : ' hrs') + ') — ' + formatNaira(pricing.teacherPayout) + ' payout.',
      'all'
    );
    saveState(state);
    return req;
  }

  function cancelRequest(requestId) {
    var state = getState();
    var req = state.requests.find(function (r) { return r.id === requestId; });
    if (!req || req.status !== 'requested') return null;
    req.status = 'cancelled';
    pushUpdate(
      state,
      'Request ' + req.id + ' cancelled',
      req.parentName + ' cancelled the ' + req.subject + ' request.',
      'all'
    );
    saveState(state);
    return req;
  }

  function acceptRequest(requestId, teacher) {
    var state = getState();
    var req = state.requests.find(function (r) { return r.id === requestId; });
    if (!req || req.status !== 'requested') return null;
    req.status = 'accepted';
    req.assignedTeacherName = teacher.name;
    req.assignedTeacherPhone = teacher.phone;
    pushUpdate(
      state,
      'Request accepted • ' + req.id,
      teacher.name + ' matched with ' + req.studentName + ' for ' + req.subject + ' in ' + req.area + '.',
      'all'
    );
    saveState(state);
    return req;
  }

  function declineRequest(requestId) {
    var state = getState();
    if (!Array.isArray(state.declinedRequestIds)) {
      state.declinedRequestIds = [];
    }
    if (state.declinedRequestIds.indexOf(requestId) === -1) {
      state.declinedRequestIds.push(requestId);
    }
    saveState(state);
    return state;
  }

  function startLesson(requestId) {
    var state = getState();
    var req = state.requests.find(function (r) { return r.id === requestId; });
    if (!req || req.status !== 'accepted') return null;
    req.status = 'in_progress';
    pushUpdate(
      state,
      'Lesson started • ' + req.id,
      req.assignedTeacherName + ' started ' + req.subject + ' with ' + req.studentName + '.',
      'all'
    );
    saveState(state);
    return req;
  }

  function completeLesson(requestId, details) {
    var state = getState();
    var req = state.requests.find(function (r) { return r.id === requestId; });
    if (!req || (req.status !== 'in_progress' && req.status !== 'accepted')) return null;

    var nowISO = new Date().toISOString();
    req.status = 'completed';
    req.completedAt = nowISO;

    var log = {
      id: generateCode('LOG'),
      requestId: req.id,
      studentName: req.studentName,
      parentName: req.parentName,
      teacherName: req.assignedTeacherName || 'Nanya Teacher',
      subject: req.subject,
      topic: String(details.topic || req.topic).trim(),
      score: String(details.score || 'Completed').trim(),
      statusLabel: String(details.statusLabel || 'Good').trim(),
      note: String(details.note || '').trim() || 'Lesson completed smoothly.',
      date: nowISO
    };
    state.progressLogs.unshift(log);

    pushUpdate(
      state,
      'Lesson completed • ' + formatNaira(req.pricing.teacherPayout) + ' earned',
      log.teacherName + ' logged progress for ' + log.studentName + ' (' + log.subject + ' — ' + log.score + ').',
      'all'
    );
    saveState(state);
    return { request: req, log: log };
  }

  function bindSharedHeader() {
    var btn = document.getElementById('menuToggleBtn');
    var nav = document.getElementById('mobileNav');
    if (!btn || !nav) return;
    btn.addEventListener('click', function () {
      var isOpen = nav.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });
    nav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        nav.classList.remove('is-open');
        btn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  function showToast(message) {
    var container = document.getElementById('toastContainer');
    if (!container) return;
    var el = document.createElement('div');
    el.className = 'toast';
    el.textContent = message;
    container.appendChild(el);
    window.setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 3200);
  }

  function renderStepperHTML(status) {
    var steps = [
      { key: 'requested', label: 'Requested' },
      { key: 'accepted', label: 'Matched' },
      { key: 'in_progress', label: 'In Progress' },
      { key: 'completed', label: 'Completed' }
    ];
    var order = { requested: 0, accepted: 1, in_progress: 2, completed: 3, cancelled: -1 };
    var currentIdx = order[status];
    if (status === 'cancelled') {
      return '<div class="pill pill-danger">Cancelled</div>';
    }
    return (
      '<ol class="progress-stepper" aria-label="Lesson status">' +
        steps.map(function (step, idx) {
          var cls = idx < currentIdx || (idx === 3 && currentIdx === 3)
            ? 'step-node is-done'
            : idx === currentIdx
              ? 'step-node is-active'
              : 'step-node';
          return (
            '<li class="' + cls + '">' +
              '<span class="step-dot">' + (idx < currentIdx || currentIdx === 3 ? '✓' : (idx + 1)) + '</span>' +
              '<span class="step-label">' + escapeHTML(step.label) + '</span>' +
            '</li>'
          );
        }).join('') +
      '</ol>'
    );
  }

  window.NanyaStore = {
    CITY: CITY,
    AREAS: AREAS,
    SUBJECTS: SUBJECTS,
    LEVELS: LEVELS,
    BASE_RATES: BASE_RATES,
    TARGET_LESSONS_FOR_PARENT: TARGET_LESSONS_FOR_PARENT,
    TARGET_LESSONS_FOR_TEACHER: TARGET_LESSONS_FOR_TEACHER,
    getState: getState,
    saveState: saveState,
    resetDemo: resetDemo,
    saveParentProfile: saveParentProfile,
    saveTeacherProfile: saveTeacherProfile,
    useDemoParent: useDemoParent,
    useDemoTeacher: useDemoTeacher,
    toggleTeacherOnline: toggleTeacherOnline,
    createRequest: createRequest,
    cancelRequest: cancelRequest,
    acceptRequest: acceptRequest,
    declineRequest: declineRequest,
    startLesson: startLesson,
    completeLesson: completeLesson,
    calcRequestPricing: calcRequestPricing,
    formatNaira: formatNaira,
    formatTimeLabel: formatTimeLabel,
    getTomorrowISO: getTomorrowISO,
    escapeHTML: escapeHTML,
    bindSharedHeader: bindSharedHeader,
    showToast: showToast,
    renderStepperHTML: renderStepperHTML
  };
})();
