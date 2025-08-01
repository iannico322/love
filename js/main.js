// DOM Elements
const envelope = document.getElementById('envelope');
const card = document.getElementById('card');
const bgMusic = document.getElementById('bgMusic');
const clickInstruction = document.getElementById('clickInstruction');
const prevCardBtn = document.getElementById('prevCardBtn');
const nextCardBtn = document.getElementById('nextCardBtn');
const cardDots = document.querySelectorAll('.card-dot');
const cardSlides = document.querySelectorAll('.card-slide');

// State
let isOpen = false;
let currentCardSlide = 0;
const totalCardSlides = 4;
let autoSlideInterval = null;
let autoCloseTimeout = null;

// Slide durations in milliseconds
const slideDurations = [3000, 3000, 3000, 6000]; // 3s, 3s, 3s, 6s

// Initialize
init();

function init() {
    setupEventListeners();
    showCardSlide(0);
}

function setupEventListeners() {
    // Envelope click event
    envelope.addEventListener('click', handleEnvelopeClick);
    
    // Card navigation
    if (prevCardBtn) {
        prevCardBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            previousCardSlide();
        });
    }
    
    if (nextCardBtn) {
        nextCardBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            nextCardSlide();
        });
    }
    
    // Card dot navigation
    cardDots.forEach((dot, index) => {
        dot.addEventListener('click', (e) => {
            e.stopPropagation();
            goToCardSlide(index);
        });
    });
    
    // Keyboard navigation
    document.addEventListener('keydown', handleKeyDown);
}

function handleEnvelopeClick() {
    if (!isOpen) {
        openEnvelope();
    } else {
        // Allow manual close by clicking when open
        closeEnvelope();
    }
}

function openEnvelope() {
    // Add open class to trigger animations
    envelope.classList.add('open');
    isOpen = true;
    
    // Hide click instruction
    clickInstruction.style.opacity = '0';
    
    // Play music after a delay
    setTimeout(() => {
        playMusic();
    }, 1000);
    
    // Start auto-slideshow
    setTimeout(() => {
        startAutoSlide();
    }, 2000);
    
    // Auto-close after 15 seconds
    autoCloseTimeout = setTimeout(() => {
        closeEnvelope();
    }, 16000);
}

function closeEnvelope() {
    // Remove open class to trigger close animations
    envelope.classList.remove('open');
    isOpen = false;
    
    // Clear any auto-slide intervals
    if (autoSlideInterval) {
        clearTimeout(autoSlideInterval);
        autoSlideInterval = null;
    }
    
    // Clear the auto-close timeout
    if (autoCloseTimeout) {
        clearTimeout(autoCloseTimeout);
        autoCloseTimeout = null;
    }
    
    // Show click instruction again
    setTimeout(() => {
        clickInstruction.style.opacity = '1';
    }, 1000);
    
    // Reset to first slide
    currentCardSlide = 0;
    showCardSlide(0);
    
    // Pause music
    if (bgMusic && !bgMusic.paused) {
        bgMusic.pause();
    }
}

function playMusic() {
    if (bgMusic) {
        bgMusic.play().catch(error => {
            console.log('Audio play failed:', error);
            // Show a message to user about clicking to play music
            showMusicPrompt();
        });
    }
}

function showMusicPrompt() {
    // Create a small prompt for user to click to play music
    const musicPrompt = document.createElement('div');
    musicPrompt.innerHTML = '🎵 Click here to play music';
    musicPrompt.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: rgba(233, 30, 99, 0.9);
        color: white;
        padding: 10px 15px;
        border-radius: 20px;
        cursor: pointer;
        z-index: 1000;
        font-size: 0.8rem;
        animation: fadeIn 0.5s ease;
    `;
    
    musicPrompt.addEventListener('click', () => {
        bgMusic.play();
        musicPrompt.remove();
    });
    
    document.body.appendChild(musicPrompt);
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
        if (musicPrompt.parentNode) {
            musicPrompt.remove();
        }
    }, 5000);
}

function nextCardSlide() {
    currentCardSlide = (currentCardSlide + 1) % totalCardSlides;
    showCardSlide(currentCardSlide);
    scheduleNextSlide();
}

function previousCardSlide() {
    currentCardSlide = (currentCardSlide - 1 + totalCardSlides) % totalCardSlides;
    showCardSlide(currentCardSlide);
    scheduleNextSlide();
}

function goToCardSlide(index) {
    currentCardSlide = index;
    showCardSlide(currentCardSlide);
    scheduleNextSlide();
}

function scheduleNextSlide() {
    // Clear existing timeout
    if (autoSlideInterval) {
        clearTimeout(autoSlideInterval);
    }
    
    // Schedule next slide with current slide's duration
    if (isOpen) {
        const currentDuration = slideDurations[currentCardSlide];
        autoSlideInterval = setTimeout(() => {
            nextCardSlide();
        }, currentDuration);
    }
}

function showCardSlide(index) {
    // Hide all slides
    cardSlides.forEach((slide, i) => {
        slide.classList.remove('active', 'prev');
        if (i < index) {
            slide.classList.add('prev');
        }
    });
    
    // Show current slide
    if (cardSlides[index]) {
        cardSlides[index].classList.add('active');
        
        // Restart animations for the current slide
        const animatedElements = cardSlides[index].querySelectorAll('.animated-text, .animated-text-delay, .animated-text-delay-2');
        animatedElements.forEach(el => {
            el.style.animation = 'none';
            el.offsetHeight; // Trigger reflow
            el.style.animation = null;
        });
    }
    
    // Update dots
    cardDots.forEach((dot, i) => {
        dot.classList.toggle('active', i === index);
    });
}

function startAutoSlide() {
    // Start the auto-slideshow with the first slide's duration
    scheduleNextSlide();
}

function handleKeyDown(event) {
    if (!isOpen) return;
    
    switch(event.key) {
        case 'ArrowLeft':
            event.preventDefault();
            previousCardSlide();
            break;
        case 'ArrowRight':
            event.preventDefault();
            nextCardSlide();
            break;
        case ' ': // Spacebar
            event.preventDefault();
            if (bgMusic.paused) {
                bgMusic.play();
            } else {
                bgMusic.pause();
            }
            break;
    }
}

// Add some floating hearts animation when envelope opens
function createFloatingHearts() {
    if (!isOpen) return;
    
    const heart = document.createElement('div');
    heart.innerHTML = '💖';
    heart.style.cssText = `
        position: fixed;
        font-size: 20px;
        pointer-events: none;
        z-index: 1000;
        animation: floatUp 3s ease-out forwards;
        left: ${Math.random() * window.innerWidth}px;
        top: ${window.innerHeight}px;
    `;
    
    // Add floating animation
    const style = document.createElement('style');
    style.textContent = `
        @keyframes floatUp {
            0% {
                transform: translateY(0) rotate(0deg);
                opacity: 1;
            }
            100% {
                transform: translateY(-${window.innerHeight + 100}px) rotate(360deg);
                opacity: 0;
            }
        }
    `;
    
    if (!document.querySelector('#floating-hearts-style')) {
        style.id = 'floating-hearts-style';
        document.head.appendChild(style);
    }
    
    document.body.appendChild(heart);
    
    // Remove heart after animation
    setTimeout(() => {
        if (heart.parentNode) {
            heart.remove();
        }
    }, 3000);
}

// Create floating hearts periodically when envelope is open
setInterval(() => {
    if (isOpen && Math.random() < 0.3) {
        createFloatingHearts();
    }
}, 2000);

// Add some sparkle effects
function createSparkle(x, y) {
    const sparkle = document.createElement('div');
    sparkle.innerHTML = '✨';
    sparkle.style.cssText = `
        position: fixed;
        left: ${x}px;
        top: ${y}px;
        font-size: 12px;
        pointer-events: none;
        z-index: 1000;
        animation: sparkle 1s ease-out forwards;
    `;
    
    const style = document.createElement('style');
    style.textContent = `
        @keyframes sparkle {
            0% {
                transform: scale(0) rotate(0deg);
                opacity: 1;
            }
            50% {
                transform: scale(1.2) rotate(180deg);
                opacity: 0.8;
            }
            100% {
                transform: scale(0) rotate(360deg);
                opacity: 0;
            }
        }
    `;
    
    if (!document.querySelector('#sparkle-style')) {
        style.id = 'sparkle-style';
        document.head.appendChild(style);
    }
    
    document.body.appendChild(sparkle);
    
    setTimeout(() => {
        if (sparkle.parentNode) {
            sparkle.remove();
        }
    }, 1000);
}

// Add sparkles when hovering over the card (when open)
card.addEventListener('mousemove', (e) => {
    if (isOpen && Math.random() < 0.1) {
        createSparkle(e.clientX, e.clientY);
    }
});
