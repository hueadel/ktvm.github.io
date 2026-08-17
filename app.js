// ===================================================================
// MACROEDGE LANDING PAGE JAVASCRIPT
// Handles: Countdown Timer, Video Modal, Accordion, Order Form, Floating Bar
// ===================================================================

document.addEventListener('DOMContentLoaded', () => {
    // 1. COUNTDOWN TIMER (Dynamic today's 24H countdown)
    const timerElem = document.getElementById('topTimer');
    
    function startTimer(durationInSeconds) {
        let timer = durationInSeconds;
        setInterval(() => {
            let hours = parseInt(timer / 3600, 10);
            let minutes = parseInt((timer % 3600) / 60, 10);
            let seconds = parseInt(timer % 60, 10);

            hours = hours < 10 ? "0" + hours : hours;
            minutes = minutes < 10 ? "0" + minutes : minutes;
            seconds = seconds < 10 ? "0" + seconds : seconds;

            if (timerElem) {
                timerElem.textContent = `${hours}:${minutes}:${seconds}`;
            }

            if (--timer < 0) {
                timer = 24 * 3600; // Reset
            }
        }, 1000);
    }
    // Start with 8 hours 45 mins
    startTimer((8 * 3600) + (45 * 60) + 19);

    // 2. VIDEO PROOF MODAL
    const videoPreview = document.getElementById('videoPreview');
    const openVideoBtn = document.getElementById('openVideoBtn');
    const videoModal = document.getElementById('videoModal');
    const modalCloseBtn = document.getElementById('modalCloseBtn');
    const modalBackdrop = document.getElementById('modalBackdrop');
    const realVideoPlayer = document.getElementById('realVideoPlayer');

    function openModal() {
        if (videoModal) {
            videoModal.classList.add('open');
            document.body.style.overflow = 'hidden';
            if (realVideoPlayer) {
                realVideoPlayer.play().catch(e => console.log('Autoplay prevented:', e));
            }
        }
    }

    function closeModal() {
        if (videoModal) {
            videoModal.classList.remove('open');
            document.body.style.overflow = '';
            if (realVideoPlayer) {
                realVideoPlayer.pause();
            }
        }
    }

    if (videoPreview) videoPreview.addEventListener('click', openModal);
    if (openVideoBtn) openVideoBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        openModal();
    });
    if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeModal);
    if (modalBackdrop) modalBackdrop.addEventListener('click', closeModal);

    // Simulated player play/pause toggle
    if (simPlayBtn) {
        let isPlaying = true;
        simPlayBtn.addEventListener('click', () => {
            isPlaying = !isPlaying;
            simPlayBtn.textContent = isPlaying ? '❚❚ TẠM DỪNG' : '▶ PHÁT TIẾP';
        });
    }

    // 3. FAQ ACCORDION
    const faqItems = document.querySelectorAll('.faq-item');
    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        question.addEventListener('click', () => {
            const isActive = item.classList.contains('active');
            // Close all
            faqItems.forEach(i => i.classList.remove('active'));
            // Toggle current
            if (!isActive) {
                item.classList.add('active');
            }
        });
    });

    // 4. ORDER REGISTRATION FORM & GOOGLE SHEETS INTEGRATION
    const orderForm = document.getElementById('orderForm');
    const successModal = document.getElementById('successModal');
    const closeSuccessBtn = document.getElementById('closeSuccessBtn');
    const successBackdrop = document.getElementById('successBackdrop');
    const userSuccessName = document.getElementById('userSuccessName');
    const orderCode = document.getElementById('orderCode');

    // Google Sheet URL: https://docs.google.com/spreadsheets/d/1AihyLCuKXUI8ifGGzQLH0F5tgh2mqxXNVz8gvhLkA2s/edit?usp=sharing
    // Script Webhook Endpoint (Configured for direct submission)
    const GOOGLE_SHEET_WEBHOOK_URL = window.GOOGLE_SHEET_WEBHOOK_URL || '';

    if (orderForm) {
        orderForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const fullName = document.getElementById('fullName').value.trim();
            const phone = document.getElementById('phone').value.trim();
            const email = document.getElementById('email').value.trim();

            if (!fullName || !phone || !email) {
                alert('Vui lòng điền đầy đủ Họ tên, Số điện thoại và Email!');
                return;
            }

            // Generate Random Order Code & Timestamp
            const randomCode = 'MC2026-' + Math.floor(100 + Math.random() * 900);
            const now = new Date();
            const timeString = now.toLocaleString('vi-VN');

            if (orderCode) orderCode.textContent = randomCode;
            if (userSuccessName) userSuccessName.textContent = fullName;

            // Prepare registration data payload
            const leadData = {
                timestamp: timeString,
                orderCode: randomCode,
                fullName: fullName,
                phone: phone,
                email: email,
                course: 'Kinh Tế Vĩ Mô Thực Chiến',
                price: '1.200.000 VNĐ',
                status: 'Chờ liên hệ & kích hoạt'
            };

            // 1. Save to Local Storage (Backup)
            try {
                let currentLeads = JSON.parse(localStorage.getItem('macro_leads') || '[]');
                currentLeads.push(leadData);
                localStorage.setItem('macro_leads', JSON.stringify(currentLeads));
                console.log('✅ Đã lưu thông tin đăng ký vào bộ nhớ:', leadData);
            } catch (err) {
                console.error('Lỗi lưu local storage:', err);
            }

            // 2. Asynchronously Send to Google Sheets Webhook (if URL configured)
            if (GOOGLE_SHEET_WEBHOOK_URL) {
                try {
                    fetch(GOOGLE_SHEET_WEBHOOK_URL, {
                        method: 'POST',
                        mode: 'no-cors',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(leadData)
                    }).then(() => {
                        console.log('✅ Đã gửi dữ liệu về Google Sheets thành công!');
                    }).catch(err => {
                        console.warn('Gửi Sheets nền:', err);
                    });
                } catch (e) {
                    console.warn('Lỗi kết nối Sheets:', e);
                }
            }

            // Show Success Modal immediately to visitor
            if (successModal) {
                successModal.classList.add('open');
                document.body.style.overflow = 'hidden';
            }

            // Reset form
            orderForm.reset();
        });
    }

    function closeSuccess() {
        if (successModal) {
            successModal.classList.remove('open');
            document.body.style.overflow = '';
        }
    }

    if (closeSuccessBtn) closeSuccessBtn.addEventListener('click', closeSuccess);
    if (successBackdrop) successBackdrop.addEventListener('click', closeSuccess);

    // 5. STICKY FLOATING CTA BAR (Appears on Scroll)
    const floatingBar = document.getElementById('floatingBar');
    const heroSection = document.querySelector('.hero-section');

    window.addEventListener('scroll', () => {
        if (!heroSection || !floatingBar) return;
        const heroBottom = heroSection.getBoundingClientRect().bottom;
        if (heroBottom < 0) {
            floatingBar.classList.add('show');
        } else {
            floatingBar.classList.remove('show');
        }
    });

    // 6. FEEDBACK IMAGE LIGHTBOX
    const lightboxModal = document.getElementById('imageLightboxModal');
    const lightboxImg = document.getElementById('lightboxImg');
    const lightboxCloseBtn = document.getElementById('lightboxCloseBtn');
    const lightboxBackdrop = document.getElementById('lightboxBackdrop');
    const feedbackCards = document.querySelectorAll('.feedback-img-wrap');

    feedbackCards.forEach(wrap => {
        wrap.addEventListener('click', () => {
            const img = wrap.querySelector('.fb-screenshot');
            if (img && lightboxImg && lightboxModal) {
                const fullSrc = img.getAttribute('data-full') || img.src;
                lightboxImg.src = fullSrc;
                lightboxModal.classList.add('open');
                document.body.style.overflow = 'hidden';
            }
        });
    });

    function closeLightbox() {
        if (lightboxModal) {
            lightboxModal.classList.remove('open');
            document.body.style.overflow = '';
        }
    }

    if (lightboxCloseBtn) lightboxCloseBtn.addEventListener('click', closeLightbox);
    if (lightboxBackdrop) lightboxBackdrop.addEventListener('click', closeLightbox);

    // Close modals with Escape key
    window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeModal();
            closeSuccess();
            closeLightbox();
        }
    });
});
