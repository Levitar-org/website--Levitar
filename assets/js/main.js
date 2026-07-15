/* ============ NAVIGATION ============ */

function initNavigation() {
  var header = document.querySelector('.header');
  var menuToggle = document.querySelector('.menu-toggle');
  var nav = document.querySelector('.header-nav');
  var overlay = document.querySelector('.overlay');
  var navLinks = document.querySelectorAll('.header-nav a');

  window.addEventListener('scroll', function () {
    if (window.pageYOffset > 100) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  }, { passive: true });

  function openMenu() {
    menuToggle.classList.add('active');
    nav.classList.add('open');
    overlay.classList.add('visible');
    document.body.style.overflow = 'hidden';
  }

  function closeMenu() {
    menuToggle.classList.remove('active');
    nav.classList.remove('open');
    overlay.classList.remove('visible');
    document.body.style.overflow = '';
  }

  if (menuToggle) {
    menuToggle.addEventListener('click', function () {
      nav.classList.contains('open') ? closeMenu() : openMenu();
    });
  }

  if (overlay) {
    overlay.addEventListener('click', closeMenu);
  }

  navLinks.forEach(function (link) {
    link.addEventListener('click', closeMenu);
  });

  window.addEventListener('resize', function () {
    if (window.innerWidth > 768) closeMenu();
  });
}

/* ============ ANIMATIONS ============ */

function initScrollReveal() {
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry, index) {
      if (entry.isIntersecting) {
        var delay = entry.target.dataset.delay || (index * 100);
        setTimeout(function () {
          entry.target.classList.add('revealed');
        }, parseInt(delay));
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  });

  document.querySelectorAll('.reveal').forEach(function (el) {
    observer.observe(el);
  });
}

function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      var href = anchor.getAttribute('href');
      if (href === '#') return;
      var target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        var headerOffset = 80;
        var elementPosition = target.getBoundingClientRect().top;
        var offsetPosition = elementPosition + window.pageYOffset - headerOffset;
        window.scrollTo({ top: offsetPosition, behavior: 'smooth' });
      }
    });
  });
}

/* ============ ACCORDION ============ */

function initAccordion() {
  document.querySelectorAll('.accordion-header').forEach(function (header) {
    header.addEventListener('click', function () {
      var accordion = header.parentElement;
      var content = accordion.querySelector('.accordion-content');
      var isActive = accordion.classList.contains('active');

      if (isActive) {
        accordion.classList.remove('active');
        content.style.maxHeight = null;
      } else {
        accordion.classList.add('active');
        content.style.maxHeight = content.scrollHeight + 'px';
      }
    });
  });
}

/* ============ FORM ============ */

function initForm() {
  var form = document.getElementById('contactForm');
  if (!form) return;

  var fields = form.querySelectorAll('.form-input, .form-select, .form-textarea');

  fields.forEach(function (field) {
    field.addEventListener('blur', function () {
      validateField(field);
    });
    field.addEventListener('input', function () {
      if (field.classList.contains('error')) {
        validateField(field);
      }
    });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var isValid = true;

    fields.forEach(function (field) {
      if (!validateField(field)) {
        isValid = false;
      }
    });

    if (isValid) {
      var formWrap = form.parentElement;
      form.style.display = 'none';
      var success = document.createElement('div');
      success.className = 'form-success';
      success.innerHTML =
        '<div class="form-success-icon">' +
        '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>' +
        '</div>' +
        '<h3>Mensaje enviado</h3>' +
        '<p>Gracias por contactarnos. Te responderemos en las próximas 48 horas hábiles.</p>';
      formWrap.appendChild(success);
    }
  });

  function validateField(field) {
    var errorEl = field.parentElement.querySelector('.form-error');
    var isValid = true;

    if (field.hasAttribute('required') && !field.value.trim()) {
      isValid = false;
      showError(field, errorEl, 'Este campo es obligatorio');
    } else if (field.type === 'email' && field.value.trim() && !isValidEmail(field.value)) {
      isValid = false;
      showError(field, errorEl, 'Ingresá un email válido');
    } else {
      clearError(field, errorEl);
    }

    return isValid;
  }

  function showError(field, errorEl, message) {
    field.classList.add('error');
    if (!errorEl) {
      errorEl = document.createElement('div');
      errorEl.className = 'form-error';
      field.parentElement.appendChild(errorEl);
    }
    errorEl.textContent = message;
  }

  function clearError(field, errorEl) {
    field.classList.remove('error');
    if (errorEl) {
      errorEl.textContent = '';
    }
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }
}

/* ============ INIT ============ */

document.addEventListener('DOMContentLoaded', function () {
  initNavigation();
  initScrollReveal();
  initSmoothScroll();
  initAccordion();
  initForm();
});
