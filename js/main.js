/* ==========================================================================
   Mr. Clean — Houston | Site Interactions
   Tracking-ready: pushes to window.dataLayer for GTM / GA4 / Google Ads.
   ========================================================================== */
(function(){
  "use strict";

  window.dataLayer = window.dataLayer || [];
  function track(eventName, params){
    params = params || {};
    window.dataLayer.push(Object.assign({ event: eventName }, params));
    if (window.location.hash === '#debug-tracking') {
      console.log('[tracking]', eventName, params);
    }
  }
  window.mcTrack = track;

  document.addEventListener('DOMContentLoaded', function(){

    /* ---------------- Header scroll state ---------------- */
    var header = document.querySelector('.site-header');
    function onScroll(){
      if(!header) return;
      if(window.scrollY > 12){ header.classList.add('scrolled'); }
      else{ header.classList.remove('scrolled'); }
    }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive:true });

    /* ---------------- Mobile nav toggle ---------------- */
    var navToggle = document.querySelector('.nav-toggle');
    var mainNav = document.querySelector('.main-nav');
    if(navToggle && mainNav){
      navToggle.addEventListener('click', function(){
        navToggle.classList.toggle('open');
        mainNav.classList.toggle('open');
        document.body.style.overflow = mainNav.classList.contains('open') ? 'hidden' : '';
      });
      // Mobile dropdown accordion
      document.querySelectorAll('.has-dropdown > a').forEach(function(link){
        link.addEventListener('click', function(e){
          if(window.innerWidth <= 1080){
            var parent = link.closest('.has-dropdown');
            var isServices = parent.querySelector('.dropdown');
            if(isServices){
              e.preventDefault();
              parent.classList.toggle('open');
            }
          }
        });
      });
      // close menu when a real link is clicked
      mainNav.querySelectorAll('a:not(.has-dropdown > a)').forEach(function(a){
        a.addEventListener('click', function(){
          mainNav.classList.remove('open');
          navToggle.classList.remove('open');
          document.body.style.overflow = '';
        });
      });
    }

    /* ---------------- Reveal on scroll ---------------- */
    var revealEls = document.querySelectorAll('.reveal');
    if('IntersectionObserver' in window && revealEls.length){
      var io = new IntersectionObserver(function(entries){
        entries.forEach(function(entry){
          if(entry.isIntersecting){
            entry.target.classList.add('in');
            io.unobserve(entry.target);
          }
        });
      }, { threshold:0.15, rootMargin:'0px 0px -40px 0px' });
      revealEls.forEach(function(el){ io.observe(el); });
    } else {
      revealEls.forEach(function(el){ el.classList.add('in'); });
    }

    /* ---------------- Animated counters ---------------- */
    var counters = document.querySelectorAll('[data-count]');
    if(counters.length){
      var counted = new WeakSet();
      var cio = new IntersectionObserver(function(entries){
        entries.forEach(function(entry){
          if(entry.isIntersecting && !counted.has(entry.target)){
            counted.add(entry.target);
            animateCount(entry.target);
          }
        });
      }, { threshold:0.5 });
      counters.forEach(function(el){ cio.observe(el); });
    }
    function animateCount(el){
      var target = parseFloat(el.getAttribute('data-count'));
      var suffix = el.getAttribute('data-suffix') || '';
      var duration = 1400;
      var startTime = null;
      function step(ts){
        if(!startTime) startTime = ts;
        var progress = Math.min((ts - startTime) / duration, 1);
        var eased = 1 - Math.pow(1 - progress, 3);
        var current = (target * eased);
        el.textContent = (target % 1 === 0 ? Math.floor(current) : current.toFixed(1)) + suffix;
        if(progress < 1){ requestAnimationFrame(step); }
        else { el.textContent = target + suffix; }
      }
      requestAnimationFrame(step);
    }

    /* ---------------- Testimonial slider ---------------- */
    var slider = document.querySelector('.testimonial-slider');
    if(slider){
      var sliderTrack = slider.querySelector('.t-slides');
      var slides = slider.querySelectorAll('.t-slide');
      var dotsWrap = slider.querySelector('.t-nav');
      var prevBtn = slider.querySelector('.t-arrow.prev');
      var nextBtn = slider.querySelector('.t-arrow.next');
      var idx = 0;
      var total = slides.length;

      slides.forEach(function(_, i){
        var dot = document.createElement('button');
        dot.className = 't-dot' + (i === 0 ? ' active' : '');
        dot.setAttribute('aria-label', 'Show testimonial ' + (i+1));
        dot.addEventListener('click', function(){ goTo(i); });
        dotsWrap.appendChild(dot);
      });
      var dots = dotsWrap.querySelectorAll('.t-dot');

      function goTo(i){
        idx = (i + total) % total;
        sliderTrack.style.transform = 'translateX(-' + (idx * 100) + '%)';
        dots.forEach(function(d, di){ d.classList.toggle('active', di === idx); });
      }
      if(prevBtn) prevBtn.addEventListener('click', function(){ goTo(idx - 1); });
      if(nextBtn) nextBtn.addEventListener('click', function(){ goTo(idx + 1); });

      var autoplay = setInterval(function(){ goTo(idx + 1); }, 6000);
      slider.addEventListener('mouseenter', function(){ clearInterval(autoplay); });
      slider.addEventListener('mouseleave', function(){ autoplay = setInterval(function(){ goTo(idx+1); }, 6000); });

      // touch swipe
      var startX = 0;
      sliderTrack.addEventListener('touchstart', function(e){ startX = e.touches[0].clientX; }, {passive:true});
      sliderTrack.addEventListener('touchend', function(e){
        var diff = e.changedTouches[0].clientX - startX;
        if(diff > 50) goTo(idx - 1);
        else if(diff < -50) goTo(idx + 1);
      }, {passive:true});
    }

    /* ---------------- FAQ accordion ---------------- */
    document.querySelectorAll('.faq-item').forEach(function(item){
      var q = item.querySelector('.faq-q');
      var a = item.querySelector('.faq-a');
      q.addEventListener('click', function(){
        var wasOpen = item.classList.contains('open');
        item.parentElement.querySelectorAll('.faq-item').forEach(function(other){
          other.classList.remove('open');
          other.querySelector('.faq-a').style.maxHeight = null;
        });
        if(!wasOpen){
          item.classList.add('open');
          a.style.maxHeight = a.scrollHeight + 'px';
        }
      });
    });

    /* ---------------- Service filter chips (services.html) ---------------- */
    var filterRow = document.querySelector('.filter-row');
    if(filterRow){
      var chips = filterRow.querySelectorAll('.filter-chip');
      var cards = document.querySelectorAll('[data-category]');
      chips.forEach(function(chip){
        chip.addEventListener('click', function(){
          chips.forEach(function(c){ c.classList.remove('active'); });
          chip.classList.add('active');
          var cat = chip.getAttribute('data-filter');
          cards.forEach(function(card){
            if(cat === 'all' || card.getAttribute('data-category') === cat){
              card.style.display = '';
            } else {
              card.style.display = 'none';
            }
          });
        });
      });
    }

    /* ---------------- Click-to-call & CTA tracking ---------------- */
    document.querySelectorAll('a[href^="tel:"]').forEach(function(a){
      a.addEventListener('click', function(){
        track('phone_click', { link_text: a.textContent.trim(), phone: a.getAttribute('href').replace('tel:','') });
      });
    });
    document.querySelectorAll('[data-track]').forEach(function(el){
      el.addEventListener('click', function(){
        track(el.getAttribute('data-track'), { label: el.getAttribute('data-track-label') || el.textContent.trim() });
      });
    });

    /* ---------------- Lead forms (hero mini-form, contact page, sticky) ---------------- */
    document.querySelectorAll('form[data-lead-form]').forEach(function(form){
      form.addEventListener('submit', function(e){
        e.preventDefault();
        var formName = form.getAttribute('data-lead-form');

        // basic phone validation
        var phoneField = form.querySelector('[name="phone"]');
        if(phoneField){
          var digits = phoneField.value.replace(/\D/g,'');
          if(digits.length < 10){
            phoneField.focus();
            phoneField.style.borderColor = '#E5484D';
            return;
          }
        }

        var payload = {};
        new FormData(form).forEach(function(value, key){ payload[key] = value; });

        track('generate_lead', {
          form_name: formName,
          service_needed: payload.service || payload.service_radio || '',
          form_location: formName
        });
        track('form_submit', { form_name: formName });

        // Show success state
        var wrapper = form.closest('[data-form-wrapper]') || form.parentElement;
        var success = wrapper.querySelector('.form-success');
        if(success){
          form.style.display = 'none';
          success.style.display = 'block';
        } else {
          var btn = form.querySelector('button[type="submit"]');
          if(btn){
            var original = btn.innerHTML;
            btn.innerHTML = 'Thank you! We’ll call you shortly ✓';
            btn.style.background = 'var(--green-600)';
            setTimeout(function(){ btn.innerHTML = original; btn.style.background=''; form.reset(); }, 3500);
          }
        }
      });
    });

    /* Phone auto-format (US) */
    document.querySelectorAll('input[type="tel"]').forEach(function(input){
      input.addEventListener('input', function(){
        var d = input.value.replace(/\D/g,'').slice(0,10);
        var out = d;
        if(d.length > 6) out = '(' + d.slice(0,3) + ') ' + d.slice(3,6) + '-' + d.slice(6);
        else if(d.length > 3) out = '(' + d.slice(0,3) + ') ' + d.slice(3);
        else if(d.length > 0) out = '(' + d;
        input.value = out;
      });
    });

    /* ---------------- Current year in footer ---------------- */
    document.querySelectorAll('[data-year]').forEach(function(el){ el.textContent = new Date().getFullYear(); });

    /* ---------------- Graceful image fallback ---------------- */
    var placeholderSVG = "data:image/svg+xml;utf8," + encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600"><defs>' +
      '<linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="#123A5E"/><stop offset="1" stop-color="#0AA89E"/>' +
      '</linearGradient></defs><rect width="800" height="600" fill="url(#g)"/>' +
      '<text x="50%" y="50%" fill="#ffffff" font-family="Arial" font-size="28" text-anchor="middle" opacity="0.85">Mr. Clean — Houston</text></svg>'
    );
    document.querySelectorAll('img').forEach(function(img){
      img.addEventListener('error', function(){
        if(img.src.indexOf('data:image') === 0) return;
        img.onerror = null;
        img.src = placeholderSVG;
      });
    });

  });
})();
