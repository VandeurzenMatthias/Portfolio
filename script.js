// Theme toggle functionality
const themeToggle = document.getElementById('theme-toggle');
const currentTheme = localStorage.getItem('theme');

if (currentTheme) {
    document.documentElement.setAttribute('data-theme', currentTheme);
}

if (themeToggle) {
    themeToggle.addEventListener('click', () => {
        let theme = document.documentElement.getAttribute('data-theme');
        if (theme === 'dark') {
            theme = 'light';
        } else {
            theme = 'dark';
        }
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);
    });
}

// Smooth scrolling for navigation links
document.querySelectorAll('nav a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();

        document.querySelector(this.getAttribute('href')).scrollIntoView({
            behavior: 'smooth'
        });
    });
});

// Form submission handling with Formspree
const contactForm = document.getElementById('contact-form');
const formStatus = document.getElementById('form-status');

if (contactForm) {
    contactForm.addEventListener('submit', async function(e) {
        const action = (contactForm.getAttribute('action') || '').trim().toLowerCase();
        if (action.startsWith('mailto:')) {
            // Let the browser handle mailto form submission via default behavior.
            return;
        }

        e.preventDefault();
        
        const data = new FormData(contactForm);
        const submitBtn = contactForm.querySelector('button[type="submit"]');
        
        // Show loading state
        submitBtn.disabled = true;
        submitBtn.innerText = 'Sending...';
        formStatus.innerText = '';
        formStatus.className = 'form-status';

        try {
            const response = await fetch(contactForm.action, {
                method: 'POST',
                body: data,
                headers: {
                    'Accept': 'application/json'
                }
            });

            if (response.ok) {
                // Success
                formStatus.innerText = 'Thanks for reaching out! I will get back to you as soon as possible.';
                formStatus.className = 'form-status success';
                contactForm.reset();
            } else {
                // Error from server
                const errorData = await response.json();
                if (Object.hasOwnProperty.call(errorData, 'errors')) {
                    formStatus.innerText = errorData["errors"].map(error => error["message"]).join(", ");
                } else {
                    formStatus.innerText = 'Oops! There was a problem submitting your form.';
                }
                formStatus.className = 'form-status error';
            }
        } catch (error) {
            // Network error
            formStatus.innerText = 'Oops! There was a problem submitting your form.';
            formStatus.className = 'form-status error';
        } finally {
            // Restore button state
            submitBtn.disabled = false;
            submitBtn.innerText = 'Send Message';
        }
    });
}

// Morphing title effect
const typewriterElement = document.getElementById('typewriter');
const phrases = [
    'I am the bridge between your art and your code.',
    'I am a 3D Artist at heart.',
    'I have shipped 9+ projects on 6 different platforms.',
    'I am a surviver of the Nintendo, Meta, Playstation and pico Lotcheck process.',
    'I am a a Smurf-approved environment builder',
    'I am your guide from whitebox to the live storefront',
    'I paint miniatures when the PC is off.',
    'I am probably at the ice hockey rink right now.'
];
let phraseIndex = 0;

function startMorphingTitle() {
    if (!typewriterElement || !phrases.length) {
        return;
    }

    typewriterElement.textContent = phrases[0];
    if (phrases.length === 1) {
        return;
    }

    window.setInterval(() => {
        const nextIndex = (phraseIndex + 1) % phrases.length;
        typewriterElement.classList.remove('morph-in');
        typewriterElement.classList.add('morph-out');

        window.setTimeout(() => {
            typewriterElement.textContent = phrases[nextIndex];
            typewriterElement.classList.remove('morph-out');
            typewriterElement.classList.add('morph-in');
            phraseIndex = nextIndex;
        }, 180);
    }, 3600);
}

function initProfileRotator() {
    const profileImage = document.getElementById('profile-rotator');
    const frames = ['assets/profile-00.png', 'assets/profile-01.png'];

    if (!profileImage || frames.length < 1) {
        return;
    }

    frames.forEach((src) => {
        const preload = new Image();
        preload.src = src;
    });

    let currentFrame = 0;
    let rotateTimer = null;
    let isTransitioning = false;
    profileImage.src = frames[currentFrame];

    const queueNextAutoRotate = () => {
        if (rotateTimer) {
            window.clearTimeout(rotateTimer);
        }
        rotateTimer = window.setTimeout(() => {
            advanceFrame();
        }, 10000);
    };

    const advanceFrame = () => {
        if (isTransitioning) {
            return;
        }
        isTransitioning = true;
        const nextFrame = (currentFrame + 1) % frames.length;
        profileImage.classList.remove('profile-morph-in');
        profileImage.classList.add('profile-morph-out');

        window.setTimeout(() => {
            profileImage.src = frames[nextFrame];
            profileImage.classList.remove('profile-morph-out');
            profileImage.classList.add('profile-morph-in');
            currentFrame = nextFrame;
            isTransitioning = false;
            queueNextAutoRotate();
        }, 220);
    };

    queueNextAutoRotate();
}

function initInteractiveDotField() {
    const aboutSection = document.getElementById('about');
    const canvas = document.createElement('canvas');
    canvas.id = 'dot-field';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.prepend(canvas);

    const ctx = canvas.getContext('2d');
    if (!ctx) {
        return;
    }

    const spacing = 34;
    const dotRadius = 1.3;
    const revealRadius = 230;
    const repelRadius = 115;
    const maxShift = 10;
    const baseAlpha = 0.0025;
    const revealAlpha = 0.12;
    const rippleDuration = 1200;
    const rippleSpeed = 520;
    const rippleBand = 44;
    const ripplePush = 14;
    const rippleAlphaBoost = 0.11;
    const clickPulseDuration = 420;
    const clickPulseStartRadius = 4;
    const clickPulseEndRadius = 22;
    const clickPulseStroke = 2;
    const lightColor = [255, 234, 247];
    const tealColor = [122, 232, 222];
    const heroDarkColor = [36, 82, 96];

    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = 0;
    let height = 0;
    let points = [];
    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let mouseActive = false;
    const ripples = [];
    const clickPulses = [];

    function rebuildPoints() {
        points = [];
        let row = 0;
        for (let y = spacing * 0.5; y < height + spacing; y += spacing) {
            for (let x = spacing * 0.5; x < width + spacing; x += spacing) {
                points.push({ x, y, variant: (row + Math.floor(x / spacing)) % 2 });
            }
            row += 1;
        }
    }

    function resize() {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        rebuildPoints();
    }

    function draw(now) {
        const nowMs = typeof now === 'number' ? now : performance.now();
        const aboutRect = aboutSection ? aboutSection.getBoundingClientRect() : null;
        const hasHeroInView = aboutRect && aboutRect.bottom > 0 && aboutRect.top < height;
        ctx.clearRect(0, 0, width, height);

        for (const point of points) {
            const dx = point.x - mouseX;
            const dy = point.y - mouseY;
            const dist = Math.hypot(dx, dy);

            let alpha = baseAlpha;
            let px = point.x;
            let py = point.y;

            if (mouseActive && dist < revealRadius) {
                const t = 1 - dist / revealRadius;
                alpha += revealAlpha * t * t;
            }

            if (mouseActive && dist > 0.001 && dist < repelRadius) {
                const t = 1 - dist / repelRadius;
                const push = maxShift * t * t;
                px += (dx / dist) * push;
                py += (dy / dist) * push;
            }

            for (const ripple of ripples) {
                const rx = point.x - ripple.x;
                const ry = point.y - ripple.y;
                const rDist = Math.hypot(rx, ry);
                const age = nowMs - ripple.start;
                const waveRadius = (age / 1000) * rippleSpeed;
                const waveDelta = Math.abs(rDist - waveRadius);

                if (waveDelta < rippleBand && rDist > 0.001) {
                    const bandFactor = 1 - waveDelta / rippleBand;
                    const lifeFactor = Math.max(0, 1 - age / rippleDuration);
                    const impulse = ripplePush * bandFactor * lifeFactor;
                    px += (rx / rDist) * impulse;
                    py += (ry / rDist) * impulse;
                    alpha += rippleAlphaBoost * bandFactor * lifeFactor;
                }
            }

            const color = point.variant ? tealColor : lightColor;
            let r = color[0];
            let g = color[1];
            let b = color[2];

            if (hasHeroInView && aboutRect) {
                const inHeroBand = py >= aboutRect.top && py <= aboutRect.bottom;
                if (inHeroBand) {
                    const heroHeight = Math.max(aboutRect.height, 1);
                    const progress = (py - aboutRect.top) / heroHeight;
                    const topEmphasis = Math.max(0, Math.min(1, 1 - progress));
                    const darkMix = 0.5 * topEmphasis;
                    alpha += 0.03 * topEmphasis;
                    r = Math.round(r + (heroDarkColor[0] - r) * darkMix);
                    g = Math.round(g + (heroDarkColor[1] - g) * darkMix);
                    b = Math.round(b + (heroDarkColor[2] - b) * darkMix);
                }
            }

            ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`;
            ctx.beginPath();
            ctx.arc(px, py, dotRadius, 0, Math.PI * 2);
            ctx.fill();
        }

        for (let i = ripples.length - 1; i >= 0; i -= 1) {
            const age = nowMs - ripples[i].start;
            if (age > rippleDuration) {
                ripples.splice(i, 1);
            }
        }

        for (let i = clickPulses.length - 1; i >= 0; i -= 1) {
            const pulse = clickPulses[i];
            const age = nowMs - pulse.start;
            if (age > clickPulseDuration) {
                clickPulses.splice(i, 1);
                continue;
            }

            const t = age / clickPulseDuration;
            const eased = 1 - (1 - t) * (1 - t);
            const radius = clickPulseStartRadius + (clickPulseEndRadius - clickPulseStartRadius) * eased;
            const alpha = (1 - t) * 0.45;

            ctx.lineWidth = clickPulseStroke;
            ctx.strokeStyle = `rgba(${lightColor[0]}, ${lightColor[1]}, ${lightColor[2]}, ${alpha})`;
            ctx.beginPath();
            ctx.arc(pulse.x, pulse.y, radius, 0, Math.PI * 2);
            ctx.stroke();
        }

        requestAnimationFrame(draw);
    }

    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        mouseActive = true;
    }, { passive: true });

    document.addEventListener('mouseleave', () => {
        mouseActive = false;
    });

    document.addEventListener('click', (e) => {
        if (e.button !== 0) {
            return;
        }

        const target = e.target;
        if (!(target instanceof Element)) {
            return;
        }

        if (target.closest('a, button, img, input, textarea, select, label, [role="button"], .btn, .project-tile, .project-card, form, nav')) {
            return;
        }

        ripples.push({
            x: e.clientX,
            y: e.clientY,
            start: performance.now()
        });

        clickPulses.push({
            x: e.clientX,
            y: e.clientY,
            start: performance.now()
        });
    }, { passive: true });

    window.addEventListener('resize', resize);
    resize();
    requestAnimationFrame(draw);
}

function initLandingImageEdgeGlow() {
    const landingImage = document.querySelector('.landing-image');
    if (!landingImage) {
        return;
    }

    const edgeThreshold = 42;
    let active = false;

    const updateEdgeState = (clientX, clientY) => {
        const rect = landingImage.getBoundingClientRect();
        const insideX = clientX >= rect.left && clientX <= rect.right;
        const insideY = clientY >= rect.top && clientY <= rect.bottom;

        if (!insideX || !insideY) {
            if (active) {
                landingImage.classList.remove('is-edge-prox');
                active = false;
            }
            return;
        }

        const distLeft = clientX - rect.left;
        const distRight = rect.right - clientX;
        const distTop = clientY - rect.top;
        const distBottom = rect.bottom - clientY;
        const minEdgeDistance = Math.min(distLeft, distRight, distTop, distBottom);
        const nextActive = minEdgeDistance <= edgeThreshold;

        const localX = clientX - rect.left;
        const localY = clientY - rect.top;
        const nearest = {
            x: localX,
            y: localY
        };

        if (minEdgeDistance === distLeft) {
            nearest.x = 0;
            nearest.y = Math.max(0, Math.min(rect.height, localY));
        } else if (minEdgeDistance === distRight) {
            nearest.x = rect.width;
            nearest.y = Math.max(0, Math.min(rect.height, localY));
        } else if (minEdgeDistance === distTop) {
            nearest.x = Math.max(0, Math.min(rect.width, localX));
            nearest.y = 0;
        } else {
            nearest.x = Math.max(0, Math.min(rect.width, localX));
            nearest.y = rect.height;
        }

        const edgeXPct = `${(nearest.x / Math.max(rect.width, 1)) * 100}%`;
        const edgeYPct = `${(nearest.y / Math.max(rect.height, 1)) * 100}%`;
        landingImage.style.setProperty('--edge-x', edgeXPct);
        landingImage.style.setProperty('--edge-y', edgeYPct);

        if (nextActive !== active) {
            landingImage.classList.toggle('is-edge-prox', nextActive);
            active = nextActive;
        }
    };

    document.addEventListener('mousemove', (e) => {
        updateEdgeState(e.clientX, e.clientY);
    }, { passive: true });

    document.addEventListener('mouseleave', () => {
        if (active) {
            landingImage.classList.remove('is-edge-prox');
            active = false;
        }
    });
}

let openProjectVideo = null;

function initProjectVideoOverlay() {
    const overlay = document.getElementById('video-overlay');
    const player = document.getElementById('video-overlay-player');
    const iframe = document.getElementById('video-overlay-iframe');
    const closeBtn = document.getElementById('video-overlay-close');
    if (!overlay || !player || !iframe || !closeBtn) {
        openProjectVideo = null;
        return;
    }

    const getYouTubeId = (urlString) => {
        let url;
        try {
            url = new URL(urlString);
        } catch {
            return null;
        }

        const host = url.hostname.toLowerCase();
        if (host.includes('youtu.be')) {
            const id = url.pathname.replace('/', '').trim();
            return id || null;
        }

        if (host.includes('youtube.com')) {
            if (url.pathname.startsWith('/watch')) {
                return url.searchParams.get('v');
            }
            if (url.pathname.startsWith('/shorts/')) {
                return url.pathname.split('/')[2] || null;
            }
            if (url.pathname.startsWith('/embed/')) {
                return url.pathname.split('/')[2] || null;
            }
        }

        return null;
    };

    const buildYouTubeEmbedUrl = (urlString) => {
        const id = getYouTubeId(urlString);
        if (!id) {
            return null;
        }
        const origin = encodeURIComponent(window.location.origin);
        return `https://www.youtube.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0&modestbranding=1&playsinline=1&enablejsapi=1&origin=${origin}`;
    };

    const setYouTubeVolume20 = () => {
        if (!iframe.contentWindow) {
            return;
        }

        const cmd = (func, args = []) => {
            iframe.contentWindow.postMessage(
                JSON.stringify({
                    event: 'command',
                    func,
                    args
                }),
                '*'
            );
        };

        cmd('unMute');
        cmd('setVolume', [20]);
    };

    const closeOverlay = () => {
        overlay.classList.remove('is-open');
        overlay.setAttribute('aria-hidden', 'true');
        player.pause();
        player.removeAttribute('src');
        player.load();
        iframe.removeAttribute('src');
        iframe.style.display = 'none';
        player.style.display = 'none';
        document.body.style.overflow = '';
    };

    openProjectVideo = (videoSrc, videoTitle) => {
        if (!videoSrc) {
            return;
        }
        const youtubeEmbedUrl = buildYouTubeEmbedUrl(videoSrc);

        if (youtubeEmbedUrl) {
            player.pause();
            player.removeAttribute('src');
            player.load();
            player.style.display = 'none';
            iframe.src = youtubeEmbedUrl;
            iframe.title = videoTitle || 'Project trailer';
            iframe.style.display = 'block';
            // YouTube iframe API can take a moment to initialize; send commands a few times.
            let tries = 0;
            const maxTries = 10;
            const timer = window.setInterval(() => {
                setYouTubeVolume20();
                tries += 1;
                if (tries >= maxTries) {
                    window.clearInterval(timer);
                }
            }, 220);
        } else {
            iframe.removeAttribute('src');
            iframe.style.display = 'none';
            player.style.display = 'block';
            player.src = videoSrc;
            player.setAttribute('aria-label', videoTitle || 'Project trailer');
            player.volume = 0.2;
            player.muted = false;
        }

        overlay.classList.add('is-open');
        overlay.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';

        if (!youtubeEmbedUrl) {
            const playPromise = player.play();
            if (playPromise && typeof playPromise.catch === 'function') {
                playPromise.catch(() => {
                    // Autoplay can be blocked; controls remain available for manual play.
                });
            }
        }
    };

    closeBtn.addEventListener('click', closeOverlay);
    overlay.addEventListener('click', (e) => {
        const target = e.target;
        if (target instanceof Element && target.closest('[data-close-video]')) {
            closeOverlay();
        }
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && overlay.classList.contains('is-open')) {
            closeOverlay();
        }
    });
}

function initCommercialSlider() {
    const wraps = Array.from(document.querySelectorAll('.commercial-carousel-wrap'));
    if (!wraps.length) {
        return;
    }

    wraps.forEach((wrap) => {
        const carousel = wrap.querySelector('.commercial-carousel');
        const slides = Array.from(wrap.querySelectorAll('.commercial-slide'));
        const prevBtn = wrap.querySelector('.slider-arrow-prev');
        const nextBtn = wrap.querySelector('.slider-arrow-next');

        if (!carousel || !slides.length) {
            return;
        }

        let currentIndex = 0;
        const count = slides.length;
        const dotsNav = document.createElement('div');
        dotsNav.className = 'carousel-dots';
        dotsNav.setAttribute('role', 'tablist');
        dotsNav.setAttribute('aria-label', 'Project slide indicators');
        wrap.appendChild(dotsNav);

        const dots = slides.map((slide, index) => {
            const dot = document.createElement('button');
            dot.type = 'button';
            dot.className = 'carousel-dot';
            dot.setAttribute('role', 'tab');
            dot.setAttribute('aria-label', `Go to project ${index + 1}`);
            dot.setAttribute('aria-selected', index === 0 ? 'true' : 'false');
            dot.addEventListener('click', () => {
                goTo(index);
            });
            dotsNav.appendChild(dot);
            return dot;
        });

        const normalize = (index) => {
            return (index + count) % count;
        };

        const slotMap = {
            '-1': { x: -46, scale: 0.82, sat: 0.86, z: 99 },
            '0': { x: 0, scale: 1, sat: 1, z: 100 },
            '1': { x: 46, scale: 0.82, sat: 0.86, z: 99 }
        };

        const pauseSlideMedia = (slide) => {
            const videos = slide.querySelectorAll('video');
            videos.forEach((video) => {
                if (typeof video.pause === 'function') {
                    video.pause();
                }
            });

            const iframes = slide.querySelectorAll('iframe');
            iframes.forEach((iframe) => {
                if (!iframe.contentWindow) {
                    return;
                }
                try {
                    iframe.contentWindow.postMessage(
                        JSON.stringify({
                            event: 'command',
                            func: 'pauseVideo',
                            args: []
                        }),
                        '*'
                    );
                } catch {
                    // Ignore cross-window posting issues and continue.
                }
            });
        };

        const applyState = (slide, offset) => {
            const slot = slotMap[String(offset)];
            if (!slot) {
                slide.classList.add('is-hidden');
                slide.classList.remove('is-center');
                slide.style.pointerEvents = 'none';
                slide.dataset.offset = '';
                return;
            }

            slide.classList.remove('is-hidden');
            slide.classList.toggle('is-center', offset === 0);
            slide.style.setProperty('--slide-x', `${slot.x}%`);
            slide.style.setProperty('--slide-scale', String(slot.scale));
            slide.style.setProperty('--slide-sat', String(slot.sat));
            slide.style.setProperty('--slide-z', String(slot.z));
            slide.style.pointerEvents = offset === 0 ? 'auto' : 'auto';
            slide.dataset.offset = String(offset);
        };

        const render = () => {
            slides.forEach((slide) => {
                applyState(slide, null);
            });

            const center = currentIndex;
            const left1 = normalize(currentIndex - 1);
            const right1 = normalize(currentIndex + 1);

            applyState(slides[center], 0);
            applyState(slides[left1], -1);
            applyState(slides[right1], 1);

            slides.forEach((slide, i) => {
                const isCenter = i === center;

                const videos = slide.querySelectorAll('video');
                videos.forEach((video) => {
                    video.controls = isCenter;
                    video.style.pointerEvents = isCenter ? 'auto' : 'none';
                    video.tabIndex = isCenter ? 0 : -1;
                });

                const iframes = slide.querySelectorAll('iframe');
                iframes.forEach((iframe) => {
                    const embedSrc = iframe.getAttribute('data-embed-src');
                    if (embedSrc) {
                        if (isCenter) {
                            if (iframe.getAttribute('src') !== embedSrc) {
                                iframe.setAttribute('src', embedSrc);
                            }
                        } else if (iframe.getAttribute('src')) {
                            iframe.removeAttribute('src');
                        }
                    }
                    iframe.style.pointerEvents = isCenter ? 'auto' : 'none';
                    iframe.tabIndex = isCenter ? 0 : -1;
                });

                if (!isCenter) {
                    pauseSlideMedia(slide);
                }
            });

            dots.forEach((dot, i) => {
                const isActive = i === currentIndex;
                dot.classList.toggle('is-active', isActive);
                dot.setAttribute('aria-selected', isActive ? 'true' : 'false');
            });
        };

        const goTo = (index) => {
            const nextIndex = normalize(index);
            if (nextIndex === currentIndex) {
                return;
            }
            currentIndex = nextIndex;
            render();
        };

        if (prevBtn) {
            prevBtn.addEventListener('click', () => {
                goTo(currentIndex - 1);
            });
        }

        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                goTo(currentIndex + 1);
            });
        }

        slides.forEach((slide) => {
            slide.addEventListener('click', (e) => {
                const target = e.target;
                if (target instanceof Element && target.closest('a, button, input, textarea, select, label')) {
                    return;
                }

                const offset = Number(slide.dataset.offset || 0);
                if (!Number.isFinite(offset)) {
                    return;
                }

                if (offset === 0) {
                    const videoHost = slide.querySelector('[data-video-src]');
                    if (videoHost && openProjectVideo) {
                        e.preventDefault();
                        openProjectVideo(
                            videoHost.getAttribute('data-video-src'),
                            videoHost.getAttribute('data-video-title') || 'Project trailer'
                        );
                    }
                    return;
                }

                e.preventDefault();
                goTo(currentIndex + (offset > 0 ? 1 : -1));
            });
        });

        carousel.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowLeft') {
                e.preventDefault();
                goTo(currentIndex - 1);
            } else if (e.key === 'ArrowRight') {
                e.preventDefault();
                goTo(currentIndex + 1);
            }
        });

        // Touch swipe support for mobile
        let touchStartX = 0;
        let touchStartY = 0;
        const swipeThreshold = 50;

        carousel.addEventListener('touchstart', (e) => {
            touchStartX = e.touches[0].clientX;
            touchStartY = e.touches[0].clientY;
        }, { passive: true });

        carousel.addEventListener('touchend', (e) => {
            const touchEndX = e.changedTouches[0].clientX;
            const touchEndY = e.changedTouches[0].clientY;
            
            const deltaX = touchEndX - touchStartX;
            const deltaY = touchEndY - touchStartY;
            
            // Only trigger if horizontal movement is greater than vertical movement
            // and exceeds the swipe threshold
            if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > swipeThreshold) {
                if (deltaX > 0) {
                    // Swiped right -> Previous slide
                    goTo(currentIndex - 1);
                } else {
                    // Swiped left -> Next slide
                    goTo(currentIndex + 1);
                }
            }
        }, { passive: true });

        render();
    });
}

function initSkillCards() {
    const container = document.querySelector('.skills-container');
    if (!container) {
        return;
    }

    const supportsHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!supportsHover) {
        container.classList.remove('is-hovering');
        Array.from(container.querySelectorAll('.skill-category')).forEach((card) => {
            card.classList.remove('is-active');
        });
        return;
    }

    const cards = Array.from(container.querySelectorAll('.skill-category'));
    if (!cards.length) {
        return;
    }
    const EDGE_GUARD_PX = 14;

    const isInsideSafeZone = (card, event) => {
        const rect = card.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        return (
            x > EDGE_GUARD_PX &&
            y > EDGE_GUARD_PX &&
            x < rect.width - EDGE_GUARD_PX &&
            y < rect.height - EDGE_GUARD_PX
        );
    };

    const setActive = (card) => {
        container.classList.add('is-hovering');
        cards.forEach((item) => item.classList.remove('is-active'));
        card.classList.add('is-active');
    };

    const clearActive = () => {
        container.classList.remove('is-hovering');
        cards.forEach((card) => card.classList.remove('is-active'));
    };

    cards.forEach((card) => {
        card.addEventListener('mousemove', (e) => {
            if (!isInsideSafeZone(card, e)) {
                return;
            }
            setActive(card);
        });

        card.addEventListener('focusin', () => {
            setActive(card);
        });
    });

    container.addEventListener('mouseleave', clearActive);
    container.addEventListener('focusout', () => {
        window.setTimeout(() => {
            if (!container.contains(document.activeElement)) {
                clearActive();
            }
        }, 0);
    });
}

function initSkillAccordionMobile() {
    const container = document.querySelector('.skills-container');
    if (!container) {
        return;
    }

    const cards = Array.from(container.querySelectorAll('.skill-category'));
    if (!cards.length) {
        return;
    }

    const toggles = cards
        .map((card) => ({ card, btn: card.querySelector('.skill-toggle') }))
        .filter((item) => item.btn);

    const isMobileViewport = () => window.matchMedia('(max-width: 768px)').matches;

    const closeAll = () => {
        toggles.forEach(({ card, btn }) => {
            card.classList.remove('is-open');
            btn.setAttribute('aria-expanded', 'false');
            btn.textContent = 'Read more';
        });
    };

    toggles.forEach(({ card, btn }) => {
        btn.addEventListener('click', () => {
            if (!isMobileViewport()) {
                return;
            }

            const willOpen = !card.classList.contains('is-open');
            closeAll();

            if (willOpen) {
                card.classList.add('is-open');
                btn.setAttribute('aria-expanded', 'true');
                btn.textContent = 'Read less';
            }
        });
    });

    window.addEventListener('resize', () => {
        if (!isMobileViewport()) {
            closeAll();
        }
    });
}

// Initialize on load
document.addEventListener('DOMContentLoaded', () => {
    startMorphingTitle();
    initProfileRotator();
    initInteractiveDotField();
    initLandingImageEdgeGlow();
    initProjectVideoOverlay();
    initCommercialSlider();
    initSkillCards();
    initSkillAccordionMobile();

    // Subtle cursor spotlight on the page background
    let rafPending = false;
    let mx = window.innerWidth / 2;
    let my = window.innerHeight / 2;
    document.body.style.setProperty('--mx', `${mx}px`);
    document.body.style.setProperty('--my', `${my}px`);

    document.addEventListener('mousemove', (e) => {
        mx = e.clientX;
        my = e.clientY;
        if (rafPending) return;
        rafPending = true;
        requestAnimationFrame(() => {
            document.body.style.setProperty('--mx', `${mx}px`);
            document.body.style.setProperty('--my', `${my}px`);
            rafPending = false;
        });
    }, { passive: true });

    // Animate elements when they come into view
    const observerOptions = {
        threshold: 0.1
    };

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('reveal-visible');
            }
        });
    }, observerOptions);

    document.querySelectorAll('section, .project-card, .skill-category, .interest-card, .education-card').forEach(el => {
        el.classList.add('reveal');
        revealObserver.observe(el);
    });

    // Mobile Navigation Toggle
    const navToggle = document.getElementById('nav-toggle');
    const navMenu = document.getElementById('nav-menu');
    const navLinksList = document.querySelectorAll('#nav-menu a');

    if (navToggle && navMenu) {
        navToggle.addEventListener('click', () => {
            navToggle.classList.toggle('active');
            navMenu.classList.toggle('active');
            document.body.style.overflow = navMenu.classList.contains('active') ? 'hidden' : '';
        });

        // Close menu when a link is clicked
        navLinksList.forEach(link => {
            link.addEventListener('click', () => {
                navToggle.classList.remove('active');
                navMenu.classList.remove('active');
                document.body.style.overflow = '';
            });
        });

        // Close menu when clicking outside
        document.addEventListener('click', (e) => {
            if (navMenu.classList.contains('active') && 
                !navMenu.contains(e.target) && 
                !navToggle.contains(e.target)) {
                navToggle.classList.remove('active');
                navMenu.classList.remove('active');
                document.body.style.overflow = '';
            }
        });
    }
});

// Scroll header effect
window.addEventListener('scroll', () => {
    const header = document.querySelector('header');
    if (!header) {
        return;
    }
    if (window.scrollY > 50) {
        header.style.padding = '5px 0';
        header.style.boxShadow = 'var(--shadow-md)';
    } else {
        header.style.padding = '15px 0';
        header.style.boxShadow = 'none';
    }
});

// Highlight current nav tab on scroll
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('nav ul li a[href^="#"]');

const observerOptions = {
    root: null,
    rootMargin: '-20% 0px -70% 0px',
    threshold: 0
};

const observerCallback = (entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const id = entry.target.getAttribute('id');
            navLinks.forEach(link => {
                link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
            });
        }
    });
};

const observer = new IntersectionObserver(observerCallback, observerOptions);
sections.forEach(section => observer.observe(section));
