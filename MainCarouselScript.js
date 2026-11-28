(function ($) {
    'use strict';

    $.fn.slider = function (settings) {
        return this.each(function () {
            const target = $(this);
            const slides = target.children('.event');
            if (!slides.length) return;
            slides.addClass('items').wrapAll("<div class='slider-main'><div class='landing-wrapper'><div class='landing-inner-content'></div></div></div>");
            const track = target.find('.landing-inner-content');
            const viewport = target.find('.landing-wrapper');
            track.prepend(slides.clone().addClass('clone'));
            track.append(slides.clone().addClass('clone'));
            const controls = $("<div class='arrow-main'><span class='arrow arrow-left'><i class='fas fa-chevron-left'></i></span><span class='arrow arrow-right'><i class='fas fa-chevron-right'></i></span></div>");
            target.find('.slider-main').append(controls);
            let width;
            let cycle;
            let animate;

            function stop() {
                if (animate) animate.kill();
            }

            function autoScroll() {
                const position = cycle + (viewport.scrollLeft() % cycle);
                viewport.scrollLeft(position);
                const remaining = 2 * cycle - position;
                animate = TweenMax.to(viewport, 10 * remaining / width, {
                    scrollTo: { x: 2 * cycle }, ease: Linear.easeNone,
                    onComplete: function () {
                        viewport.scrollLeft(cycle);
                        autoScroll();
                    }
                });
            }

            function layout() {
                stop();
                const across = window.innerWidth > 1024 ? settings.NoItemLg :
                    window.innerWidth > 450 ? settings.NoItemMd : settings.NoItemSm;
                width = viewport.width() / across;
                cycle = width * slides.length;
                const scrollable = slides.length > across;
                track.children('.clone').toggle(scrollable);
                controls.toggle(scrollable);
                track.children().css('width', width);
                track.width(cycle * (scrollable ? 3 : 1));
                viewport.scrollLeft(scrollable ? cycle : 0);
                if (scrollable && cycle > 0) autoScroll();
            }

            function slide(direction) {
                stop();
                const current = cycle + viewport.scrollLeft() % cycle;
                const distance = direction * width * settings.ItemtoSlide;
                const start = current + distance > 2 * cycle ? current - cycle : current;
                viewport.scrollLeft(start);
                animate = TweenMax.to(viewport, 0.5, {
                    scrollTo: { x: start + distance }, onComplete: autoScroll
                });
            }

            controls.find('.arrow-left').on('click', () => slide(-1));
            controls.find('.arrow-right').on('click', () => slide(1));
            let timer;
            $(window).on('resize orientationchange', function () {
                clearTimeout(timer);
                timer = setTimeout(layout, 150);
            });
            layout();
        });
    };
})(jQuery);
