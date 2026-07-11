document.addEventListener('DOMContentLoaded', () => {
    
    // ==========================================================================
    // MOBILE NAVIGATION TOGGLE
    // ==========================================================================
    const navToggleBtn = document.getElementById('nav-toggle-btn');
    const navigationMenu = document.getElementById('navigation-menu');

    if (navToggleBtn && navigationMenu) {
        navToggleBtn.addEventListener('click', () => {
            navigationMenu.classList.toggle('active');
            
            // Toggle hamburger icon between bars and times (close)
            const icon = navToggleBtn.querySelector('i');
            if (icon.classList.contains('fa-bars')) {
                icon.classList.remove('fa-bars');
                icon.classList.add('fa-xmark');
            } else {
                icon.classList.remove('fa-xmark');
                icon.classList.add('fa-bars');
            }
        });

        // Close menu when clicking on any nav link
        const navLinks = navigationMenu.querySelectorAll('.nav-link, .nav-cta');
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                navigationMenu.classList.remove('active');
                const icon = navToggleBtn.querySelector('i');
                icon.classList.remove('fa-xmark');
                icon.classList.add('fa-bars');
            });
        });
    }

    // ==========================================================================
    // FLIGHT GAUGE PROGRESS RING ANIMATION
    // ==========================================================================
    const flightGauge = document.getElementById('flight-hours-gauge');
    const totalHoursEl = document.getElementById('total-flight-hours');
    
    if (flightGauge && totalHoursEl) {
        const radius = flightGauge.r.baseVal.value;
        const circumference = radius * 2 * Math.PI;
        
        // Configure dasharray
        flightGauge.style.strokeDasharray = `${circumference} ${circumference}`;
        flightGauge.style.strokeDashoffset = circumference;
        
        // Calculate progress percentage (say, based on a target of 10.0 hours for RPI pre-requisite)
        let currentHours = parseFloat(totalHoursEl.textContent) || 7.0;
        if (currentHours > 100) {
            currentHours = currentHours / 100;
        }
        const targetHours = 10.0; // standard instructor target framework
        const progressPercentage = Math.min((currentHours / targetHours) * 100, 100);
        const offset = circumference - (progressPercentage / 100) * circumference;
        
        // Trigger smooth transition when the dashboard scrolls into view
        const dashboardCard = document.getElementById('flight-dashboard');
        if (dashboardCard) {
            const gaugeObserver = new IntersectionObserver((entries, observer) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        setTimeout(() => {
                            flightGauge.style.transition = 'stroke-dashoffset 2.0s cubic-bezier(0.4, 0, 0.2, 1)';
                            flightGauge.style.strokeDashoffset = offset;
                            
                            // Animate linear RPI progress bar
                            const progressFill = document.getElementById('rpi-progress-bar-fill');
                            if (progressFill) {
                                const targetWidth = progressFill.getAttribute('data-target-width') || '80%';
                                progressFill.style.transition = 'width 2.0s cubic-bezier(0.4, 0, 0.2, 1)';
                                progressFill.style.width = targetWidth;
                            }
                        }, 150);
                        observer.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.2 });
            gaugeObserver.observe(dashboardCard);
        } else {
            flightGauge.style.strokeDashoffset = offset;
            const progressFill = document.getElementById('rpi-progress-bar-fill');
            if (progressFill) {
                progressFill.style.width = progressFill.getAttribute('data-target-width') || '80%';
            }
        }
    }

    // ==========================================================================
    // STATS COUNT-UP ANIMATION (OPTION C)
    // ==========================================================================
    const statsSection = document.getElementById('stats-grid');
    const counters = document.querySelectorAll('.counter');
    
    if (statsSection && counters.length > 0) {
        let animated = false;
        
        const countUp = () => {
            counters.forEach(counter => {
                const target = parseFloat(counter.getAttribute('data-target'));
                const decimals = parseInt(counter.getAttribute('data-decimals')) || 0;
                const format = counter.getAttribute('data-format');
                const duration = 3000; // ms (3 seconds)
                const frameRate = 60; // fps
                const totalFrames = Math.round(duration / (1000 / frameRate));
                let currentFrame = 0;
                
                const formatVal = (val) => {
                    if (format === 'time') {
                        const hrs = Math.floor(val);
                        const mins = Math.round((val - hrs) * 60);
                        return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
                    } else if (format === 'pad4') {
                        return Math.round(val).toString().padStart(4, '0');
                    }
                    return val.toFixed(decimals);
                };
                
                const animate = () => {
                    currentFrame++;
                    const progress = currentFrame / totalFrames;
                    // Ease out cubic
                    const easedProgress = 1 - Math.pow(1 - progress, 3);
                    const currentValue = target * easedProgress;
                    
                    counter.textContent = formatVal(currentValue);
                    
                    if (currentFrame < totalFrames) {
                        requestAnimationFrame(animate);
                    } else {
                        counter.textContent = formatVal(target);
                    }
                };
                
                animate();
            });
        };
        
        const statsObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !animated) {
                    animated = true;
                    setTimeout(countUp, 200);
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.2 });
        
        statsObserver.observe(statsSection);
    }



    // ==========================================================================
    // INTERACTIVE TECH SPECS TAB CONTROL
    // ==========================================================================
    const tabButtons = document.querySelectorAll('.spec-tab-btn');
    const tabPanes = document.querySelectorAll('.tab-pane');

    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            const targetTabId = button.getAttribute('data-tab');
            const targetPane = document.getElementById(`tab-${targetTabId}`);
            
            if (targetPane) {
                // Deactivate all buttons & panes
                tabButtons.forEach(btn => btn.classList.remove('active'));
                tabPanes.forEach(pane => pane.classList.remove('active'));
                
                // Activate clicked button & its corresponding pane
                button.classList.add('active');
                targetPane.classList.add('active');
            }
        });
    });

    // ==========================================================================
    // INTERSECTION OBSERVER FOR SCROLL REVEAL ANIMATIONS
    // ==========================================================================
    const scrollElements = document.querySelectorAll('.animate-on-scroll');

    const elementInViewport = (entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('appear');
                observer.unobserve(entry.target); // Stop observing once it appears
            }
        });
    };

    const scrollObserver = new IntersectionObserver(elementInViewport, {
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px'
    });

    scrollElements.forEach(element => scrollObserver.observe(element));

    // ==========================================================================
    // HEADER HEIGHT & STYLING SCROLL DYNAMICS
    // ==========================================================================
    const header = document.getElementById('header');

    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

    // ==========================================================================
    // NAVIGATION LINK HIGHLIGHTING ON SCROLL
    // ==========================================================================
    const sections = document.querySelectorAll('section');
    const navMenuLinks = document.querySelectorAll('.nav-menu .nav-link');

    window.addEventListener('scroll', () => {
        let currentSectionId = '';
        
        sections.forEach(section => {
            const sectionTop = section.offsetTop - 120; // offset adjustment for sticky header
            const sectionHeight = section.clientHeight;
            if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
                currentSectionId = section.getAttribute('id');
            }
        });

        navMenuLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${currentSectionId}`) {
                link.classList.add('active');
            }
        });
    });

    // ==========================================================================
    // INTERACTIVE CONTACT FORM HANDLER (WITH DYNAMIC VISUAL STATES)
    // ==========================================================================
    const contactForm = document.getElementById('portfolio-contact-form');
    const formStatus = document.getElementById('form-status');
    const submitBtn = document.getElementById('form-submit-btn');

    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            // Set loading state
            submitBtn.disabled = true;
            const originalBtnContent = submitBtn.innerHTML;
            submitBtn.innerHTML = 'Sending Message <i class="fa-solid fa-circle-notch fa-spin"></i>';
            formStatus.className = 'form-status-msg';
            formStatus.textContent = '';

            const formData = new FormData(contactForm);
            const object = Object.fromEntries(formData);
            const json = JSON.stringify(object);

            fetch('https://api.web3forms.com/submit', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: json
            })
            .then(async (response) => {
                let jsonRes = await response.json();
                if (response.status === 200) {
                    // Success state
                    submitBtn.disabled = false;
                    submitBtn.innerHTML = 'Sent Successfully <i class="fa-solid fa-check"></i>';
                    submitBtn.style.backgroundColor = 'var(--success-color)';
                    submitBtn.style.color = '#000';
                    
                    formStatus.className = 'form-status-msg success';
                    formStatus.innerHTML = '<i class="fa-solid fa-paper-plane"></i> Thank you! Your message has been sent successfully.';
                    contactForm.reset();
                } else {
                    throw new Error(jsonRes.message || 'Form submission failed');
                }
            })
            .catch(error => {
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalBtnContent;
                formStatus.className = 'form-status-msg error';
                formStatus.innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i> Error sending message. Please email me directly!';
                console.error(error);
            })
            .finally(() => {
                // Restore button state after 5 seconds
                setTimeout(() => {
                    submitBtn.innerHTML = originalBtnContent;
                    submitBtn.style.backgroundColor = '';
                    submitBtn.style.color = '';
                    formStatus.style.opacity = '0';
                    setTimeout(() => {
                        formStatus.innerHTML = '';
                        formStatus.style.opacity = '1';
                    }, 500);
                }, 5000);
            });
        });
    }

    // ==========================================================================
    // PORTFOLIO PROJECT MEDIA GALLERY SWITCHER
    // ==========================================================================
    const thumbItems = document.querySelectorAll('.thumb-item');
    const projectHeroImg = document.getElementById('project-hero-image');
    const projectVideoWrapper = document.getElementById('project-video-wrapper');
    const projectVideoIframe = document.getElementById('project-video-iframe');

    if (thumbItems.length > 0 && projectHeroImg && projectVideoWrapper && projectVideoIframe) {
        thumbItems.forEach(thumb => {
            thumb.addEventListener('click', () => {
                // Deactivate all thumbnails
                thumbItems.forEach(item => item.classList.remove('active'));
                // Activate current thumbnail
                thumb.classList.add('active');

                const mediaType = thumb.getAttribute('data-type');
                const mediaSrc = thumb.getAttribute('data-src');

                if (mediaType === 'image') {
                    // Stop video and hide wrapper
                    projectVideoIframe.src = '';
                    projectVideoWrapper.style.display = 'none';
                    
                    // Show image and set src
                    projectHeroImg.src = mediaSrc;
                    projectHeroImg.classList.add('active');
                } else if (mediaType === 'video') {
                    // Hide image
                    projectHeroImg.classList.remove('active');
                    
                    // Show video wrapper and load iframe src
                    projectVideoWrapper.style.display = 'block';
                    projectVideoIframe.src = mediaSrc;
                }
            });
        });
    }

    // ==========================================================================
    // CREDENTIAL DOCUMENT VIEWER MODAL
    // ==========================================================================
    const clickableCards = document.querySelectorAll('.credential-card[data-pdf], .timeline-content[data-pdf]');
    const docModal = document.getElementById('doc-viewer-modal');
    const docFrame = document.getElementById('doc-viewer-frame');
    const docTitle = document.getElementById('doc-viewer-title');
    const closeDocBtn = document.getElementById('close-doc-btn');
    const fallbackLink = document.getElementById('doc-fallback-link');

    if (clickableCards.length > 0 && docModal && docFrame && closeDocBtn) {
        clickableCards.forEach(card => {
            card.addEventListener('click', () => {
                const pdfPath = card.getAttribute('data-pdf');
                const titleEl = card.querySelector('.cred-title') || card.querySelector('.timeline-title');
                const title = titleEl ? titleEl.textContent : 'Document';
                
                if (pdfPath) {
                    docTitle.textContent = title;
                    docFrame.src = pdfPath;
                    fallbackLink.href = pdfPath;
                    docModal.classList.add('active');
                    document.body.style.overflow = 'hidden'; // prevent background scrolling
                }
            });
        });

        const closeModal = () => {
            docModal.classList.remove('active');
            docFrame.src = '';
            document.body.style.overflow = '';
        };

        closeDocBtn.addEventListener('click', closeModal);
        
        // Close on background click
        docModal.addEventListener('click', (e) => {
            if (e.target === docModal) {
                closeModal();
            }
        });

        // Close on Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && docModal.classList.contains('active')) {
                closeModal();
            }
        });
    }

});
