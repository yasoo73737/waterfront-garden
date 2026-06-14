/**
 * Waterfront Garden — Interactive Web Application Logic
 * Standard Vanilla ES6 implementation
 */

document.addEventListener('DOMContentLoaded', () => {
    
    // ==========================================
    // 1. Scroll-sensitive Navigation & Active State
    // ==========================================
    const header = document.getElementById('header');
    const sections = document.querySelectorAll('section');
    const navLinks = document.querySelectorAll('.desktop-nav .nav-link');
    
    const handleScroll = () => {
        // Change navigation bar background after 50px scroll
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
        
        // Dynamic Active Navigation link based on viewport position
        let currentSectionId = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop - 120;
            const sectionHeight = section.clientHeight;
            if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
                currentSectionId = section.getAttribute('id');
            }
        });
        
        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${currentSectionId}`) {
                link.classList.add('active');
            }
        });
    };
    
    window.addEventListener('scroll', handleScroll);
    handleScroll(); // Trigger initial scroll check

    // ==========================================
    // 2. Mobile Menu Navigation Overlay Toggle
    // ==========================================
    const menuToggleBtn = document.getElementById('menu-toggle-btn');
    const closeOverlayBtn = document.getElementById('close-overlay-btn');
    const mobileNavMenu = document.getElementById('mobile-nav-menu');
    const mobileLinks = document.querySelectorAll('.mobile-nav-link, .btn-mobile-reserve');

    const toggleMobileMenu = (open) => {
        if (open) {
            mobileNavMenu.classList.add('open');
            mobileNavMenu.setAttribute('aria-hidden', 'false');
            menuToggleBtn.setAttribute('aria-expanded', 'true');
            document.body.style.overflow = 'hidden'; // Stop page background scroll
        } else {
            mobileNavMenu.classList.remove('open');
            mobileNavMenu.setAttribute('aria-hidden', 'true');
            menuToggleBtn.setAttribute('aria-expanded', 'false');
            document.body.style.overflow = ''; // Resume background scroll
        }
    };

    menuToggleBtn.addEventListener('click', () => toggleMobileMenu(true));
    closeOverlayBtn.addEventListener('click', () => toggleMobileMenu(false));
    
    // Close overlay when clicking any navigation link
    mobileLinks.forEach(link => {
        link.addEventListener('click', () => toggleMobileMenu(false));
    });

    // ==========================================
    // 3. Menu Highlights Tab Switcher
    // ==========================================
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabPanels = document.querySelectorAll('.tab-panel');

    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            const targetTab = button.getAttribute('data-tab');
            
            // Remove active states
            tabButtons.forEach(btn => btn.classList.remove('active'));
            tabPanels.forEach(panel => {
                panel.classList.remove('active');
                panel.style.display = 'none'; // Ensure elements don't conflict
            });
            
            // Add active states to selected items
            button.classList.add('active');
            const targetPanel = document.getElementById(targetTab);
            targetPanel.style.display = 'block';
            
            // Trigger animation frame for transition
            setTimeout(() => {
                targetPanel.classList.add('active');
            }, 50);
        });
    });

    // ==========================================
    // 4. Customer Reviews Carousel
    // ==========================================
    const slides = document.querySelectorAll('.review-slide');
    const prevBtn = document.getElementById('carousel-prev');
    const nextBtn = document.getElementById('carousel-next');
    const dots = document.querySelectorAll('.carousel-dots .dot');
    let currentSlide = 0;
    let carouselInterval;

    const showSlide = (index) => {
        slides.forEach(slide => slide.classList.remove('active'));
        dots.forEach(dot => dot.classList.remove('active'));
        
        // Wrap index around constraints
        if (index >= slides.length) currentSlide = 0;
        else if (index < 0) currentSlide = slides.length - 1;
        else currentSlide = index;

        slides[currentSlide].classList.add('active');
        dots[currentSlide].classList.add('active');
    };

    const nextSlide = () => showSlide(currentSlide + 1);
    const prevSlide = () => showSlide(currentSlide - 1);

    // Auto-scroll loop helper
    const startCarouselTimer = () => {
        carouselInterval = setInterval(nextSlide, 6000);
    };

    const stopCarouselTimer = () => {
        clearInterval(carouselInterval);
    };

    if (prevBtn && nextBtn) {
        prevBtn.addEventListener('click', () => {
            prevSlide();
            stopCarouselTimer();
            startCarouselTimer();
        });

        nextBtn.addEventListener('click', () => {
            nextSlide();
            stopCarouselTimer();
            startCarouselTimer();
        });
    }

    dots.forEach(dot => {
        dot.addEventListener('click', () => {
            const index = parseInt(dot.getAttribute('data-index'), 10);
            showSlide(index);
            stopCarouselTimer();
            startCarouselTimer();
        });
    });

    startCarouselTimer(); // Kickoff initial loop

    // ==========================================
    // 5. Reservation Form Validation & Modal
    // ==========================================
    const bookingForm = document.getElementById('booking-form');
    const bookingDateInput = document.getElementById('booking-date');
    const successModal = document.getElementById('success-modal');
    const closeModalBtn = document.getElementById('btn-close-modal');

    // Set minimum date picker input to today to prevent backward bookings
    const todayStr = new Date().toISOString().split('T')[0];
    bookingDateInput.min = todayStr;

    // Custom Validation Helper Function
    const validateField = (inputElement, errorElement, checkCondition) => {
        if (checkCondition) {
            inputElement.classList.add('invalid');
            errorElement.classList.add('visible');
            return false;
        } else {
            inputElement.classList.remove('invalid');
            errorElement.classList.remove('visible');
            return true;
        }
    };

    bookingForm.addEventListener('submit', (e) => {
        e.preventDefault();

        // Retrieve field values
        const nameInput = document.getElementById('booking-name');
        const phoneInput = document.getElementById('booking-phone');
        const guestsSelect = document.getElementById('booking-guests');
        const seatingSelect = document.getElementById('booking-seating');
        const dateInput = document.getElementById('booking-date');
        const timeInput = document.getElementById('booking-time');

        // Validation rules
        const isNameInvalid = nameInput.value.trim().length < 2;
        
        // Simple regex: digits, spaces, plus signs, dashes. Needs to be at least 8 numbers
        const phoneDigits = phoneInput.value.replace(/[^0-9]/g, '');
        const isPhoneInvalid = phoneDigits.length < 8;
        
        const isGuestsInvalid = guestsSelect.value === '';
        
        // Check if date is selected and is not in the past
        let isDateInvalid = dateInput.value === '';
        if (!isDateInvalid) {
            const selectedDate = new Date(dateInput.value);
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            isDateInvalid = selectedDate < today;
        }
        
        const isTimeInvalid = timeInput.value === '';

        // Run validation validations
        const isNameValid = validateField(nameInput, document.getElementById('name-error'), isNameInvalid);
        const isPhoneValid = validateField(phoneInput, document.getElementById('phone-error'), isPhoneInvalid);
        const isGuestsValid = validateField(guestsSelect, document.getElementById('guests-error'), isGuestsInvalid);
        const isDateValid = validateField(dateInput, document.getElementById('date-error'), isDateInvalid);
        const isTimeValid = validateField(timeInput, document.getElementById('time-error'), isTimeInvalid);

        // Check overall validation state
        if (isNameValid && isPhoneValid && isGuestsValid && isDateValid && isTimeValid) {
            
            // Format Date for display
            const bookingDate = new Date(dateInput.value);
            const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
            const formattedDate = bookingDate.toLocaleDateString('en-US', options);

            // Format Seating text
            let seatingText = 'No Preference';
            switch (seatingSelect.value) {
                case 'terrace':   seatingText = 'Waterfront Outdoor Terrace'; break;
                case 'greenery':  seatingText = 'Indoor Botanical Conservatory'; break;
                case 'quiet':     seatingText = 'Quiet Business Corner'; break;
            }

            // Format Time (AM/PM)
            const [hours, minutes] = timeInput.value.split(':');
            const hourInt = parseInt(hours, 10);
            const ampm = hourInt >= 12 ? 'PM' : 'AM';
            const displayHour = hourInt % 12 || 12;
            const formattedTime = `${displayHour}:${minutes} ${ampm}`;

            const guestsText = guestsSelect.value === '10+' ? '10+ Guests (Group)' : `${guestsSelect.value} Guest${guestsSelect.value === '1' ? '' : 's'}`;
            const notesInput = document.getElementById('booking-notes');
            const notesText = notesInput.value.trim() || 'None';

            // ============================================
            // Build WhatsApp pre-filled message
            // ============================================
            const restaurantPhone = '97466784622'; // +974 6678 4622 (no + or spaces)

            const whatsappMessage =
`🌿 *Waterfront Garden — Table Reservation Request*

👤 *Name:* ${nameInput.value.trim()}
📞 *Phone:* ${phoneInput.value.trim()}
👥 *Guests:* ${guestsText}
📅 *Date:* ${formattedDate}
🕐 *Time:* ${formattedTime}
🪑 *Seating Preference:* ${seatingText}
📝 *Special Requests:* ${notesText}

Kindly confirm my reservation. Thank you! 🙏`;

            const encodedMessage = encodeURIComponent(whatsappMessage);
            const whatsappURL = `https://wa.me/${restaurantPhone}?text=${encodedMessage}`;

            // Bind values to Modal details
            document.getElementById('modal-client-name').textContent = nameInput.value.trim();
            document.getElementById('modal-date').textContent = formattedDate;
            document.getElementById('modal-time').textContent = formattedTime;
            document.getElementById('modal-guests').textContent = guestsText;
            document.getElementById('modal-seating').textContent = seatingText;
            document.getElementById('modal-phone').textContent = phoneInput.value.trim();

            // Store WhatsApp URL on the button for click handler
            const waBtn = document.getElementById('btn-open-whatsapp');
            if (waBtn) {
                waBtn.setAttribute('data-wa-url', whatsappURL);
            }

            // Show the success / WhatsApp redirect modal
            successModal.classList.add('open');
            successModal.setAttribute('aria-hidden', 'false');
            document.body.style.overflow = 'hidden';
            
            bookingForm.reset();
        }
    });

    // Close Confirmation Modal
    const closeModal = () => {
        successModal.classList.remove('open');
        successModal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
    };

    // "Back to Website" button — just closes the modal
    closeModalBtn.addEventListener('click', closeModal);

    // "Continue on WhatsApp" button — opens WhatsApp with pre-filled message
    const waBtn = document.getElementById('btn-open-whatsapp');
    if (waBtn) {
        waBtn.addEventListener('click', () => {
            const url = waBtn.getAttribute('data-wa-url');
            if (url) {
                window.open(url, '_blank', 'noopener,noreferrer');
            }
            closeModal();
        });
    }

    // Close modal if user clicks the dark backdrop
    successModal.addEventListener('click', (e) => {
        if (e.target === successModal) {
            closeModal();
        }
    });

    // ==========================================
    // 6. Scroll Reveal System using IntersectionObserver
    // ==========================================
    const revealElements = document.querySelectorAll('.reveal-fade');
    
    if ('IntersectionObserver' in window) {
        const observerOptions = {
            root: null,
            rootMargin: '0px',
            threshold: 0.15 // Triggers when 15% of the element is visible
        };

        const revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('revealed');
                    revealObserver.unobserve(entry.target); // Trigger once only
                }
            });
        }, observerOptions);

        revealElements.forEach(element => {
            revealObserver.observe(element);
        });
    } else {
        // Fallback for older browsers
        revealElements.forEach(element => {
            element.classList.add('revealed');
        });
    }

});
