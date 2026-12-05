/* Katipunan AMS - User administration page logic */
(function () {
  'use strict';
  var TOKEN_KEY = 'kat_token', USER_KEY = 'kat_user';
  var token = '';
  var me = null;
  var $ = function (id) { return document.getElementById(id); };
  var usersById = {};
  var allUsers = [];
  var searchTerm = '';
  var officeBaseOptions = [
    { value: 'mayors', label: "Mayor's Office" },
    { value: 'budget', label: 'Budget Office' },
    { value: 'mpc', label: 'Municipal Planning & Development Office' },
    { value: 'accounting', label: 'Accounting Office' },
    { value: 'treasury', label: "Treasurer's Office" },
    { value: 'engineering', label: 'Engineering Office' },
    { value: 'assessor', label: "Assessor's Office" },
    { value: 'civilreg', label: 'Civil Registrar' },
    { value: 'rhu', label: 'Rural Health Unit (RHU)' },
    { value: 'bfp', label: 'Bureau of Fire Protection' },
    { value: 'pnp', label: 'PNP Office' },
    { value: 'motorpool', label: 'Motorpool' },
    { value: 'ldrrmo', label: 'LDRRMO' },
    { value: 'dswd', label: 'DSWD' },
    { value: 'mswd', label: 'MSWD' },
    { value: 'seniors', label: 'Senior Citizens Office' },
    { value: 'owwa', label: 'OWWA' },
    { value: 'water', label: 'Water System' },
    { value: 'market', label: 'Market Office' },
    { value: 'municipal', label: 'Admin Office' },
    { value: 'gso', label: 'General Services Office' }
  ];

  try { token = localStorage.getItem(TOKEN_KEY) || ''; } catch (e) {}

  function signOut(message) {
    fetch('/api/auth/logout', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + token },
      keepalive: true
    }).catch(function () {});
    try { localStorage.removeItem(TOKEN_KEY); localStorage.removeItem(USER_KEY); } catch (e) {}
    location.replace('login.html' + (message ? '?logout=1' : ''));
  }

  function toast(message, isError) {
    var el = $('toast');
    el.textContent = message;
    el.className = 'toast show' + (isError ? ' err' : '');
    clearTimeout(toast.timer);
    toast.timer = setTimeout(function () { el.className = 'toast'; }, 3200);
  }

  function api(path, options) {
    options = options || {};
    options.headers = Object.assign({ Authorization: 'Bearer ' + token }, options.headers || {});
    options.cache = 'no-store';
    return fetch(path, options).then(function (response) {
      return response.json().catch(function () { return {}; }).then(function (data) {
        if (response.status === 401) {
          signOut(true);
          throw new Error('Session expired');
        }
        if (!response.ok) throw new Error(data.error || ('HTTP ' + response.status));
        return data;
      });
    });
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function roleClass(role) { return ['oic', 'inspector', 'gsostaff', 'officehead'].indexOf(role) >= 0 ? role : ''; }

  function applyOfficeHeadState(users) {
    var groups = {};
    users.forEach(function (user) {
      if (user.role !== 'officehead' || !user.office) return;
      groups[user.office] = groups[user.office] || [];
      groups[user.office].push(user);
    });
    var duplicates = Object.keys(groups).filter(function (office) {
      return groups[office].length > 1;
    });
    var notice = $('officeHeadNotice');
    if (!duplicates.length) {
      notice.style.display = 'none';
      notice.textContent = '';
      return;
    }
    notice.style.display = 'block';
    notice.innerHTML = '<b>⚠ Multiple Office Head accounts detected:</b> ' +
      duplicates.map(function (office) {
        return escapeHtml(groups[office][0].office_label || office) +
          ' (' + groups[office].length + ' accounts)';
      }).join(', ') +
      '. Keep one active account and use <b>Disable</b> or <b>Delete</b> on the extras.';
  }

  function renderUsers() {
    var body = $('usersBody');
    var headCounts = {};
    allUsers.forEach(function (user) {
      if (user.role === 'officehead' && user.office) {
        headCounts[user.office] = (headCounts[user.office] || 0) + 1;
      }
    });
    var term = searchTerm.toLowerCase();
    var visible = allUsers.filter(function (user) {
      if (!term) return true;
      return [
        user.name,
        user.username,
        user.role,
        user.role_label,
        user.office,
        user.office_label,
        user.active ? 'active' : 'pending disabled',
        user.password_reset_allowed ? 'reset allowed' : ''
      ].join(' ').toLowerCase().indexOf(term) >= 0;
    });
    $('statUsers').textContent = allUsers.length;
    if (!allUsers.length) {
      body.innerHTML = '<tr><td colspan="5" class="empty">No accounts yet</td></tr>';
    } else if (!visible.length) {
      body.innerHTML = '<tr><td colspan="5" class="empty">No accounts match "' + escapeHtml(searchTerm) + '".</td></tr>';
    } else {
      body.innerHTML = visible.map(function (user) {
        var isMe = me && user.id === me.id;
        var duplicateHead =
          user.role === 'officehead' &&
          user.office &&
          headCounts[user.office] > 1;
        return '<tr>' +
          '<td><b>' + escapeHtml(user.name) + '</b><div class="muted">@' + escapeHtml(user.username) + (isMe ? ' · you' : '') + '</div></td>' +
          '<td><span class="pill ' + roleClass(user.role) + '">' + escapeHtml(user.role_label) + '</span></td>' +
          '<td>' + escapeHtml(user.office_label || '—') + (duplicateHead ? ' <span class="pill off">Duplicate</span>' : '') + '</td>' +
          '<td><span class="pill ' + (user.active ? 'on' : 'off') + '">' + (user.active ? 'Active' : 'Pending / disabled') + '</span>' + (user.password_reset_allowed ? ' <span class="pill on">Reset allowed</span>' : '') + '</td>' +
          '<td><div class="row-actions">' +
            '<button class="btn small" data-action="edit" data-id="' + user.id + '">' + (user.role === 'officehead' ? 'Replace / edit' : 'Edit') + '</button>' +
            '<button class="btn small" data-action="password" data-id="' + user.id + '" data-name="' + escapeHtml(user.username) + '">Set password</button>' +
            '<button class="btn small" data-action="allow-reset" data-id="' + user.id + '" data-name="' + escapeHtml(user.username) + '" data-allowed="' + (user.password_reset_allowed ? '1' : '0') + '">' + (user.password_reset_allowed ? 'Revoke reset' : 'Allow reset') + '</button>' +
            (isMe ? '' : '<button class="btn small" data-action="toggle" data-id="' + user.id + '" data-active="' + (user.active ? '1' : '0') + '">' + (user.active ? 'Disable' : 'Enable') + '</button>') +
            (isMe ? '' : '<button class="btn small danger" data-action="delete" data-id="' + user.id + '" data-name="' + escapeHtml(user.username) + '">Delete</button>') +
          '</div></td>' +
        '</tr>';
      }).join('');
    }
    $('userCount').textContent = term
      ? visible.length + ' of ' + allUsers.length + ' accounts'
      : allUsers.length + ' account' + (allUsers.length === 1 ? '' : 's');
  }

  function loadUsers() {
    api('/api/users').then(function (data) {
      usersById = {};
      allUsers = data.users;
      allUsers.forEach(function (user) { usersById[user.id] = user; });
      applyOfficeHeadState(allUsers);
      renderUsers();
    }).catch(function (err) { toast(err.message, true); });
  }

  function loadSession() {
    if (!token) { location.replace('login.html'); return; }
    api('/api/auth/me').then(function (data) {
      me = data.user;
      $('heroUser').textContent = me.name + ' · ' + me.role_label + ' · signed in to ' + location.host;
      if (me.role !== 'oic') {
        document.querySelector('.wrap').innerHTML =
          '<div class="denied"><h2>Administrator access required</h2>' +
          '<p class="muted" style="margin-bottom:16px">User administration is restricted to GSO-OIC accounts.</p>' +
          '<a class="btn gold" href="index.html">Return to the system</a></div>';
        return;
      }
      loadUsers();
    }).catch(function (err) {
      if (err.message !== 'Session expired') {
        $('heroUser').textContent = 'Cannot reach the backend: ' + err.message;
        toast(err.message, true);
      }
    });
  }

  function initOfficeOptions() {
    $('eOffice').innerHTML = officeBaseOptions.map(function (option) {
      return '<option value="' + escapeHtml(option.value) + '">' + escapeHtml(option.label) + '</option>';
    }).join('');
  }

  function syncEditOfficeRow() {
    $('eOfficeRow').style.display = $('eRole').value === 'officehead' ? '' : 'none';
  }

  function openEditUser(id) {
    var user = usersById[id];
    if (!user) return;
    $('eId').value = user.id;
    $('eName').value = user.name || '';
    $('eUser').value = user.username || '';
    $('eRole').value = user.role;
    $('eOffice').value = user.office || 'mayors';
    $('ePass').value = '';
    $('eActive').checked = !!user.active;
    $('eActive').disabled = !!(me && user.id === me.id);
    $('editUserTitle').textContent = user.role === 'officehead'
      ? 'Update Municipal Office Head'
      : 'Edit account';
    $('editUserHint').innerHTML = user.role === 'officehead'
      ? 'Use this when the head retires or resigns. Change the name, username, and password to transfer this office account to the new head. The account keeps its office history and notifications.'
      : '';
    $('editUserMsg').className = 'msg';
    $('editUserMsg').textContent = '';
    syncEditOfficeRow();
    $('editUserModal').classList.add('open');
  }

  function closeEditUser() {
    $('editUserModal').classList.remove('open');
  }

  $('userSearch').addEventListener('input', function () {
    searchTerm = this.value.trim();
    renderUsers();
  });

  $('eRole').addEventListener('change', syncEditOfficeRow);
  $('editUserClose').addEventListener('click', closeEditUser);
  $('editUserCancel').addEventListener('click', closeEditUser);
  $('editUserModal').addEventListener('click', function (event) {
    if (event.target === this) closeEditUser();
  });
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') closeEditUser();
  });

  $('usersBody').addEventListener('click', function (event) {
    var button = event.target.closest('button[data-action]');
    if (!button) return;
    var action = button.dataset.action;
    var id = button.dataset.id;
    if (action === 'edit') {
      openEditUser(Number(id));
    } else if (action === 'password') {
      var newPassword = prompt('New password for @' + button.dataset.name + ' (at least 8 characters):');
      if (!newPassword) return;
      api('/api/users/' + id, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: newPassword })
      }).then(function () { toast('Password updated'); loadUsers(); })
        .catch(function (err) { toast(err.message, true); });
    } else if (action === 'allow-reset') {
      var allowReset = button.dataset.allowed !== '1';
      api('/api/users/' + id, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ allowPasswordReset: allowReset })
      }).then(function () {
        toast(allowReset ? 'Password reset allowed for @' + button.dataset.name : 'Password reset permission removed');
        loadUsers();
      }).catch(function (err) { toast(err.message, true); });
    } else if (action === 'toggle') {
      var nextActive = button.dataset.active !== '1';
      api('/api/users/' + id, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ active: nextActive })
      }).then(function () { toast(nextActive ? 'Account enabled' : 'Account disabled'); loadUsers(); })
        .catch(function (err) { toast(err.message, true); });
    } else if (action === 'delete') {
      if (!confirm('Delete the account @' + button.dataset.name + '?\n\nThis cannot be undone.')) return;
      api('/api/users/' + id, { method: 'DELETE' })
        .then(function () { toast('Account deleted'); loadUsers(); })
        .catch(function (err) { toast(err.message, true); });
    }
  });

  $('editUserForm').addEventListener('submit', function (event) {
    event.preventDefault();
    var id = Number($('eId').value);
    var msg = $('editUserMsg');
    var role = $('eRole').value;
    msg.className = 'msg';
    msg.textContent = '';
    var payload = {
      name: $('eName').value.trim(),
      username: $('eUser').value.trim(),
      role: role,
      office: role === 'officehead' ? $('eOffice').value : null,
      active: $('eActive').checked
    };
    var password = $('ePass').value;
    if (password) payload.password = password;
    var btn = $('editUserSave');
    btn.disabled = true;
    api('/api/users/' + id, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }).then(function (data) {
      closeEditUser();
      toast(
        data.user.role === 'officehead'
          ? 'Office Head account updated'
          : 'Account updated'
      );
      loadUsers();
    }).catch(function (err) {
      msg.className = 'msg err';
      msg.textContent = err.message;
    }).then(function () { btn.disabled = false; });
  });

  initOfficeOptions();
  loadSession();
})();
