/* Fernwood Landscape Co. — site scripts (no build step, no dependencies). */
(function () {
  'use strict'

  var page = document.body.getAttribute('data-page')
  var PHONE_HREF = 'tel:+15554473190'

  /* ---------- Icons (Lucide paths, inlined) ---------- */
  var ICONS = {
    'arrow-up-right': '<path d="M7 7h10v10"/><path d="M7 17 17 7"/>',
    'arrow-right': '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    'arrow-down': '<path d="M12 5v14"/><path d="m19 12-7 7-7-7"/>',
    'arrow-left': '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
    menu: '<path d="M4 5h16"/><path d="M4 12h16"/><path d="M4 19h16"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    upload: '<path d="M12 3v12"/><path d="m17 8-5-5-5 5"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>'
  }
  function iconSvg(name, size) {
    size = size || 24
    return '<svg xmlns="http://www.w3.org/2000/svg" width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONS[name] + '</svg>'
  }
  /* Swap <i data-icon="name" data-size="15"></i> placeholders for real SVGs. */
  function hydrateIcons(root) {
    var nodes = (root || document).querySelectorAll('i[data-icon]')
    Array.prototype.forEach.call(nodes, function (node) {
      var tpl = document.createElement('template')
      tpl.innerHTML = iconSvg(node.getAttribute('data-icon'), Number(node.getAttribute('data-size')) || 24)
      node.replaceWith(tpl.content.firstChild)
    })
  }
  var I = function (name, size) { return '<i data-icon="' + name + '" data-size="' + (size || 24) + '"></i>' }

  /* ---------- Header & footer ---------- */
  var path = location.pathname.split('/').pop() || 'index.html'
  function isActive(file) { return path === file || (file === 'portfolio.html' && page === 'portfolio') }

  function navLinks() {
    function link(file, label, cls) {
      return '<a href="' + file + '" class="' + ((cls || '') + (isActive(file) ? ' active' : '')).trim() + '"' + (isActive(file) ? ' aria-current="page"' : '') + '>' + label + '</a>'
    }
    return link('services.html', 'Services') + link('portfolio.html', 'Selected work') + link('start.html', 'Inquire ' + I('arrow-up-right', 14), 'nav-inquire')
  }

  function initHeader() {
    var host = document.getElementById('site-header')
    var open = false
    var header = document.createElement('header')
    header.innerHTML =
      '<a href="index.html" class="wordmark" aria-label="Fernwood Landscape Co. home"><span class="wordmark-mark">f<span>·</span></span><span class="wordmark-name">FERNWOOD<small>LANDSCAPE CO. · WILLOW CREEK</small></span></a>' +
      '<nav class="desktop-nav" aria-label="Main navigation">' + navLinks() + '</nav>' +
      '<button class="menu-toggle" aria-label="Open navigation" aria-expanded="false" type="button"></button>' +
      '<nav class="mobile-nav" aria-label="Mobile navigation" hidden>' + navLinks() + '<a href="' + PHONE_HREF + '">(555) 447-3190</a></nav>'
    var toggle = header.querySelector('.menu-toggle')
    var mobile = header.querySelector('.mobile-nav')
    var scrolled = false

    function paint() {
      header.className = 'site-header font-sans' + (scrolled || page !== 'home' ? ' is-scrolled' : '') + (open ? ' menu-open' : '')
      toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation')
      toggle.setAttribute('aria-expanded', String(open))
      toggle.innerHTML = I(open ? 'x' : 'menu')
      hydrateIcons(toggle)
      mobile.hidden = !open
    }
    toggle.addEventListener('click', function () { open = !open; paint() })
    mobile.addEventListener('click', function (e) { if (e.target.closest('a')) { open = false; paint() } })
    function onScroll() {
      var next = window.scrollY > 48
      if (next !== scrolled) { scrolled = next; paint() }
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    scrolled = window.scrollY > 48
    paint()
    host.replaceWith(header)
    hydrateIcons(header)
  }

  function initFooter() {
    var host = document.getElementById('site-footer')
    var footer = document.createElement('footer')
    footer.className = 'site-footer'
    footer.innerHTML =
      '<div class="footer-top">' +
      '<div class="footer-brand"><a href="index.html" class="wordmark"><span class="wordmark-mark">f<span>·</span></span><span class="wordmark-name">FERNWOOD<small>LANDSCAPE CO. · WILLOW CREEK</small></span></a><p>Outdoor spaces,<br />thoughtfully made.</p></div>' +
      '<div class="footer-col"><span class="eyebrow">COME FIND US</span><p>18 Millstone Lane<br />Willow Creek, CA 95573</p><p>Monday–Friday<br />8:00 am–5:00 pm</p></div>' +
      '<div class="footer-col"><span class="eyebrow">OUR NEIGHBORHOOD</span><p>Willow Creek<br />Alder Ridge · Pine Hollow<br />The Upper Valley</p><a href="' + PHONE_HREF + '">(555) 447-3190 ' + I('arrow-up-right', 13) + '</a></div>' +
      '<div class="footer-col footer-links"><span class="eyebrow">TAKE A LOOK</span><a href="services.html">Services</a><a href="portfolio.html">Selected work</a><a href="start.html">Start a project</a></div>' +
      '</div>' +
      '<div class="footer-bottom"><span>© 2026 Fernwood Landscape Co.</span><span>Thoughtfully made in Willow Creek</span><a href="' + PHONE_HREF + '">(555) 447-3190</a></div>'
    host.replaceWith(footer)
    hydrateIcons(footer)
  }

  /* ---------- Responsive images ---------- */
  // Every photo has a full-size .avif and a phone-sized -800.avif next to it.
  var FULL_WIDTHS = { 'photo-1441974231531-c6227db76b6e': 2000 }
  function imgAttrs(url) {
    var m = /^assets\/(photo-[0-9a-f]+-[0-9a-f]+)\.avif$/.exec(url)
    if (!m) return 'src="' + url + '"'
    var w = FULL_WIDTHS[m[1]] || 1500
    return 'src="' + url + '" srcset="assets/' + m[1] + '-800.avif 800w, ' + url + ' ' + w + 'w" sizes="(max-width: 700px) 100vw, ' + w + 'px"'
  }

  /* ---------- Shared: project card ---------- */
  function projectCardHtml(project, alt) {
    return '<a href="portfolio.html?project=' + project.slug + '" class="project-card"><div class="project-card-image"><img ' + imgAttrs(project.hero) + ' alt="' + alt + '" loading="lazy" /></div><div class="project-card-info"><div><h3>' + project.title + '</h3><p>' + project.location + ' · ' + project.type + '</p></div><span>' + I('arrow-up-right', 15) + '</span></div></a>'
  }
  function projectCardEl(project, alt) {
    var tpl = document.createElement('template')
    tpl.innerHTML = projectCardHtml(project, alt)
    var el = tpl.content.firstChild
    hydrateIcons(el)
    return el
  }

  function setMeta(title, description) {
    document.title = title
    var meta = document.querySelector('meta[name="description"]')
    if (meta) meta.setAttribute('content', description)
    var pairs = [['og:title', title], ['og:description', description], ['twitter:title', title], ['twitter:description', description]]
    pairs.forEach(function (pair) {
      var tag = document.querySelector('meta[property="' + pair[0] + '"], meta[name="' + pair[0] + '"]')
      if (tag) tag.setAttribute('content', pair[1])
    })
  }

  /* ---------- Home ---------- */
  function initHome() {
    var grid = document.getElementById('home-projects')
    projects.slice(0, 6).forEach(function (project) {
      grid.appendChild(projectCardEl(project, project.title + ', a Fernwood garden project in ' + project.location))
    })

    var stages = document.querySelectorAll('[data-stage]')
    var images = document.querySelectorAll('.story-image-frame img')
    var counter = document.getElementById('story-current')
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return
        var active = Number(entry.target.getAttribute('data-stage'))
        counter.textContent = '0' + (active + 1)
        Array.prototype.forEach.call(images, function (img, index) { img.classList.toggle('active', index === active) })
      })
    }, { rootMargin: '-30% 0px -30% 0px' })
    Array.prototype.forEach.call(stages, function (node) { observer.observe(node) })
  }

  /* ---------- Portfolio ---------- */
  var FILTERS = ['All projects', 'Patios', 'Gardens', 'Outdoor Living', 'Full Yard']

  function initPortfolio() {
    var app = document.getElementById('app')
    var slug = new URLSearchParams(location.search).get('project')
    if (slug) return renderProject(app, slug)
    renderCollection(app)
  }

  function renderProject(app, slug) {
    var project = projects.filter(function (p) { return p.slug === slug })[0]
    if (!project) {
      app.className = 'project-detail section-wrap'
      app.innerHTML = '<h1 class="section-title">That garden has moved on.</h1><a href="portfolio.html" class="text-link">Back to selected work</a>'
      return
    }
    setMeta(project.title + ' | Fernwood Landscape Co.', project.story)
    app.innerHTML =
      '<section class="project-detail section-wrap">' +
      '<button class="back-link" type="button">' + I('arrow-left', 14) + ' All selected work</button>' +
      '<div class="detail-intro"><div><span class="section-label eyebrow">' + project.location + ' · ' + project.type + '</span><h1>' + project.title + '</h1></div><a href="start.html" class="text-link">Plan a garden of your own ' + I('arrow-up-right', 15) + '</a></div>' +
      '<div class="detail-grid"><img class="detail-main-image" ' + imgAttrs(project.images[0]) + ' alt="' + project.title + ' landscape, main view" />' +
      '<div class="detail-side"><img ' + imgAttrs(project.images[1]) + ' alt="' + project.title + ' garden detail" /><span class="eyebrow">A LITTLE ABOUT THIS PLACE</span><p>' + project.story + '</p>' +
      '<div class="detail-facts"><div><strong>' + project.size + '</strong><span>GARDEN AREA</span></div><div><strong>' + project.duration + '</strong><span>ON SITE</span></div><div><strong>' + project.location + '</strong><span>LOCATION</span></div><div><strong>' + project.budget + '</strong><span>INVESTMENT</span></div></div></div></div>' +
      '<img class="detail-wide-image" ' + imgAttrs(project.images[2]) + ' alt="Planting detail at ' + project.title + '" loading="lazy" />' +
      '<div class="detail-next"><a href="portfolio.html" class="text-link">Back to the whole collection ' + I('arrow-up-right', 15) + '</a></div></section>' +
      '<section class="final-cta"><div class="section-wrap final-cta-inner"><div><span class="eyebrow">YOUR GARDEN COULD BE NEXT</span><h2>Let’s walk it<br />together.</h2></div><a href="start.html" class="button-light">Start a conversation ' + I('arrow-up-right', 15) + '</a></div></section>'
    app.querySelector('.back-link').addEventListener('click', function () { location.href = 'portfolio.html' })
    hydrateIcons(app)
  }

  function renderCollection(app) {
    setMeta('Selected Gardens & Outdoor Spaces | Fernwood', 'A collection of considered landscapes, stone patios, gardens and outdoor rooms by Fernwood Landscape Co.')
    app.innerHTML =
      '<section class="page-hero"><div class="section-wrap page-hero-inner"><div><span class="section-label eyebrow">A GARDEN IS NEVER JUST A GARDEN</span><h1>Made for the<br />way you live.</h1></div><p>Every place starts with its own character. Here are a few gardens shaped by the land, the people who live there, and the little moments in between.</p></div></section>' +
      '<section class="portfolio-page"><div class="section-wrap"><div class="filters" aria-label="Filter projects"></div><div class="portfolio-full"></div></div></section>' +
      '<section class="final-cta"><div class="section-wrap final-cta-inner"><div><span class="eyebrow">YOUR PLACE, YOUR STORY</span><h2>Let’s make<br />room for it.</h2></div><a href="start.html" class="button-light">Tell us about your garden ' + I('arrow-up-right', 15) + '</a></div></section>'
    hydrateIcons(app)

    var filtersEl = app.querySelector('.filters')
    var gridEl = app.querySelector('.portfolio-full')
    var current = FILTERS[0]
    var cards = {}

    FILTERS.forEach(function (name) {
      var button = document.createElement('button')
      button.type = 'button'
      button.textContent = name
      button.addEventListener('click', function () { current = name; paint() })
      filtersEl.appendChild(button)
    })

    function paint() {
      Array.prototype.forEach.call(filtersEl.children, function (button, index) {
        var on = FILTERS[index] === current
        button.className = 'filter-button' + (on ? ' active' : '')
        button.setAttribute('aria-pressed', String(on))
      })
      var visible = projects.filter(function (p) { return current === 'All projects' || p.category === current })
      // Reuse existing cards so only newly shown ones play the entrance animation.
      var fresh = visible.map(function (project) {
        return cards[project.slug] || (cards[project.slug] = projectCardEl(project, project.title + ', ' + project.type + ' in ' + project.location))
      })
      gridEl.replaceChildren.apply(gridEl, fresh)
    }
    paint()
  }

  /* ---------- Start (inquiry wizard) ---------- */
  var PROJECT_TYPES = ['Patio or stonework', 'Planting & garden', 'Outdoor lighting', 'Fire feature', 'Water feature', 'Full landscape design', 'Something else']
  var BUDGETS = ['$15,000–$25,000', '$25,000–$50,000', '$50,000+']
  var TIMELINES = ['This season', 'Next season', 'Just exploring']
  var NEXT_STEPS = [
    ['01', 'We read your note', 'A founder looks over the details you shared and makes sure your project is a good fit.'],
    ['02', 'We get in touch', 'Within two business days, we’ll reach out for a quick, no-pressure conversation.'],
    ['03', 'We walk the land', 'If it feels right, we’ll find a time to visit your property and talk through the possibilities.']
  ]
  var INVESTMENTS = [['Patios & stonework', '$15k–$50k'], ['Garden & planting', '$15k–$40k'], ['Outdoor living', '$25k–$80k'], ['Full-yard transformation', '$40k–$80k']]

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;') }

  function initStart() {
    var app = document.getElementById('app')
    var state = { step: 1, types: [], budget: '', timeline: '', photoName: '', error: '', sent: false }

    app.innerHTML =
      '<section class="page-hero"><div class="section-wrap page-hero-inner"><div><span class="section-label eyebrow">A GOOD GARDEN STARTS WITH A CONVERSATION</span><h1>Tell us what<br />you’re dreaming of.</h1></div><p>Share a little about your place and what you have in mind. We’re a small studio, so every inquiry gets read by a real person — one of the two founders.</p></div></section>' +
      '<section class="section-wrap start-layout"><div class="form-card" id="inquiry-form"></div>' +
      '<aside class="start-sidebar"><h3>What happens next</h3>' +
      NEXT_STEPS.map(function (s) { return '<div class="next-step"><span>' + s[0] + '</span><div><strong>' + s[1] + '</strong><p>' + s[2] + '</p></div></div>' }).join('') +
      '<div class="investment-list"><span class="eyebrow">TYPICAL PROJECT INVESTMENT</span>' +
      INVESTMENTS.map(function (r) { return '<p><span>' + esc(r[0]) + '</span><strong>' + r[1] + '</strong></p>' }).join('') +
      '<p class="investment-note">Every property is different. We’ll talk through the right scope for yours before you commit.</p></div>' +
      '<p class="sidebar-call">Prefer a quick call? <a href="' + PHONE_HREF + '">(555) 447-3190</a></p></aside></section>'

    var card = document.getElementById('inquiry-form')

    function stepHtml() {
      if (state.step === 1) {
        return '<fieldset class="wizard-step"><legend class="form-legend">What are you hoping to make?</legend><p class="form-hint">Choose as many as you like.</p><div class="choice-grid">' +
          PROJECT_TYPES.map(function (t) {
            return '<label class="choice-chip"><input type="checkbox" value="' + esc(t) + '"' + (state.types.indexOf(t) > -1 ? ' checked' : '') + ' /><span>' + esc(t) + '</span></label>'
          }).join('') + '</div></fieldset>'
      }
      if (state.step === 2) {
        return '<fieldset class="wizard-step"><legend class="form-legend">A little about the scope.</legend><p class="form-hint">Our design-build projects typically begin at $15,000.</p><span class="field-legend">INVESTMENT RANGE</span><div class="choice-stack">' +
          BUDGETS.map(function (v) {
            return '<label class="choice-chip"><span>' + v + '</span><input type="radio" name="budget" value="' + v + '"' + (state.budget === v ? ' checked' : '') + ' /></label>'
          }).join('') + '</div><span class="field-legend timeline-legend">WHEN WOULD YOU LIKE TO BEGIN?</span><div class="choice-grid">' +
          TIMELINES.map(function (v) {
            return '<label class="choice-chip"><input type="radio" name="timeline" value="' + v + '"' + (state.timeline === v ? ' checked' : '') + ' /><span>' + v + '</span></label>'
          }).join('') + '</div></fieldset>'
      }
      return '<div class="wizard-step"><h2 class="form-legend">Where can we reach you?</h2><p class="form-hint">We’ll be in touch within two business days.</p><div class="field-grid">' +
        '<div class="field"><label for="name">Your name</label><input id="name" name="name" autocomplete="name" required placeholder="First and last" /></div>' +
        '<div class="field"><label for="email">Email address</label><input id="email" name="email" type="email" autocomplete="email" required placeholder="you@example.com" /></div>' +
        '<div class="field"><label for="phone">Phone</label><input id="phone" name="phone" type="tel" autocomplete="tel" required placeholder="(555) 000-0000" /></div>' +
        '<div class="field"><label for="address">Project address</label><input id="address" name="address" autocomplete="street-address" required placeholder="Street, town" /></div>' +
        '<label class="field full"><span>Anything else we should know? <span class="optional">OPTIONAL</span></span><input name="notes" placeholder="A little context helps us prepare" /></label>' +
        '<label class="file-field full"><input type="file" accept="image/*" />' + I('upload', 16) + '<span class="file-name">' + esc(state.photoName || 'Add a photo of your yard (optional)') + '</span></label>' +
        '</div></div>'
    }

    function render() {
      if (state.sent) {
        card.innerHTML = '<div class="success-panel"><div class="success-mark">' + I('check', 24) + '</div><span class="eyebrow">THANK YOU FOR REACHING OUT</span><h2>Your inquiry is ready.</h2><p>This concept form doesn’t send or store your details. In a live studio site, a founder would follow up within two business days. To talk with Fernwood, call <a href="' + PHONE_HREF + '">(555) 447-3190</a>.</p><a href="portfolio.html" class="text-link">Wander through a few gardens ' + I('arrow-right', 14) + '</a></div>'
        hydrateIcons(card)
        card.scrollIntoView({ block: 'start', behavior: 'instant' })
        return
      }
      card.innerHTML =
        '<form novalidate><div class="step-head"><span class="eyebrow">A FEW THINGS TO GET US STARTED</span><span class="eyebrow">0' + state.step + ' / 03</span></div>' +
        '<div class="form-progress" role="progressbar" aria-label="Inquiry form progress" aria-valuemin="1" aria-valuemax="3" aria-valuenow="' + state.step + '"><span style="width:' + (state.step / 3 * 100) + '%"></span></div>' +
        stepHtml() +
        (state.error ? '<p class="form-error" role="alert">' + state.error + '</p>' : '') +
        '<div class="form-nav">' +
        (state.step > 1
          ? '<button class="back-button" type="button" data-action="back">' + I('arrow-left', 13) + ' Back</button>'
          : '<span class="form-note">No obligation, ever.</span>') +
        (state.step < 3
          ? '<button class="button-dark" type="button" data-action="next">Continue ' + I('arrow-right', 14) + '</button>'
          : '<button class="button-dark" type="submit">Finish inquiry ' + I('arrow-right', 14) + '</button>') +
        '</div></form>'
      hydrateIcons(card)
      if (state.photoName) addRemoveButton()
    }

    function addRemoveButton() {
      var label = card.querySelector('.file-field')
      if (!label || label.querySelector('.remove-file')) return
      var button = document.createElement('button')
      button.type = 'button'
      button.className = 'remove-file'
      button.setAttribute('aria-label', 'Remove photo')
      button.innerHTML = I('x', 14)
      hydrateIcons(button)
      label.appendChild(button)
    }

    function setPhoto(name) {
      state.photoName = name
      var label = card.querySelector('.file-field')
      if (!label) return
      label.querySelector('.file-name').textContent = name || 'Add a photo of your yard (optional)'
      var existing = label.querySelector('.remove-file')
      if (name) addRemoveButton()
      else if (existing) existing.remove()
    }

    // Keep choice state in sync without re-rendering (keeps keyboard focus in place).
    card.addEventListener('change', function (e) {
      var input = e.target
      if (input.type === 'checkbox') {
        state.types = Array.prototype.map.call(card.querySelectorAll('input[type=checkbox]:checked'), function (c) { return c.value })
      } else if (input.name === 'budget') {
        state.budget = input.value
      } else if (input.name === 'timeline') {
        state.timeline = input.value
      } else if (input.type === 'file') {
        setPhoto(input.files && input.files[0] ? input.files[0].name : '')
      }
    })

    card.addEventListener('click', function (e) {
      var remove = e.target.closest('.remove-file')
      if (remove) {
        e.preventDefault()
        var fileInput = card.querySelector('input[type=file]')
        if (fileInput) fileInput.value = ''
        setPhoto('')
        return
      }
      var action = e.target.closest('[data-action]')
      if (!action) return
      e.preventDefault()
      state.error = ''
      if (action.getAttribute('data-action') === 'back') {
        state.step -= 1
      } else {
        if (state.step === 1 && !state.types.length) { state.error = 'Choose at least one kind of work to continue.'; return render() }
        if (state.step === 2 && (!state.budget || !state.timeline)) { state.error = 'Choose an investment range and a timeline to continue.'; return render() }
        state.step = Math.min(3, state.step + 1)
      }
      render()
    })

    card.addEventListener('submit', function (e) {
      e.preventDefault()
      state.error = ''
      if (!e.target.reportValidity()) return
      state.sent = true
      render()
    })

    render()
  }

  /* ---------- Boot ---------- */
  initHeader()
  initFooter()
  if (page === 'home') initHome()
  if (page === 'portfolio') initPortfolio()
  if (page === 'start') initStart()
  hydrateIcons()
})()
