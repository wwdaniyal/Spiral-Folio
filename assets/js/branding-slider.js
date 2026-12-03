(() => {
    const gallery = document.querySelector('.branding-work-slider');
    const playback = gallery.querySelector('[data-branding-play]');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const slider = new Swiper(gallery, {
        slidesPerView: 1,
        spaceBetween: 16,
        rewind: true,
        speed: reducedMotion ? 0 : 400,
        breakpoints: {
            576: { slidesPerView: 2 },
            992: { slidesPerView: 3 },
            1200: { slidesPerView: 4 }
        },
        keyboard: { enabled: true, onlyInViewport: true },
        a11y: { slideRole: 'link' },
        navigation: {
            prevEl: gallery.querySelector('[data-branding-prev]'),
            nextEl: gallery.querySelector('[data-branding-next]')
        },
        autoplay: {
            enabled: !reducedMotion,
            delay: 3500,
            pauseOnMouseEnter: false,
            disableOnInteraction: false
        }
    });

    if (!playback) return;

    function updatePlaybackLabel() {
        playback.textContent = slider.autoplay.running ? 'Pause' : 'Play';
    }

    playback.addEventListener('click', () => {
        if (slider.autoplay.running) slider.autoplay.stop();
        else slider.autoplay.start();
        updatePlaybackLabel();
    });
    gallery.querySelector('.swiper-wrapper').addEventListener('focusin', () => {
        slider.autoplay.stop();
        updatePlaybackLabel();
    });
    updatePlaybackLabel();
})();
