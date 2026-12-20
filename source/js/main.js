// Helpers based on https://github.com/cferdinandi/buoy.
function hasClass(elem, className) {
	return new RegExp('(^|\\s)' + className + '(\\s|$)').test(elem.className);
}
function addClass(elem, className) {
	if (!hasClass(elem, className)) {
		elem.className += (elem.className ? ' ' : '') + className;
	}
}
function removeClass(elem, className) {
	if (hasClass(elem, className)) {
		elem.className = elem.className.replace(new RegExp('(^|\\s)*' + className + '(\\s|$)*', 'g'), '');
	}
}
function toggleClass(elem, className) {
	if (hasClass(elem, className)) {
		removeClass(elem, className);
	} else {
		addClass(elem, className);
	}
}

// Update the color theme toggle.
(function() {
	var root = document.documentElement;
	var toggle = document.getElementById('theme-toggle');

	var shapeExample = document.querySelector('object#svg[type="image/svg+xml"]');

	function setShapeTheme() {
		var svgDocument = shapeExample && shapeExample.contentDocument;
		if (svgDocument && svgDocument.documentElement) {
			svgDocument.documentElement.setAttribute('data-theme', root.getAttribute('data-theme'));
		}
	}

	function setTheme(theme) {
		root.setAttribute('data-theme', theme);
		root.style.colorScheme = theme;
		setShapeTheme();
		if (toggle) {
			var isDark = theme == 'dark';
			toggle.setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
			toggle.dataset.nextTheme = isDark ? 'light' : 'dark';
			toggle.querySelector('span').textContent = isDark ? 'Light theme' : 'Dark theme';
		}
	}

	if (shapeExample) {
		shapeExample.addEventListener('load', setShapeTheme);
	}

	setTheme(root.getAttribute('data-theme') || 'light');

	if (toggle) {
		toggle.onclick = function() {
			var theme = root.getAttribute('data-theme') == 'dark' ? 'light' : 'dark';
			try {
				localStorage.setItem('theme', theme);
			} catch (e) {
			}
			setTheme(theme);
		};
	}
})();

// Spice up the side nav.
(function() {
	var nav = document.getElementById('sidenav');
	if (nav) {
		var path = location.pathname.replace(/\/$/, '').replace(/^\//, '');
		var lis = nav.getElementsByTagName('li');
		for (var i = 0, li; li = lis[i]; ++i) {
			var a = li.firstChild;
			if (!a) continue;
			var ul = li.children[1];
			var aPath = a.pathname.replace(/\/$/, '').replace(/^\//, '');
			if (path == aPath && !a.hash) {
				addClass(a, 'active');
			} else if (path.indexOf(aPath) != 0) {
				if (ul) {
					addClass(ul, 'hide');
				}
			}
			if (ul) {
				var span = document.createElement('span');
				addClass(span, 'expander');
				if (hasClass(ul, 'hide')) {
					addClass(span, 'open');
				}
				span.onclick = (function(ul) {
					return function() {
						toggleClass(ul, 'hide');
						toggleClass(this, 'open');
					};
				})(ul);
				ul.parentNode.appendChild(span);
			}
		}
	}
})();

// Make ctrl+click on <dt> and <hN> tags anchor the page with id.
(function() {
	var tags = ['dt', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'span'];
	for (i = 0; tag = tags[i]; ++i) {
		var elems = document.getElementsByTagName(tag);
		for (var j = 0, elem; elem = elems[j]; ++j) {
			if (elem.id) {
				elem.onclick = function(e) {
					if (e.ctrlKey) {
						window.location.hash = this.id;
					}
				};
			}
		}
	}
})();

// Add # Heading Anchor to the same tags you can Ctrl+Click on
// if the HTML element has an id and is one of the tags below
// Both window.onload and document.onload do the job but i chose the former
(window.addEventListener("load", function() {
	// Tags are copy pasted from the function above
	var tags = ['dt', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'span'];
	// Some elements that don't need to be anchored exist and have special IDs, this list will exclude them
	var specialIDToExclude = ['SomeNote', 'Note'];
	// This returns all the elements that have the `id` tag 
	var elementsWithId = document.querySelectorAll("[id]");

	elementsWithId.forEach(function(elementFound) {
		// We could forEach again, but Array.prototype.includes() already
		// dose the job. We also check if the element is in .docs-content,
		// since the Manual text on the navbar has an ID (for some reason).
		// We also exclude some special IDs (mostly from the alert boxes).
		// Lowercase cause tagName returns it in ALLCAPS
		if (tags.includes(elementFound.tagName.toLowerCase()) &&
			!specialIDToExclude.includes(elementFound.id) &&
			elementFound.closest('.docs-content') ) {
			// create an anchor element onto which we just add a href to the id the elementFound has
			var anchor = document.createElement('a');
			anchor.href = '#' + elementFound.id;
			anchor.textContent = '#';
			anchor.classList.add('heading-anchor');
			anchor.title='Click to set URL with this anchor';

			// Tooltip for Phone when hovering, commented out since Popper.js is not
			// one of the included libraries (yet)
			//anchor.setAttribute('data-toggle', 'tooltip');			
			//anchor.setAttribute('data-placement', 'top');
			
			// adds the ampersend at the end of elementFound
			// e.g. <h1 id="first">Header<a href=#first>#</a></h1>
			elementFound.appendChild(anchor);
		}
	})
}));

// Add controls to highlighted code blocks.
document.querySelectorAll('.highlight').forEach((block) => {
	const code = block.querySelector('.code pre') || block.querySelector('pre');
	if (!code) {
		return;
	}

	const actions = document.createElement('div');
	actions.className = 'code-actions';

	const download = block.previousElementSibling;
	if (download && download.matches('a.download')) {
		download.textContent = 'Download';
		actions.appendChild(download);
	}

	const copy = document.createElement('button');
	copy.type = 'button';
	copy.textContent = 'Copy';
	copy.setAttribute('aria-live', 'polite');
	let resetLabel;
	copy.addEventListener('click', async () => {
		try {
			await navigator.clipboard.writeText(code.innerText);
			copy.textContent = 'Copied';
		} catch {
			copy.textContent = 'Copy failed';
		}
		window.clearTimeout(resetLabel);
		resetLabel = window.setTimeout(() => {
			copy.textContent = 'Copy';
		}, 1500);
	});
	actions.appendChild(copy);
	block.prepend(actions);
});

// Keep ordinary image links usable without modal dialog support.
const preview = document.getElementById('image-preview');
if (preview && preview.showModal) {
	const image = preview.querySelector('img');
	document.querySelectorAll('a[data-fancybox]').forEach((link) => {
		link.addEventListener('click', (event) => {
			if (event.defaultPrevented || event.button !== 0 || event.ctrlKey ||
				event.metaKey || event.shiftKey || event.altKey) {
				return;
			}
			event.preventDefault();
			image.alt = link.querySelector('img')?.alt || link.textContent.trim();
			image.src = link.href;
			preview.showModal();
		});
	});

	async function closePreview() {
		if (preview.classList.contains('closing')) return;
		preview.classList.add('closing');
		await Promise.allSettled(preview.getAnimations().map(animation => animation.finished));
		preview.close();
		preview.classList.remove('closing');
	}

	preview.addEventListener('cancel', (event) => {
		event.preventDefault();
		closePreview();
	});
	preview.addEventListener('click', (event) => {
		if (preview.classList.contains('closing')) return;
		if (event.target === image) {
			preview.classList.toggle('zoomed');
		} else {
			closePreview();
		}
	});
	preview.addEventListener('close', () => {
		preview.classList.remove('zoomed');
		image.removeAttribute('src');
	});
}

// Mobile docs navigation.
const menu = document.getElementById('menu');
if (menu) {
	const desktop = window.matchMedia('(min-width: 991px)');
	const opener = document.querySelector('#nav-button button');
	const close = menu.querySelector('.closeButton');

	function setOpen(open) {
		menu.classList.toggle('is-open', open);
		opener.setAttribute('aria-expanded', String(open));
		if (open) {
			close.focus({ preventScroll: true });
		} else if (!desktop.matches && menu.contains(document.activeElement)) {
			opener.focus({ preventScroll: true });
		}
	}

	opener.addEventListener('click', () => setOpen(!menu.classList.contains('is-open')));
	close.addEventListener('click', () => setOpen(false));
	desktop.addEventListener('change', () => setOpen(false));
	document.addEventListener('keydown', (event) => {
		if (event.key === 'Escape' && menu.classList.contains('is-open')) {
			setOpen(false);
		}
	});
	document.addEventListener('click', (event) => {
		if (!menu.classList.contains('is-open') || opener.contains(event.target)) return;
		if (!menu.contains(event.target) || event.target.closest('a[href]')) {
			setOpen(false);
		}
	});

	// Only start an opening swipe near the left edge. Leave vertical scrolling alone.
	let start;
	document.addEventListener('touchstart', (event) => {
		start = null;
		if (desktop.matches || event.touches.length !== 1 || document.querySelector('dialog[open]')) return;
		const touch = event.touches[0];
		if (touch.clientX <= 32 || menu.contains(event.target)) {
			start = touch;
		}
	}, { passive: true });
	document.addEventListener('touchend', (event) => {
		if (!start || desktop.matches) return;
		const end = event.changedTouches[0];
		const dx = end.clientX - start.clientX;
		const dy = end.clientY - start.clientY;
		start = null;
		if (Math.abs(dx) >= 50 && Math.abs(dx) > Math.abs(dy) * 2) {
			setOpen(dx > 0);
		}
	});
}
