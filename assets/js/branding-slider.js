(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    document.querySelectorAll('.branding-social-slider, .branding-work-slider').forEach((gallery) => {
        const section = gallery.closest('section');
        const playback = section.querySelector('[data-branding-play]');
        const isSocial = gallery.classList.contains('branding-social-slider');

        const slider = new Swiper(gallery, {
            slidesPerView: isSocial ? 2 : 1,
            spaceBetween: isSocial ? 16 : 12,
            loop: isSocial,
            rewind: !isSocial,
            speed: reducedMotion ? 0 : 400,
            breakpoints: { 768: { slidesPerView: isSocial ? 4 : 2, spaceBetween: 16 } },
            keyboard: { enabled: !isSocial, onlyInViewport: true },
            a11y: isSocial ? {} : { slideRole: 'link' },
            navigation: {
                prevEl: section.querySelector('[data-branding-prev]'),
                nextEl: section.querySelector('[data-branding-next]')
            },
            autoplay: {
                enabled: !reducedMotion,
                delay: 3500,
                pauseOnMouseEnter: true,
                disableOnInteraction: false
            }
        });

        if (!playback) return;

        function updatePlaybackLabel() {
            const label = slider.autoplay.running ? 'Pause' : 'Play';
            playback.textContent = label;
            if (isSocial) playback.setAttribute('aria-label', label + ' social media autoplay');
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
    });
})();
