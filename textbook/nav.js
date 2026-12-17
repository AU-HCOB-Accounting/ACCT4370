(function () {
  var chapters = [
    { file: 'ch01.html', num: '1', title: 'Statement of Cash Flows',
      slides: [
        ['1', 'l01.html', 'Structure and sorting'],
        ['2', 'l02.html', 'The indirect method'],
        ['3', 'l03.html', 'Direct method and investing'],
        ['4', 'l04.html', 'Financing and a whole statement'],
        ['5', 'l05.html', 'Problems on the whole chapter']
      ] },
    { file: 'ch02.html', num: '2', title: 'Accounting Changes and Error Corrections',
      slides: [
        ['6', 'l06.html', 'Estimates and principles'],
        ['7', 'l07.html', 'Special cases and errors']
      ] },
    { file: 'ch03.html', num: '3', title: 'Foreign Currency',
      slides: [
        ['8', 'l08.html', 'Transactions and a hedge'],
        ['9', 'l09.html', 'Remeasurement and translation']
      ] },
    { file: 'ch04.html', num: '4', title: 'Revenue Recognition: Long-Term Contracts',
      slides: [
        ['10', 'l10.html', 'Five steps, revenue over time'],
        ['11', 'l11.html', 'One bridge from start to finish'],
        ['12', 'l12.html', 'Two simulations']
      ] },
    { file: 'ch05.html', num: '5', title: 'Business Combinations',
      slides: [
        ['13', 'l13.html', 'Control and elimination'],
        ['14', 'l14.html', 'Price, costs, and entry'],
        ['15', 'l15.html', 'CAR IN BIG'],
        ['16', 'l16.html', 'NCI, fair values, goodwill'],
        ['17', 'l17.html', 'Bargain purchase, measurement period']
      ] },
    { file: 'ch06.html', num: '6', title: 'Consolidated Financial Statements',
      slides: [
        ['18', 'l18.html', 'The worksheet'],
        ['19', 'l19.html', 'Four steps every year'],
        ['20', 'l20.html', 'Differences, pushdown'],
        ['21', 'l21.html', 'The other owners'],
        ['22', 'l22.html', 'Goods inside the group'],
        ['23', 'l23.html', 'Goods from last year'],
        ['24', 'l24.html', 'Bonds and land'],
        ['25', 'l25.html', 'Equipment'],
        ['26', 'l26.html', 'A whole year']
      ] }
  ];

  var currentFile = location.pathname.split('/').pop() || 'index.html';

  function headingText(el) {
    var clone = el.cloneNode(true);
    clone.querySelectorAll('.vlinks, .vlink').forEach(function (n) { n.remove(); });
    return clone.textContent.trim();
  }

  function buildSidebar() {
    var sidebar = document.createElement('nav');
    sidebar.id = 'sidebar';
    sidebar.innerHTML = '<div id="sidebar-header">' +
      '<span class="sidebar-book-title">ACCT 4370</span>' +
      '<button id="sidebar-close" aria-label="Close navigation">&times;</button>' +
      '</div>' +
      '<ul id="sidebar-chapters"></ul>' +
      '<a id="sidebar-home" href="../index.html">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v9.5h13V10"/></svg>' +
      'ACCT 4370 Home</a>';

    var ul = sidebar.querySelector('#sidebar-chapters');

    chapters.forEach(function (ch) {
      var isCurrent = currentFile === ch.file;
      var li = document.createElement('li');
      li.className = 'sidebar-chapter' + (isCurrent ? ' active' : '');

      var a = document.createElement('a');
      a.href = ch.file;
      a.className = 'sidebar-chapter-link';
      a.innerHTML = (ch.num ? '<span class="sidebar-ch-num">Ch ' + ch.num + '</span>' : '<span class="sidebar-ch-num">Intro</span>') +
        '<span class="sidebar-ch-title">' + ch.title + '</span>';

      if (isCurrent) a.setAttribute('aria-current', 'page');
      li.appendChild(a);

      if (isCurrent) {
        var sections = document.querySelectorAll('h2.section-title');
        if (sections.length > 0) {
          var subUl = document.createElement('ul');
          subUl.className = 'sidebar-sections';
          sections.forEach(function (h2) {
            var label = headingText(h2);
            if (!h2.id) {
              h2.id = 'sec-' + label.toLowerCase()
                .replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '').substring(0, 40);
            }
            var subLi = document.createElement('li');
            var subA = document.createElement('a');
            subA.href = '#' + h2.id;
            subA.className = 'sidebar-section-link';
            subA.textContent = label;
            subA.addEventListener('click', function (e) {
              e.preventDefault();
              h2.scrollIntoView({ behavior: 'smooth', block: 'start' });
              history.replaceState(null, '', '#' + h2.id);
              h2.tabIndex = -1;                           // the keyboard goes on from the heading, as after a plain link
              h2.focus({ preventScroll: true });
              if (window.innerWidth < 1100) setOpen(false);
            });
            subLi.appendChild(subA);
            subUl.appendChild(subLi);
          });
          li.appendChild(subUl);
        }
      }

      ul.appendChild(li);
    });

    var first = document.querySelector('a.slink');
    var folder = first ? first.getAttribute('href') : '';
    folder = folder.slice(0, folder.lastIndexOf('/') + 1);
    chapters.forEach(function (ch) {
      if (currentFile !== ch.file) return;
      ch.slides.forEach(function (s) {
        var li = document.createElement('li');
        li.className = 'sidebar-chapter sidebar-tool';
        var a = document.createElement('a');
        a.href = folder + s[1];
        a.target = '_blank';
        a.rel = 'noopener';
        a.className = 'sidebar-chapter-link';
        a.innerHTML = '<span class="sidebar-ch-num">Slides</span><span class="sidebar-ch-title">Lecture ' + s[0] + ': ' + s[2] + '</span>';
        li.appendChild(a);
        ul.appendChild(li);
      });
    });

    document.body.insertBefore(sidebar, document.body.firstChild);

    var toggle = document.createElement('button');
    toggle.id = 'sidebar-toggle';
    toggle.setAttribute('aria-label', 'Navigation');
    toggle.setAttribute('aria-controls', 'sidebar');
    toggle.innerHTML = '<span></span><span></span><span></span>';
    document.body.insertBefore(toggle, sidebar);          // just before the menu: Tab goes from the button into it

    function setOpen(on) {
      sidebar.classList.toggle('open', on);
      toggle.setAttribute('aria-expanded', on ? 'true' : 'false');
    }
    setOpen(false);

    toggle.addEventListener('click', function () {
      setOpen(!sidebar.classList.contains('open'));
    });

    sidebar.querySelector('#sidebar-close').addEventListener('click', function () {
      setOpen(false);
      toggle.focus();
    });

    document.addEventListener('click', function (e) {
      if (window.innerWidth < 1100 && sidebar.classList.contains('open') &&
          !sidebar.contains(e.target) && !toggle.contains(e.target)) { // a tap can land on one of its three lines
        setOpen(false);
      }
    });

    highlightOnScroll(sidebar);
  }

  function highlightOnScroll(sidebar) {
    var sectionLinks = sidebar.querySelectorAll('.sidebar-section-link');
    if (sectionLinks.length === 0) return;

    var ticking = false;
    window.addEventListener('scroll', function () {
      if (!ticking) {
        requestAnimationFrame(function () {
          var scrollY = window.scrollY || window.pageYOffset;
          var current = null;
          var headings = document.querySelectorAll('h2.section-title');
          headings.forEach(function (h) {
            if (h.getBoundingClientRect().top <= 120) current = h.id;
          });
          sectionLinks.forEach(function (a) {
            var here = a.getAttribute('href') === '#' + current;
            a.classList.toggle('viewing', here);
            if (here) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
          });
          ticking = false;
        });
        ticking = true;
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', buildSidebar);
  } else {
    buildSidebar();
  }
})();
