// Onboarding Module

let onboardingState = {
    step: 1,
    experienceLevel: null,
    pathway: null,
    quizAnswers: {}
};

const QUIZ_QUESTIONS = [
    {
        id: 'q1',
        question: 'Which naming style looks better to you?',
        options: [
            { value: 'camelCase', label: 'def getUserData(userId):', display: 'camelCase' },
            { value: 'snake_case', label: 'def get_user_data(user_id):', display: 'snake_case' },
            { value: 'no_preference', label: "I don't have a preference yet (teach me!)", display: 'No preference' }
        ]
    },
    {
        id: 'q2',
        question: 'Which code style do you prefer?',
        options: [
            { value: 'concise', label: 'result = sum([x for x in items if x > 0])', display: 'Concise' },
            { value: 'explicit', label: 'result = 0\nfor x in items:\n    if x > 0:\n        result += x', display: 'Explicit' },
            { value: 'no_preference', label: "I don't have a preference yet (teach me!)", display: 'No preference' }
        ]
    },
    {
        id: 'q3',
        question: 'How do you document your code?',
        options: [
            { value: 'comprehensive', label: 'Detailed docstrings for every function', display: 'Comprehensive' },
            { value: 'moderate', label: 'Docstrings for complex functions only', display: 'Moderate' },
            { value: 'minimal', label: 'Comments throughout the code', display: 'Minimal' },
            { value: 'no_preference', label: "I don't know yet (teach me!)", display: 'No preference' }
        ]
    },
    {
        id: 'q4',
        question: 'How do you handle errors?',
        options: [
            { value: 'everywhere', label: 'Try/except blocks everywhere', display: 'Comprehensive' },
            { value: 'selective', label: 'Try/except for risky operations only', display: 'Selective' },
            { value: 'minimal', label: 'Check conditions with if/else', display: 'Minimal' },
            { value: 'no_preference', label: "I don't know yet (teach me!)", display: 'No preference' }
        ]
    },
    {
        id: 'q5',
        question: 'Do you use type hints?',
        options: [
            { value: 'always', label: 'Yes, always', display: 'Always' },
            { value: 'sometimes', label: 'Sometimes, for complex functions', display: 'Sometimes' },
            { value: 'never', label: 'No, not yet', display: 'Never' },
            { value: 'no_preference', label: "I don't know yet (teach me!)", display: 'No preference' }
        ]
    }
];

function renderOnboarding() {
    const container = document.getElementById('onboarding-page');
    
    if (onboardingState.step === 1) {
        container.innerHTML = renderWelcomeStep();
    } else if (onboardingState.step === 2) {
        container.innerHTML = renderExperienceStep();
    } else if (onboardingState.step === 3) {
        container.innerHTML = renderPathwayStep();
    } else if (onboardingState.step === 4) {
        container.innerHTML = renderQuizStep();
    }
    
    setupOnboardingListeners();
}

function renderWelcomeStep() {
    const user = getCurrentUser();
    return `
        <div class="onboarding-container">
            <div class="onboarding-card" data-aos="fade-up">
                <div class="onboarding-header">
                    <h2 class="onboarding-title">👋 Welcome, ${user?.name || 'Developer'}!</h2>
                </div>
                <div class="onboarding-content">
                    <p class="onboarding-text">
                        I'm CodeMind, your AI coding companion.
                        Let's set up your personalized experience.
                    </p>
                    <p class="onboarding-text">
                        This will take about 60 seconds.
                    </p>
                </div>
                <div class="onboarding-actions">
                    <button class="btn btn-primary btn-large" id="start-onboarding" data-testid="button-start-onboarding">
                        Let's Start
                    </button>
                </div>
            </div>
        </div>
    `;
}

function renderExperienceStep() {
    return `
        <div class="onboarding-container">
            <div class="onboarding-progress">
                <div class="progress-dot active"></div>
                <div class="progress-dot"></div>
                <div class="progress-dot"></div>
            </div>
            <div class="onboarding-card" data-aos="fade-up">
                <div class="onboarding-header">
                    <h2 class="onboarding-title">What's your coding experience?</h2>
                </div>
                <div class="onboarding-content">
                    <div class="option-cards">
                        <div class="option-card" data-value="beginner" data-testid="option-beginner">
                            <div class="option-radio"></div>
                            <h3 class="option-title">Complete Beginner</h3>
                            <p class="option-description">I'm just starting my coding journey</p>
                        </div>
                        <div class="option-card" data-value="some_experience" data-testid="option-some-experience">
                            <div class="option-radio"></div>
                            <h3 class="option-title">Some Experience</h3>
                            <p class="option-description">I've written code but learning more</p>
                        </div>
                        <div class="option-card" data-value="intermediate" data-testid="option-intermediate">
                            <div class="option-radio"></div>
                            <h3 class="option-title">Intermediate</h3>
                            <p class="option-description">I code regularly, building projects</p>
                        </div>
                        <div class="option-card" data-value="advanced" data-testid="option-advanced">
                            <div class="option-radio"></div>
                            <h3 class="option-title">Advanced</h3>
                            <p class="option-description">Professional developer, years of exp</p>
                        </div>
                    </div>
                </div>
                <div class="onboarding-actions">
                    <button class="btn btn-primary" id="continue-experience" disabled data-testid="button-continue-experience">
                        Continue
                    </button>
                </div>
            </div>
        </div>
    `;
}

function renderPathwayStep() {
    const isBeginnerOrSome = onboardingState.experienceLevel === 'beginner' || onboardingState.experienceLevel === 'some_experience';
    
    return `
        <div class="onboarding-container">
            <div class="onboarding-progress">
                <div class="progress-dot completed"></div>
                <div class="progress-dot active"></div>
                <div class="progress-dot"></div>
            </div>
            <div class="onboarding-card" data-aos="fade-up">
                <div class="onboarding-header">
                    <h2 class="onboarding-title">How would you like to start?</h2>
                </div>
                <div class="onboarding-content">
                    <div class="option-cards">
                        ${isBeginnerOrSome ? `
                            <div class="option-card recommended" data-value="start_coding" data-testid="option-start-coding">
                                <div class="option-radio"></div>
                                <div class="recommended-badge">⭐ RECOMMENDED FOR YOU</div>
                                <h3 class="option-title">🎯 Start Coding Immediately</h3>
                                <p class="option-description">Learn as you code, no prior work needed</p>
                            </div>
                            <div class="option-card" data-value="style_quiz" data-testid="option-style-quiz">
                                <div class="option-radio"></div>
                                <h3 class="option-title">📚 Take Quick Style Quiz First</h3>
                                <p class="option-description">Answer 5 questions about preferences</p>
                            </div>
                        ` : `
                            <div class="option-card recommended" data-value="style_quiz" data-testid="option-style-quiz">
                                <div class="option-radio"></div>
                                <div class="recommended-badge">⭐ RECOMMENDED FOR YOU</div>
                                <h3 class="option-title">📚 Take Quick Style Quiz</h3>
                                <p class="option-description">Help us understand your coding preferences</p>
                            </div>
                            <div class="option-card" data-value="start_coding" data-testid="option-start-coding">
                                <div class="option-radio"></div>
                                <h3 class="option-title">🎯 Start Fresh Anyway</h3>
                                <p class="option-description">Begin with clean slate</p>
                            </div>
                        `}
                    </div>
                </div>
                <div class="onboarding-actions">
                    <button class="btn btn-secondary" id="back-experience" data-testid="button-back">
                        Back
                    </button>
                    <button class="btn btn-primary" id="continue-pathway" disabled data-testid="button-continue-pathway">
                        Continue
                    </button>
                </div>
            </div>
        </div>
    `;
}

function renderQuizStep() {
    return `
        <div class="onboarding-container">
            <div class="onboarding-progress">
                <div class="progress-dot completed"></div>
                <div class="progress-dot completed"></div>
                <div class="progress-dot active"></div>
            </div>
            <div class="onboarding-card quiz-card" data-aos="fade-up">
                <div class="onboarding-header">
                    <h2 class="onboarding-title">Quick Style Quiz</h2>
                    <p class="quiz-progress">Question <span id="current-question">1</span> of 5</p>
                </div>
                <div class="quiz-content" id="quiz-content">
                    ${renderQuizQuestion(0)}
                </div>
            </div>
        </div>
    `;
}

function renderQuizQuestion(index) {
    const question = QUIZ_QUESTIONS[index];
    
    return `
        <div class="quiz-question">
            <h3 class="quiz-question-text">${question.question}</h3>
            <div class="quiz-options">
                ${question.options.map(option => `
                    <div class="quiz-option" data-question="${question.id}" data-value="${option.value}" data-testid="option-${question.id}-${option.value}">
                        <div class="quiz-radio"></div>
                        <div class="quiz-option-content">
                            <pre class="quiz-code">${option.label}</pre>
                        </div>
                    </div>
                `).join('')}
            </div>
        </div>
        <div class="quiz-navigation">
            ${index > 0 ? '<button class="btn btn-secondary" id="quiz-prev" data-testid="button-quiz-prev">Previous</button>' : '<button class="btn btn-secondary" id="skip-quiz" data-testid="button-skip-quiz">Skip Quiz</button>'}
            <button class="btn btn-primary" id="quiz-next" disabled data-testid="button-quiz-next">
                ${index < QUIZ_QUESTIONS.length - 1 ? 'Next' : 'Complete'}
            </button>
        </div>
    `;
}

function setupOnboardingListeners() {
    document.getElementById('start-onboarding')?.addEventListener('click', () => {
        onboardingState.step = 2;
        renderOnboarding();
    });
    
    document.querySelectorAll('.option-card').forEach(card => {
        card.addEventListener('click', function() {
            this.parentElement.querySelectorAll('.option-card').forEach(c => c.classList.remove('selected'));
            this.classList.add('selected');
            
            const value = this.dataset.value;
            const continueBtn = document.querySelector('[id^="continue-"]');
            
            if (this.closest('.onboarding-content').querySelector('[data-value]')) {
                if (continueBtn) continueBtn.disabled = false;
                
                if (value && onboardingState.step === 2) {
                    onboardingState.experienceLevel = value;
                } else if (value && onboardingState.step === 3) {
                    onboardingState.pathway = value;
                }
            }
        });
    });
    
    document.getElementById('continue-experience')?.addEventListener('click', () => {
        onboardingState.step = 3;
        renderOnboarding();
    });
    
    document.getElementById('back-experience')?.addEventListener('click', () => {
        onboardingState.step = 2;
        renderOnboarding();
    });
    
    document.getElementById('continue-pathway')?.addEventListener('click', async () => {
        if (onboardingState.pathway === 'style_quiz') {
            onboardingState.step = 4;
            renderOnboarding();
        } else {
            await completeOnboarding();
        }
    });
    
    document.getElementById('skip-quiz')?.addEventListener('click', async () => {
        await completeOnboarding();
    });
    
    setupQuizListeners();
}

let currentQuizIndex = 0;

function setupQuizListeners() {
    document.querySelectorAll('.quiz-option').forEach(option => {
        option.addEventListener('click', function() {
            this.parentElement.querySelectorAll('.quiz-option').forEach(o => o.classList.remove('selected'));
            this.classList.add('selected');
            
            const questionId = this.dataset.question;
            const value = this.dataset.value;
            onboardingState.quizAnswers[questionId] = value;
            
            document.getElementById('quiz-next').disabled = false;
        });
    });
    
    document.getElementById('quiz-prev')?.addEventListener('click', () => {
        currentQuizIndex--;
        document.getElementById('quiz-content').innerHTML = renderQuizQuestion(currentQuizIndex);
        document.getElementById('current-question').textContent = currentQuizIndex + 1;
        setupQuizListeners();
    });
    
    document.getElementById('quiz-next')?.addEventListener('click', async () => {
        if (currentQuizIndex < QUIZ_QUESTIONS.length - 1) {
            currentQuizIndex++;
            document.getElementById('quiz-content').innerHTML = renderQuizQuestion(currentQuizIndex);
            document.getElementById('current-question').textContent = currentQuizIndex + 1;
            setupQuizListeners();
        } else {
            await submitQuiz();
        }
    });
}

async function submitQuiz() {
    showLoading('Analyzing your preferences...');
    
    try {
        await apiRequest('POST', '/api/style-quiz', {
            answers: onboardingState.quizAnswers
        });
        
        await completeOnboarding();
    } catch (error) {
        hideLoading();
        showToast('Failed to save quiz results', 'error');
        console.error('Quiz submission error:', error);
    }
}

async function completeOnboarding() {
    showLoading('Setting up your workspace...');
    
    try {
        await apiRequest('POST', '/api/profile', {
            experience_level: onboardingState.experienceLevel,
            pathway: onboardingState.pathway
        });
        
        hideLoading();
        showToast('Welcome to CodeMind!', 'success');
        
        await loadDashboard();
    } catch (error) {
        hideLoading();
        showToast('Failed to complete onboarding', 'error');
        console.error('Onboarding completion error:', error);
    }
}

function startOnboarding() {
    onboardingState = {
        step: 1,
        experienceLevel: null,
        pathway: null,
        quizAnswers: {}
    };
    currentQuizIndex = 0;
    
    showPage('onboarding-page');
    renderOnboarding();
}
