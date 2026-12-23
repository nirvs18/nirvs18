(function () {
	'use strict';

	var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

	/* ---------- Live local clock ---------- */
	function pad(n) {
		return n < 10 ? '0' + n : '' + n;
	}

	function updateClock() {
		var d = new Date();
		var text = pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
		var clocks = document.querySelectorAll('.js-clock');
		for (var i = 0; i < clocks.length; i++) {
			clocks[i].textContent = text;
		}
	}
	updateClock();
	window.setInterval(updateClock, 1000);

	/* ---------- Scroll reveal ---------- */
	var revealItems = document.querySelectorAll('[data-reveal]');
	if ('IntersectionObserver' in window && !reduceMotion) {
		var observer = new IntersectionObserver(function (entries) {
			entries.forEach(function (entry) {
				if (entry.isIntersecting) {
					entry.target.classList.add('is-in');
					observer.unobserve(entry.target);
				}
			});
		}, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });

		for (var i = 0; i < revealItems.length; i++) {
			observer.observe(revealItems[i]);
		}
	} else {
		for (var j = 0; j < revealItems.length; j++) {
			revealItems[j].classList.add('is-in');
		}
	}

	/* ---------- Gentle parallax for the quote collage (desktop only) ---------- */
	var stage = document.querySelector('.quote-stage');
	if (stage && !reduceMotion && window.matchMedia('(min-width: 821px)').matches) {
		var layers = stage.querySelectorAll('[data-speed]');
		var ticking = false;

		var updateParallax = function () {
			var rect = stage.getBoundingClientRect();
			var viewport = window.innerHeight || document.documentElement.clientHeight;
			var total = viewport + rect.height;
			var progress = (viewport - rect.top) / total; // 0 when entering, 1 when leaving
			for (var k = 0; k < layers.length; k++) {
				var speed = parseFloat(layers[k].getAttribute('data-speed')) || 0;
				var shift = (progress - 0.5) * speed * 900;
				layers[k].style.transform = 'translate3d(0,' + shift.toFixed(2) + 'px,0)';
			}
			ticking = false;
		};

		var requestParallax = function () {
			if (!ticking) {
				window.requestAnimationFrame(updateParallax);
				ticking = true;
			}
		};

		window.addEventListener('scroll', requestParallax, { passive: true });
		window.addEventListener('resize', requestParallax);
		updateParallax();
	}

	/* ---------- Contact form: opens the visitor's email app ---------- */
	var form = document.getElementById('contact-form');
	if (form) {
		form.addEventListener('submit', function (event) {
			event.preventDefault();

			var nameEl = document.getElementById('cf-name');
			var emailEl = document.getElementById('cf-email');
			var messageEl = document.getElementById('cf-message');
			var note = document.getElementById('form-note');

			var name = (nameEl.value || '').trim();
			var email = (emailEl.value || '').trim();
			var message = (messageEl.value || '').trim();

			if (!name || !email || !message) {
				note.textContent = 'Please fill in all fields.';
				if (!name) { nameEl.focus(); } else if (!email) { emailEl.focus(); } else { messageEl.focus(); }
				return;
			}

			if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
				note.textContent = 'Please enter a valid email address.';
				emailEl.focus();
				return;
			}

			var subject = 'Portfolio inquiry from ' + name;
			var body = message + '\n\n— ' + name + ' (' + email + ')';
			note.textContent = 'Opening your email app…';

			window.location.href = 'mailto:nirvs18@gmail.com'
				+ '?subject=' + encodeURIComponent(subject)
				+ '&body=' + encodeURIComponent(body);
		});
	}
})();
