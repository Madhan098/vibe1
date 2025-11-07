// Dashboard Module

let userProfile = null;
let codeSnippets = [];

async function loadDashboard() {
    showLoading('Loading your dashboard...');
    
    try {
        const [profile, snippets] = await Promise.all([
            apiRequest('GET', '/api/profile'),
            apiRequest('GET', '/api/snippets')
        ]);
        
        userProfile = profile;
        codeSnippets = snippets || [];
        
        renderDashboard();
        hideLoading();
    } catch (error) {
        hideLoading();
        showToast('Failed to load dashboard', 'error');
        console.error('Dashboard load error:', error);
    }
}

function renderDashboard() {
    const container = document.getElementById('dashboard-page');
    const user = getCurrentUser();
    const stats = userProfile?.coding_stats || {};
    
    container.innerHTML = `
        <div class="dashboard">
            <!-- Dashboard Header -->
            <header class="dashboard-header">
                <div class="container">
                    <div class="header-content">
                        <div class="header-left">
                            <h1 class="dashboard-logo">
                                <span class="gradient-text">CodeMind</span>
                            </h1>
                        </div>
                        <div class="header-right">
                            <div class="user-menu">
                                <img src="${user?.profile_picture || ''}" alt="${user?.name || 'User'}" class="user-avatar" onerror="this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22 fill=%22%238B5CF6%22%3E%3Cpath d=%22M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z%22/%3E%3C/svg%3E'">
                                <span class="user-name">${user?.name || 'Developer'}</span>
                                <button class="btn-icon" id="logout-btn" title="Sign out" data-testid="button-logout">
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                                    </svg>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </header>

            <!-- Dashboard Main -->
            <main class="dashboard-main">
                <div class="container">
                    <!-- Stats Cards -->
                    <div class="stats-grid">
                        <div class="stat-card" data-aos="fade-up">
                            <div class="stat-icon">
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                                </svg>
                            </div>
                            <div class="stat-content">
                                <div class="stat-value">${stats.lines_analyzed || 0}</div>
                                <div class="stat-label">Lines Analyzed</div>
                            </div>
                        </div>

                        <div class="stat-card" data-aos="fade-up" data-aos-delay="100">
                            <div class="stat-icon">
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                            </div>
                            <div class="stat-content">
                                <div class="stat-value">${codeSnippets.length}</div>
                                <div class="stat-label">Saved Snippets</div>
                            </div>
                        </div>

                        <div class="stat-card" data-aos="fade-up" data-aos-delay="200">
                            <div class="stat-icon">
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                                </svg>
                            </div>
                            <div class="stat-content">
                                <div class="stat-value">${stats.functions_written || 0}</div>
                                <div class="stat-label">Functions Written</div>
                            </div>
                        </div>

                        <div class="stat-card" data-aos="fade-up" data-aos-delay="300">
                            <div class="stat-icon">
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                                </svg>
                            </div>
                            <div class="stat-content">
                                <div class="stat-value">${userProfile?.experience_level || 'beginner'}</div>
                                <div class="stat-label">Skill Level</div>
                            </div>
                        </div>
                    </div>

                    <!-- Code Editor Section -->
                    <div class="editor-section" data-aos="fade-up" data-aos-delay="400">
                        <div class="editor-header">
                            <div class="editor-tabs">
                                <div class="editor-tab active" data-testid="tab-editor">
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                                    </svg>
                                    Code Editor
                                </div>
                                <div class="editor-tab" data-testid="tab-snippets">
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                                    </svg>
                                    My Snippets (${codeSnippets.length})
                                </div>
                            </div>
                            <div class="editor-actions">
                                <button class="btn btn-secondary btn-sm" id="run-code-btn" data-testid="button-run-code">
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                    Run Code
                                </button>
                                <button class="btn btn-secondary btn-sm" id="save-snippet-btn" data-testid="button-save-snippet">
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
                                    </svg>
                                    Save Snippet
                                </button>
                                <button class="btn btn-primary btn-sm" id="ai-suggest-btn" data-testid="button-ai-suggest">
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                                    </svg>
                                    AI Suggestions
                                </button>
                            </div>
                        </div>

                        <div class="editor-workspace">
                            <div class="editor-panel">
                                <div id="monaco-editor" class="monaco-container"></div>
                            </div>
                            <div class="output-panel">
                                <div class="output-header">
                                    <h3>Output</h3>
                                    <button class="btn-icon" id="clear-output-btn" title="Clear output" data-testid="button-clear-output">
                                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                        </svg>
                                    </button>
                                </div>
                                <div id="code-output" class="code-output"></div>
                            </div>
                        </div>

                        <!-- AI Suggestions Panel (Hidden by default) -->
                        <div id="ai-panel" class="ai-panel hidden">
                            <div class="ai-panel-header">
                                <h3>AI Suggestions</h3>
                                <button class="btn-icon" id="close-ai-panel-btn" data-testid="button-close-ai-panel">
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </div>
                            <div id="ai-suggestions-content" class="ai-suggestions-content">
                                <p class="ai-loading">Getting AI suggestions...</p>
                            </div>
                        </div>
                    </div>

                    <!-- Snippets List (Hidden by default) -->
                    <div id="snippets-list" class="snippets-list hidden">
                        ${renderSnippetsList()}
                    </div>
                </div>
            </main>
        </div>
    `;
    
    setupDashboardListeners();
    initializeMonacoEditor();
    showPage('dashboard-page');
}

function renderSnippetsList() {
    if (codeSnippets.length === 0) {
        return `
            <div class="empty-state">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
                <h3>No snippets yet</h3>
                <p>Save your first code snippet to get started</p>
            </div>
        `;
    }
    
    return `
        <div class="snippets-grid">
            ${codeSnippets.map(snippet => `
                <div class="snippet-card" data-id="${snippet.id}" data-testid="snippet-${snippet.id}">
                    <div class="snippet-header">
                        <h4 class="snippet-title">${escapeHtml(snippet.title)}</h4>
                        <span class="snippet-language">${snippet.language}</span>
                    </div>
                    <div class="snippet-code">
                        <pre><code>${escapeHtml(snippet.code.substring(0, 200))}${snippet.code.length > 200 ? '...' : ''}</code></pre>
                    </div>
                    <div class="snippet-footer">
                        <span class="snippet-date">${formatDate(snippet.created_at)}</span>
                        <button class="btn-icon load-snippet-btn" data-id="${snippet.id}" title="Load snippet" data-testid="button-load-snippet-${snippet.id}">
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                            </svg>
                        </button>
                    </div>
                </div>
            `).join('')}
        </div>
    `;
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function setupDashboardListeners() {
    document.getElementById('logout-btn')?.addEventListener('click', logout);
    
    // Editor tabs
    document.querySelectorAll('.editor-tab').forEach(tab => {
        tab.addEventListener('click', function() {
            document.querySelectorAll('.editor-tab').forEach(t => t.classList.remove('active'));
            this.classList.add('active');
            
            if (this.dataset.testid === 'tab-snippets') {
                document.querySelector('.editor-workspace')?.classList.add('hidden');
                document.getElementById('snippets-list')?.classList.remove('hidden');
            } else {
                document.querySelector('.editor-workspace')?.classList.remove('hidden');
                document.getElementById('snippets-list')?.classList.add('hidden');
            }
        });
    });
    
    // Editor actions
    document.getElementById('run-code-btn')?.addEventListener('click', runCode);
    document.getElementById('save-snippet-btn')?.addEventListener('click', saveSnippet);
    document.getElementById('ai-suggest-btn')?.addEventListener('click', getAISuggestions);
    document.getElementById('clear-output-btn')?.addEventListener('click', clearOutput);
    document.getElementById('close-ai-panel-btn')?.addEventListener('click', () => {
        document.getElementById('ai-panel')?.classList.add('hidden');
    });
    
    // Load snippet buttons
    document.querySelectorAll('.load-snippet-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const snippetId = parseInt(this.dataset.id);
            loadSnippetIntoEditor(snippetId);
        });
    });
}

function loadSnippetIntoEditor(snippetId) {
    const snippet = codeSnippets.find(s => s.id === snippetId);
    if (snippet && window.monacoEditor) {
        window.monacoEditor.setValue(snippet.code);
        
        // Switch to editor tab
        document.querySelector('[data-testid="tab-editor"]')?.click();
        
        showToast(`Loaded "${snippet.title}"`, 'success');
    }
}

async function saveSnippet() {
    if (!window.monacoEditor) return;
    
    const code = window.monacoEditor.getValue().trim();
    if (!code) {
        showToast('Please write some code first', 'warning');
        return;
    }
    
    const title = prompt('Enter a title for this snippet:');
    if (!title) return;
    
    showLoading('Saving snippet...');
    
    try {
        await apiRequest('POST', '/api/snippets', {
            title,
            code,
            language: 'python',
            category: 'general'
        });
        
        await loadDashboard();
        showToast('Snippet saved successfully!', 'success');
    } catch (error) {
        hideLoading();
        showToast('Failed to save snippet', 'error');
        console.error('Save snippet error:', error);
    }
}

async function getAISuggestions() {
    if (!window.monacoEditor) return;
    
    const code = window.monacoEditor.getValue().trim();
    if (!code) {
        showToast('Please write some code first', 'warning');
        return;
    }
    
    const aiPanel = document.getElementById('ai-panel');
    const content = document.getElementById('ai-suggestions-content');
    
    aiPanel.classList.remove('hidden');
    content.innerHTML = '<p class="ai-loading">Getting AI suggestions...</p>';
    
    try {
        const response = await apiRequest('POST', '/api/ai/suggest', {
            code,
            context: 'general improvement'
        });
        
        if (response.suggestion) {
            content.innerHTML = `
                <div class="ai-suggestion">
                    <pre class="ai-suggestion-text">${escapeHtml(response.suggestion)}</pre>
                </div>
            `;
        } else {
            content.innerHTML = '<p class="ai-error">No suggestions available</p>';
        }
    } catch (error) {
        content.innerHTML = `<p class="ai-error">AI suggestions are currently unavailable. Please ensure ANTHROPIC_API_KEY is configured.</p>`;
        console.error('AI suggestion error:', error);
    }
}

function clearOutput() {
    const output = document.getElementById('code-output');
    if (output) output.innerHTML = '';
}
