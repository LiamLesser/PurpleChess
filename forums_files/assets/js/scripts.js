document.addEventListener('DOMContentLoaded', function () {
                    const menu = document.getElementById('mobile-menu');
                    const toggle = document.getElementById('mobile-menu-toggle');
                    if (toggle && menu) {
                        toggle.addEventListener('click', function () {
                            menu.classList.toggle('hidden');
                        });
                    }

                    const pageForPath = function (pathname) {
                        const segments = pathname.split('/').filter(Boolean);
                        const lastSegment = segments[segments.length - 1] || '';
                        if (!lastSegment) return 'index';
                        return lastSegment === 'index.html'
                            ? segments[segments.length - 2] || 'index'
                            : lastSegment.replace(/\.html$/i, '');
                    };
                    const page = pageForPath(window.location.pathname);
                    const current = page;

                    document.querySelectorAll('.header-nav a.nav-link, #mobile-menu a.nav-link').forEach(function (link) {
                        if (pageForPath(new URL(link.href, window.location.href).pathname) === current) {
                            link.classList.add('active', 'text-primary');
                            link.classList.remove('text-white/70');
                        } else {
                            link.classList.remove('active', 'text-primary');
                            link.classList.add('text-white/70');
                        }
                    });
                });

// Global utility function for toast notifications
        function showNotification(message) {
            const toast = document.getElementById('copy-toast');
            const messageText = document.getElementById('toast-message');
            const tmout = toast.querySelector('#timeout');

            messageText.innerText = message;

            toast.classList.remove('translate-y-20', 'hidden', 'pointer-events-none');
            toast.classList.add('translate-y-0', 'opacity-100');

            // Re-trigger animation
            tmout.style.animation = 'none';
            tmout.offsetHeight; /* trigger reflow */
            tmout.style.animation = 'progress 3s linear forwards';

            setTimeout(() => {
                toast.classList.add('translate-y-20', 'hidden', 'pointer-events-none');
                toast.classList.remove('translate-y-0', 'opacity-100');
            }, 3000);
        }
