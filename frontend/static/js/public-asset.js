/* Public asset verification page.
   Only safe fields returned by /api/public/assets/<id> are displayed. */
(function () {
  'use strict';

  var params = new URLSearchParams(window.location.search);
  var assetId = (
    params.get('id') ||
    params.get('assetId') ||
    params.get('asset') ||
    ''
  ).trim();

  var loading = document.getElementById('paLoading');
  var errorBox = document.getElementById('paError');
  var errorText = document.getElementById('paErrorText');
  var content = document.getElementById('paContent');

  function setText(id, value) {
    var el = document.getElementById(id);
    if (el) el.textContent = value == null || value === '' ? '—' : String(value);
  }

  function showError(message) {
    if (loading) loading.hidden = true;
    if (content) content.hidden = true;
    if (errorBox) errorBox.hidden = false;
    if (errorText) {
      errorText.textContent =
        message ||
        'This asset tag could not be verified. Please contact the General Services Office.';
    }
  }

  function formatDate(value) {
    if (!value) return '—';
    var date = new Date(value);
    if (isNaN(date.getTime())) return String(value);
    return date.toLocaleDateString('en-PH', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  function statusClass(status) {
    var value = String(status || '').toLowerCase();
    if (value === 'under maintenance') return 'maintenance';
    if (value === 'serviceable') return 'serviceable';
    if (value === 'damaged') return 'damaged';
    if (value === 'unserviceable') return 'unserviceable';
    if (value === 'lost') return 'lost';
    if (value === 'missing') return 'missing';
    return '';
  }

  function render(asset) {
    if (loading) loading.hidden = true;
    if (errorBox) errorBox.hidden = true;
    if (content) content.hidden = false;

    setText('paName', asset.name || asset.id);
    setText('paId', asset.id);
    setText('paDetailId', asset.id);
    setText('paDetailName', asset.name);
    setText('paDetailBrand', asset.brand);
    setText('paDetailModel', asset.model);
    setText('paDetailCategory', asset.category);
    setText('paDetailLocation', asset.location);
    setText('paDetailAcquired', formatDate(asset.acquiredDate));

    var statusEl = document.getElementById('paStatus');
    if (statusEl) {
      var status = asset.status || 'Status not set';
      statusEl.textContent = status;
      statusEl.className = 'pa-status ' + statusClass(status);
    }

    document.title =
      (asset.name || asset.id || 'Asset') +
      ' — LGU Katipunan Asset Verification';
  }

  if (!assetId) {
    showError(
      'No asset ID was provided. Scan the QR tag again or contact the General Services Office.'
    );
    return;
  }

  fetch('/api/public/assets/' + encodeURIComponent(assetId), {
    headers: { Accept: 'application/json' },
    cache: 'no-store'
  })
    .then(function (response) {
      return response
        .json()
        .catch(function () { return {}; })
        .then(function (data) {
          if (!response.ok || !data || !data.asset) {
            throw new Error(
              (data && data.error) ||
                'This asset tag could not be verified. Please contact the General Services Office.'
            );
          }
          return data.asset;
        });
    })
    .then(render)
    .catch(function (err) {
      showError(
        err && err.message
          ? err.message
          : 'This asset tag could not be verified. Please contact the General Services Office.'
      );
    });
})();
