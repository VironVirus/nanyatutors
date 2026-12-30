(function () {
  'use strict';

  var Store = window.NanyaStore;

  function fillSelect(el, items) {
    el.innerHTML = items.map(function (item) {
      return '<option value="' + Store.escapeHTML(item) + '">' + Store.escapeHTML(item) + '</option>';
    }).join('');
  }

  function populateDropdowns() {
    fillSelect(document.getElementById('pArea'), Store.AREAS);
    fillSelect(document.getElementById('tArea'), Store.AREAS);
    fillSelect(document.getElementById('pSubject'), Store.SUBJECTS);
    fillSelect(document.getElementById('tPrimarySubject'), Store.SUBJECTS);
    fillSelect(document.getElementById('pLevel'), Store.LEVELS);
    document.getElementById('pLevel').value = Store.LEVELS[2];
  }

  function updateReturningBanner(role) {
    var state = Store.getState();
    var banner = document.getElementById('returningBanner');
    if (role === 'parent' && state.parentProfile) {
      banner.classList.remove('hidden');
      banner.innerHTML =
        '<span>Welcome back, <strong>' + Store.escapeHTML(state.parentProfile.name) + '</strong>. Edit below or jump right in.</span>' +
        '<a href="parent.html">Open Parent Portal →</a>';
      return;
    }
    if (role === 'teacher' && state.teacherProfile) {
      banner.classList.remove('hidden');
      banner.innerHTML =
        '<span>Welcome back, <strong>' + Store.escapeHTML(state.teacherProfile.name) + '</strong>. Edit below or jump right in.</span>' +
        '<a href="teacher.html">Open Teacher Portal →</a>';
      return;
    }
    banner.classList.add('hidden');
  }

  function prefillProfiles() {
    var state = Store.getState();
    if (state.parentProfile) {
      var p = state.parentProfile;
      document.getElementById('pName').value = p.name || '';
      document.getElementById('pPhone').value = p.phone || '';
      document.getElementById('pArea').value = p.area || Store.AREAS[0];
      document.getElementById('pStudentName').value = p.studentName || '';
      document.getElementById('pLevel').value = p.studentLevel || Store.LEVELS[2];
      document.getElementById('pSubject').value = p.subject || Store.SUBJECTS[0];
      document.getElementById('pMode').value = p.mode || 'in-person';
      document.getElementById('pAutoRequest').checked = false;
    }
    if (state.teacherProfile) {
      var t = state.teacherProfile;
      document.getElementById('tName').value = t.name || '';
      document.getElementById('tPhone').value = t.phone || '';
      document.getElementById('tArea').value = t.area || Store.AREAS[0];
      document.getElementById('tPrimarySubject').value = t.primarySubject || Store.SUBJECTS[0];
      document.getElementById('tExtraSubjects').value = t.extraSubjects || '';
      document.getElementById('tMode').value = t.mode || 'Both In-Person & Online';
      document.getElementById('tRate').value = t.hourlyRate || 5500;
      document.getElementById('tQual').value = t.qualification || '';
    }
  }

  function switchRole(role, shouldScroll) {
    var isParent = role === 'parent';
    var tabParent = document.getElementById('tabParent');
    var tabTeacher = document.getElementById('tabTeacher');
    var parentForm = document.getElementById('parentSignupForm');
    var teacherForm = document.getElementById('teacherSignupForm');

    tabParent.classList.toggle('is-active', isParent);
    tabParent.setAttribute('aria-selected', isParent ? 'true' : 'false');
    tabTeacher.classList.toggle('is-active', !isParent);
    tabTeacher.setAttribute('aria-selected', !isParent ? 'true' : 'false');

    parentForm.classList.toggle('hidden', !isParent);
    teacherForm.classList.toggle('hidden', isParent);
    updateReturningBanner(role);

    if (shouldScroll) {
      document.getElementById('get-started').scrollIntoView({ behavior: 'smooth', block: 'start' });
      window.setTimeout(function () {
        var firstInput = document.getElementById(isParent ? 'pName' : 'tName');
        if (firstInput) firstInput.focus({ preventScroll: true });
      }, 350);
    }
  }

  function handleParentSubmit(e) {
    e.preventDefault();
    var form = e.target;
    var errEl = document.getElementById('parentFormError');
    errEl.classList.add('hidden');

    var name = form.name.value.trim();
    var phone = form.phone.value.trim();
    var area = form.area.value;
    var studentName = form.studentName.value.trim();
    var studentLevel = form.studentLevel.value;
    var subject = form.subject.value;
    var mode = form.mode.value;
    var note = form.note.value.trim();
    var autoRequest = document.getElementById('pAutoRequest').checked;

    if (!name || !phone || !studentName) {
      errEl.textContent = 'Please fill in parent name, phone number, and student name.';
      errEl.classList.remove('hidden');
      return;
    }

    Store.saveParentProfile({
      name: name,
      phone: phone,
      area: area,
      studentName: studentName,
      studentLevel: studentLevel,
      subject: subject,
      mode: mode
    });

    if (autoRequest) {
      Store.createRequest({
        parentName: name,
        parentPhone: phone,
        studentName: studentName,
        studentLevel: studentLevel,
        subject: subject,
        mode: mode,
        area: area,
        address: area + ', Enugu',
        when: 'now',
        duration: 1,
        topic: note || (subject + ' tutoring for ' + studentName)
      });
    }

    window.location.href = 'parent.html';
  }

  function handleTeacherSubmit(e) {
    e.preventDefault();
    var form = e.target;
    var errEl = document.getElementById('teacherFormError');
    errEl.classList.add('hidden');

    var name = form.name.value.trim();
    var phone = form.phone.value.trim();
    var area = form.area.value;
    var primarySubject = form.primarySubject.value;
    var extraSubjects = form.extraSubjects.value.trim();
    var mode = form.mode.value;
    var hourlyRate = Number(form.hourlyRate.value);
    var qualification = form.qualification.value.trim();

    if (!name || !phone || !qualification) {
      errEl.textContent = 'Please fill in your name, phone number, and qualification.';
      errEl.classList.remove('hidden');
      return;
    }
    if (!hourlyRate || hourlyRate < 2500) {
      errEl.textContent = 'Please enter a valid hourly rate (minimum ₦2,500).';
      errEl.classList.remove('hidden');
      return;
    }

    Store.saveTeacherProfile({
      name: name,
      phone: phone,
      area: area,
      primarySubject: primarySubject,
      extraSubjects: extraSubjects,
      mode: mode,
      hourlyRate: hourlyRate,
      qualification: qualification
    });

    window.location.href = 'teacher.html';
  }

  function init() {
    Store.bindSharedHeader();
    populateDropdowns();
    prefillProfiles();

    // Check URL hash or query param so links can open the Teacher tab directly
    if (window.location.hash === '#teacher' || window.location.search.indexOf('role=teacher') !== -1) {
      switchRole('teacher', false);
    } else {
      updateReturningBanner('parent');
    }

    document.getElementById('ctaParentBtn').addEventListener('click', function () {
      switchRole('parent', true);
    });
    document.getElementById('ctaTeacherBtn').addEventListener('click', function () {
      switchRole('teacher', true);
    });
    document.getElementById('tabParent').addEventListener('click', function () {
      switchRole('parent', false);
    });
    document.getElementById('tabTeacher').addEventListener('click', function () {
      switchRole('teacher', false);
    });

    document.getElementById('parentSignupForm').addEventListener('submit', handleParentSubmit);
    document.getElementById('teacherSignupForm').addEventListener('submit', handleTeacherSubmit);

    document.getElementById('resetDemoBtn').addEventListener('click', function () {
      Store.resetDemo();
      Store.showToast('Demo data reset to fresh Enugu starter state.');
    });
  }

  init();
})();
