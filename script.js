// ===================================
// ⚙️ CONFIGURATION - REPLACE WITH YOUR CREDENTIALS
// ===================================

const CONFIG = {
    // 📧 EmailJS Configuration (API 1)
    // Sign up at: https://www.emailjs.com/
    emailjs: {
        serviceId: 'YOUR_SERVICE_ID',      // ✏️ REPLACE: Get from EmailJS dashboard
        templateId: 'YOUR_TEMPLATE_ID',    // ✏️ REPLACE: Get from EmailJS dashboard
        publicKey: 'YOUR_PUBLIC_KEY'       // ✏️ REPLACE: Get from EmailJS dashboard
    },
    
    // 🐙 GitHub API Configuration (API 2)
    github: {
        username: 'YOUR_GITHUB_USERNAME',  // ✏️ REPLACE: Your actual GitHub username
        apiUrl: 'https://api.github.com'
    }
};

// ===================================
// INITIALIZE
// ===================================

document.addEventListener('DOMContentLoaded', function() {
    initializeNavigation();
    initializeEmailJS();
    fetchGitHubData();
    initializeContactForm();
    initializeTestimonialForm();
    loadTestimonials();
    animateOnScroll();
    initializeScrollEffects();
});

// ===================================
// NAVIGATION
// ===================================

function initializeNavigation() {
    const hamburger = document.getElementById('hamburger');
    const navbar = document.getElementById('navbar');
    const navLinks = document.querySelectorAll('.navbar a');
    const header = document.getElementById('header');

    // Mobile menu toggle
    hamburger.addEventListener('click', () => {
        navbar.classList.toggle('active');
    });

    // Close menu when clicking on a link
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navbar.classList.remove('active');
        });
    });

    // Header scroll effect
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });
}

// ===================================
// API 1: EMAILJS INTEGRATION
// ===================================

function initializeEmailJS() {
    // Initialize EmailJS with your public key
    if (typeof emailjs !== 'undefined') {
        emailjs.init(CONFIG.emailjs.publicKey);
        console.log('✅ EmailJS initialized successfully');
    } else {
        console.warn('⚠️ EmailJS library not loaded. Contact form will still save locally.');
    }
}

// ===================================
// API 2: GITHUB API INTEGRATION
// ===================================

async function fetchGitHubData() {
    try {
        // Fetch user data
        const userResponse = await fetch(`${CONFIG.github.apiUrl}/users/${CONFIG.github.username}`);
        
        if (!userResponse.ok) {
            throw new Error('GitHub user not found');
        }
        
        const userData = await userResponse.json();

        // Fetch repositories
        const reposResponse = await fetch(`${CONFIG.github.apiUrl}/users/${CONFIG.github.username}/repos?sort=updated&per_page=6`);
        const reposData = await reposResponse.json();

        // Update stats
        updateGitHubStats(userData, reposData);

        // Display repositories
        displayGitHubProjects(reposData);
    } catch (error) {
        console.error('❌ Error fetching GitHub data:', error);
        document.getElementById('githubProjects').innerHTML = 
            `<div style="grid-column: 1/-1; text-align: center; padding: 3rem;">
                <p style="color: var(--text-secondary); font-size: 1.6rem;">
                    <i class="fab fa-github" style="font-size: 4rem; display: block; margin-bottom: 1rem; color: var(--primary-color);"></i>
                    Unable to load GitHub projects. Please update your GitHub username in script.js (line 16)
                </p>
            </div>`;
    }
}

function updateGitHubStats(userData, reposData) {
    // Animate project count
    animateCounter('projectCount', reposData.length);

    // Calculate total stars
    const totalStars = reposData.reduce((sum, repo) => sum + repo.stargazers_count, 0);
    animateCounter('githubStars', totalStars);

    // Update repo count
    animateCounter('repoCount', userData.public_repos);
}

function displayGitHubProjects(repos) {
    const container = document.getElementById('githubProjects');
    
    if (repos.length === 0) {
        container.innerHTML = `
            <div style="grid-column: 1/-1; text-align: center; padding: 3rem;">
                <p style="color: var(--text-secondary); font-size: 1.6rem;">No repositories found.</p>
            </div>`;
        return;
    }

    container.innerHTML = repos.map(repo => `
        <div class="project-card" style="animation: fadeInUp 0.6s ease;">
            <div class="project-image" style="background: linear-gradient(135deg, var(--primary-color), var(--primary-dark)); display: flex; align-items: center; justify-content: center;">
                <i class="fab fa-github" style="font-size: 6rem; color: white; opacity: 0.3;"></i>
            </div>
            <div class="project-content">
                <h3>${repo.name}</h3>
                <p>${repo.description || 'No description available for this repository.'}</p>
                <div class="project-tech">
                    ${repo.language ? `<span class="tech-badge">${repo.language}</span>` : ''}
                    <span class="tech-badge"><i class="fas fa-star"></i> ${repo.stargazers_count}</span>
                    <span class="tech-badge"><i class="fas fa-code-branch"></i> ${repo.forks_count}</span>
                </div>
                <div style="margin-top: 1.5rem;">
                    <a href="${repo.html_url}" target="_blank" class="btn btn-primary" style="font-size: 1.4rem; padding: 0.8rem 1.5rem;">
                        View on GitHub <i class="fab fa-github"></i>
                    </a>
                </div>
            </div>
        </div>
    `).join('');
}

function animateCounter(elementId, targetValue) {
    const element = document.getElementById(elementId);
    if (!element) return;
    
    let currentValue = 0;
    const increment = targetValue / 50;
    const duration = 1500;
    const stepTime = duration / 50;

    const timer = setInterval(() => {
        currentValue += increment;
        if (currentValue >= targetValue) {
            element.textContent = targetValue;
            clearInterval(timer);
        } else {
            element.textContent = Math.floor(currentValue);
        }
    }, stepTime);
}

// ===================================
// TRANSACTION FEATURE 1: CONTACT FORM
// ===================================

function initializeContactForm() {
    const form = document.getElementById('contactForm');
    
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        // Clear previous errors
        clearFormErrors();
        
        // Validate form
        if (!validateContactForm()) {
            return;
        }
        
        // Get form data
        const formData = {
            name: document.getElementById('name').value.trim(),
            email: document.getElementById('email').value.trim(),
            subject: document.getElementById('subject').value.trim(),
            message: document.getElementById('message').value.trim()
        };
        
        // Show loading state
        const submitBtn = document.getElementById('submitBtn');
        const originalContent = submitBtn.innerHTML;
        submitBtn.innerHTML = '<span>Sending...</span> <i class="fas fa-spinner fa-spin"></i>';
        submitBtn.disabled = true;
        
        try {
            // Send email using EmailJS (API 1)
            if (typeof emailjs !== 'undefined' && CONFIG.emailjs.publicKey !== 'YOUR_PUBLIC_KEY') {
                await emailjs.send(
                    CONFIG.emailjs.serviceId,
                    CONFIG.emailjs.templateId,
                    formData,
                    CONFIG.emailjs.publicKey
                );
                console.log('✅ Email sent successfully via EmailJS');
            } else {
                console.warn('⚠️ EmailJS not configured, saving locally only');
            }
            
            // Save to localStorage (API 3 - simulating database)
            saveContactMessage(formData);
            
            // Show success message
            showFormResponse('contactForm', 'success', '✓ Message sent successfully! I\'ll get back to you soon.');
            
            // Reset form
            form.reset();
        } catch (error) {
            console.error('❌ Error sending message:', error);
            showFormResponse('contactForm', 'error', '✗ Failed to send message. Please try again or contact me directly via email.');
        } finally {
            // Restore button
            submitBtn.innerHTML = originalContent;
            submitBtn.disabled = false;
        }
    });
    
    // Real-time validation
    const inputs = form.querySelectorAll('input, textarea');
    inputs.forEach(input => {
        input.addEventListener('blur', () => {
            validateField(input);
        });
    });
}

function validateContactForm() {
    let isValid = true;
    
    const name = document.getElementById('name');
    const email = document.getElementById('email');
    const subject = document.getElementById('subject');
    const message = document.getElementById('message');
    
    if (name.value.trim().length < 2) {
        showFieldError('nameError', 'Name must be at least 2 characters');
        name.classList.add('error');
        isValid = false;
    }
    
    if (!isValidEmail(email.value.trim())) {
        showFieldError('emailError', 'Please enter a valid email address');
        email.classList.add('error');
        isValid = false;
    }
    
    if (subject.value.trim().length < 3) {
        showFieldError('subjectError', 'Subject must be at least 3 characters');
        subject.classList.add('error');
        isValid = false;
    }
    
    if (message.value.trim().length < 10) {
        showFieldError('messageError', 'Message must be at least 10 characters');
        message.classList.add('error');
        isValid = false;
    }
    
    return isValid;
}

function validateField(field) {
    const value = field.value.trim();
    const errorElement = document.getElementById(`${field.id}Error`);
    
    field.classList.remove('error');
    if (errorElement) {
        errorElement.classList.remove('show');
    }
    
    if (field.id === 'name' && value.length < 2) {
        showFieldError(`${field.id}Error`, 'Name must be at least 2 characters');
        field.classList.add('error');
    } else if (field.id === 'email' && !isValidEmail(value)) {
        showFieldError(`${field.id}Error`, 'Please enter a valid email address');
        field.classList.add('error');
    } else if (field.id === 'subject' && value.length < 3) {
        showFieldError(`${field.id}Error`, 'Subject must be at least 3 characters');
        field.classList.add('error');
    } else if (field.id === 'message' && value.length < 10) {
        showFieldError(`${field.id}Error`, 'Message must be at least 10 characters');
        field.classList.add('error');
    }
}

function saveContactMessage(data) {
    const messages = JSON.parse(localStorage.getItem('contactMessages') || '[]');
    messages.push({
        ...data,
        timestamp: new Date().toISOString(),
        id: Date.now()
    });
    localStorage.setItem('contactMessages', JSON.stringify(messages));
    console.log('💾 Contact message saved to localStorage');
}

// ===================================
// TRANSACTION FEATURE 2: TESTIMONIAL FORM
// ===================================

function initializeTestimonialForm() {
    const form = document.getElementById('testimonialForm');
    const starRating = document.getElementById('starRating');
    const ratingInput = document.getElementById('testimonialRating');
    
    // Star rating functionality
    const stars = starRating.querySelectorAll('i');
    stars.forEach((star, index) => {
        star.addEventListener('click', () => {
            const rating = index + 1;
            ratingInput.value = rating;
            updateStarDisplay(rating);
        });
        
        star.addEventListener('mouseenter', () => {
            const rating = index + 1;
            updateStarDisplay(rating);
        });
    });
    
    starRating.addEventListener('mouseleave', () => {
        updateStarDisplay(ratingInput.value);
    });
    
    // Form submission
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        // Clear previous errors
        clearTestimonialErrors();
        
        // Validate form
        if (!validateTestimonialForm()) {
            return;
        }
        
        // Get form data
        const testimonialData = {
            name: document.getElementById('testimonialName').value.trim(),
            role: document.getElementById('testimonialRole').value.trim(),
            rating: parseInt(document.getElementById('testimonialRating').value),
            message: document.getElementById('testimonialMessage').value.trim(),
            timestamp: new Date().toISOString(),
            id: Date.now()
        };
        
        // Show loading state
        const submitBtn = document.getElementById('testimonialSubmitBtn');
        const originalContent = submitBtn.innerHTML;
        submitBtn.innerHTML = '<span>Submitting...</span> <i class="fas fa-spinner fa-spin"></i>';
        submitBtn.disabled = true;
        
        try {
            // Simulate API delay
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            // Save to localStorage (API 3 - simulating database)
            saveTestimonial(testimonialData);
            
            // Show success message
            showFormResponse('testimonialForm', 'success', '✓ Thank you for your testimonial! It will be displayed shortly.');
            
            // Reset form
            form.reset();
            ratingInput.value = '0';
            updateStarDisplay(0);
            
            // Reload testimonials
            loadTestimonials();
        } catch (error) {
            console.error('❌ Error submitting testimonial:', error);
            showFormResponse('testimonialForm', 'error', '✗ Failed to submit testimonial. Please try again.');
        } finally {
            // Restore button
            submitBtn.innerHTML = originalContent;
            submitBtn.disabled = false;
        }
    });
}

function validateTestimonialForm() {
    let isValid = true;
    
    const name = document.getElementById('testimonialName');
    const role = document.getElementById('testimonialRole');
    const rating = document.getElementById('testimonialRating');
    const message = document.getElementById('testimonialMessage');
    
    if (name.value.trim().length < 2) {
        showFieldError('testimonialNameError', 'Name must be at least 2 characters');
        name.classList.add('error');
        isValid = false;
    }
    
    if (role.value.trim().length < 2) {
        showFieldError('testimonialRoleError', 'Role must be at least 2 characters');
        role.classList.add('error');
        isValid = false;
    }
    
    if (parseInt(rating.value) === 0) {
        showFieldError('testimonialRatingError', 'Please select a rating');
        isValid = false;
    }
    
    if (message.value.trim().length < 10) {
        showFieldError('testimonialMessageError', 'Testimonial must be at least 10 characters');
        message.classList.add('error');
        isValid = false;
    }
    
    return isValid;
}

function updateStarDisplay(rating) {
    const stars = document.querySelectorAll('#starRating i');
    stars.forEach((star, index) => {
        if (index < rating) {
            star.classList.remove('far');
            star.classList.add('fas');
        } else {
            star.classList.remove('fas');
            star.classList.add('far');
        }
    });
}

function saveTestimonial(data) {
    const testimonials = JSON.parse(localStorage.getItem('testimonials') || '[]');
    testimonials.unshift(data); // Add to beginning
    localStorage.setItem('testimonials', JSON.stringify(testimonials));
    console.log('💾 Testimonial saved to localStorage');
}

function loadTestimonials() {
    const testimonials = JSON.parse(localStorage.getItem('testimonials') || '[]');
    const container = document.getElementById('testimonialsGrid');
    
    if (testimonials.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: var(--text-secondary); grid-column: 1 / -1; font-size: 1.6rem;">No testimonials yet. Be the first to leave one!</p>';
        return;
    }
    
    container.innerHTML = testimonials.map(testimonial => `
        <div class="testimonial-card" style="animation: fadeInUp 0.6s ease;">
            <div class="testimonial-header">
                <div class="testimonial-info">
                    <h4>${testimonial.name}</h4>
                    <p>${testimonial.role}</p>
                </div>
                <div class="testimonial-stars">
                    ${generateStars(testimonial.rating)}
                </div>
            </div>
            <p class="testimonial-message">"${testimonial.message}"</p>
        </div>
    `).join('');
}

function generateStars(rating) {
    let stars = '';
    for (let i = 0; i < 5; i++) {
        if (i < rating) {
            stars += '<i class="fas fa-star"></i>';
        } else {
            stars += '<i class="far fa-star"></i>';
        }
    }
    return stars;
}

// ===================================
// HELPER FUNCTIONS
// ===================================

function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function showFieldError(elementId, message) {
    const errorElement = document.getElementById(elementId);
    if (errorElement) {
        errorElement.textContent = message;
        errorElement.classList.add('show');
    }
}

function clearFormErrors() {
    const errorMessages = document.querySelectorAll('.error-message');
    errorMessages.forEach(error => {
        error.classList.remove('show');
    });
    
    const inputs = document.querySelectorAll('.form-group input, .form-group textarea');
    inputs.forEach(input => {
        input.classList.remove('error');
    });
}

function clearTestimonialErrors() {
    const errorMessages = document.querySelectorAll('.testimonial-form .error-message');
    errorMessages.forEach(error => {
        error.classList.remove('show');
    });
    
    const inputs = document.querySelectorAll('.testimonial-form input, .testimonial-form textarea');
    inputs.forEach(input => {
        input.classList.remove('error');
    });
}

function showFormResponse(formId, type, message) {
    const form = document.getElementById(formId);
    const responseDiv = form.querySelector('.form-response');
    
    responseDiv.textContent = message;
    responseDiv.className = `form-response ${type}`;
    
    // Auto-hide after 5 seconds
    setTimeout(() => {
        responseDiv.className = 'form-response';
    }, 5000);
}

function animateOnScroll() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, {
        threshold: 0.1
    });
    
    const elements = document.querySelectorAll('.project-card, .skill-box, .stat-card, .edu-box, .achievement-gallery img');
    elements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });
}

function initializeScrollEffects() {
    // Smooth scrolling for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                const offsetTop = target.offsetTop - 70;
                window.scrollTo({
                    top: offsetTop,
                    behavior: 'smooth'
                });
            }
        });
    });
}

// ===================================
// CONSOLE MESSAGE
// ===================================

console.log('%c 🎨 Amir\'s Portfolio ', 'background: #00abf0; color: white; font-size: 20px; padding: 10px;');
console.log('%c Created with ❤️ using HTML, CSS, and JavaScript ', 'font-size: 12px; color: #00abf0;');
console.log('%c 🔌 APIs: GitHub API, EmailJS, LocalStorage ', 'font-size: 12px; color: #00abf0;');