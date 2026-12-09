// The Windsown Project — seed packet tracker
// ---------------------------------------------------------------
// HOW TO UPDATE THE TRACKER
// 1. TOTAL_PACKETS: how many numbered packets you've made.
// 2. When someone reports a find (it arrives in your email from the
//    form), add a line to FOUND, e.g.
//      { no: 12, town: "Dayton, Ohio", where: "a library bench", date: "2027-03-14" },
//    "where" and "date" are optional. Newest finds can go anywhere;
//    the page sorts them.
// Each packet's QR code should point to: https://lesleyhanson.com/windsown?p=NUMBER
// ---------------------------------------------------------------

var TOTAL_PACKETS = 50;

var FOUND = [
  // { no: 1, town: "Columbus, Ohio", where: "a coffee shop windowsill", date: "2027-01-05" },
];

// ---------------------------------------------------------------

document.addEventListener('DOMContentLoaded', function () {
  // Arriving from a packet: /windsown?p=12 (also accepts ?packet= or ?seed=)
  var params = new URLSearchParams(window.location.search);
  var raw = params.get('p') || params.get('packet') || params.get('seed');
  var packetNo = raw && /^\d{1,4}$/.test(raw) ? parseInt(raw, 10) : null;

  if (packetNo) {
    var found = document.querySelector('.ws-found');
    if (found) {
      found.querySelector('[data-packet-no]').textContent = packetNo;
      found.hidden = false;
    }
    var input = document.getElementById('ws-packet');
    if (input) input.value = packetNo;
  }

  // Ledger of numbered seeds
  var foundByNo = {};
  FOUND.forEach(function (f) { foundByNo[f.no] = f; });
  var total = Math.max(TOTAL_PACKETS, FOUND.reduce(function (m, f) { return Math.max(m, f.no); }, 0));

  var ledger = document.querySelector('.ws-ledger');
  if (ledger) {
    for (var i = 1; i <= total; i++) {
      var li = document.createElement('li');
      li.textContent = i;
      var f = foundByNo[i];
      if (f) {
        li.className = 'is-found';
        li.title = 'Packet ' + i + ' found in ' + f.town + (f.where ? ', ' + f.where : '');
      } else {
        li.title = 'Packet ' + i + ' is still on the wind';
      }
      if (i === packetNo) li.classList.add('is-yours');
      ledger.appendChild(li);
    }
  }

  var places = {};
  FOUND.forEach(function (f) { places[f.town.trim().toLowerCase()] = true; });
  var set = function (k, v) { var el = document.querySelector('[data-stat="' + k + '"]'); if (el) el.textContent = v; };
  set('total', total);
  set('found', FOUND.length);
  set('places', Object.keys(places).length);

  // Recent finds (newest first, up to 8)
  if (FOUND.length) {
    var recent = document.querySelector('.ws-recent');
    var list = recent.querySelector('[data-recent]');
    FOUND.slice().sort(function (a, b) { return (b.date || '').localeCompare(a.date || '') || b.no - a.no; })
      .slice(0, 8).forEach(function (f) {
        var li = document.createElement('li');
        var strong = document.createElement('strong');
        strong.textContent = 'No. ' + f.no;
        li.appendChild(strong);
        li.appendChild(document.createTextNode(' landed in ' + f.town + (f.where ? ' — ' + f.where : '')));
        list.appendChild(li);
      });
    recent.hidden = false;
  }

  // Subject line includes the packet number so finds are easy to spot in email
  var form = document.querySelector('form[data-windsown-form]');
  if (form) {
    form.addEventListener('submit', function () {
      var n = form.querySelector('[name="packet"]').value;
      form.querySelector('[name="_subject"]').value = 'Windsown packet No. ' + n + ' found';
    }, true);
  }

  // Copy coupon code
  var copyBtn = document.querySelector('[data-copy-code]');
  if (copyBtn && navigator.clipboard) {
    copyBtn.addEventListener('click', function () {
      var code = document.querySelector('[data-coupon-code]').textContent.trim();
      navigator.clipboard.writeText(code).then(function () {
        copyBtn.textContent = 'Copied!';
        setTimeout(function () { copyBtn.textContent = 'Copy code'; }, 2000);
      });
    });
  } else if (copyBtn) {
    copyBtn.hidden = true;
  }
});
