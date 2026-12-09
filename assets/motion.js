const motion = window.matchMedia('(prefers-reduced-motion: reduce)');

if (!motion.matches && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            if (!motion.matches) entry.target.classList.add('she-reveal');
            observer.unobserve(entry.target);
        });
    }, { rootMargin: '0px 0px 48px 0px' });

    document.querySelectorAll(
        '.catalog-head, .catalog .gift-card, .catalog-contact, .b2b h2, .b2b h2 + p, .b2b-card, .b2b-actions'
    ).forEach((element) => observer.observe(element));
}

const heroVideo = document.querySelector('.hero-video');
const soundButton = document.querySelector('.hero-sound');

if (heroVideo && soundButton) {
    let visible = false;
    let wantsSound = true;

    const syncSound = () => {
        soundButton.textContent = heroVideo.muted ? 'Bật tiếng video' : 'Tắt tiếng video';
    };

    const playHero = async () => {
        if (!heroVideo.hasAttribute('src')) heroVideo.src = heroVideo.dataset.src;
        heroVideo.muted = !wantsSound;
        try {
            await heroVideo.play();
        } catch (error) {
            if (error.name === 'NotAllowedError' && visible) {
                heroVideo.muted = true;
                await heroVideo.play().catch(() => {});
            }
        }
        syncSound();
    };

    const updatePlayback = (isVisible) => {
        visible = isVisible;
        if (visible && !motion.matches) {
            soundButton.hidden = false;
            playHero();
        } else {
            heroVideo.pause();
            if (heroVideo.readyState > 0) heroVideo.currentTime = 0;
            soundButton.hidden = motion.matches;
        }
    };

    soundButton.addEventListener('click', () => {
        wantsSound = heroVideo.muted;
        if (!visible) heroVideo.scrollIntoView({ block: 'center' });
        playHero();
    });
    motion.addEventListener('change', () => updatePlayback(visible));

    if ('IntersectionObserver' in window) {
        const viewport = new IntersectionObserver(([entry]) => {
            updatePlayback(entry.intersectionRatio >= 0.2);
        }, { threshold: 0.2 });
        viewport.observe(heroVideo);
    } else {
        updatePlayback(true);
    }
}
