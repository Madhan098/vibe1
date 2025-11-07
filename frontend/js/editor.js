// Monaco Editor and Pyodide Integration

let monacoEditor = null;
let pyodide = null;

async function initializeMonacoEditor() {
    const editorContainer = document.getElementById('monaco-editor');
    
    if (!editorContainer) {
        console.error('Monaco editor container not found');
        return;
    }
    
    // Load Monaco Editor
    require.config({ paths: { vs: 'https://cdn.jsdelivr.net/npm/monaco-editor@0.45.0/min/vs' } });
    
    require(['vs/editor/editor.main'], function() {
        monacoEditor = monaco.editor.create(editorContainer, {
            value: `# Welcome to CodeMind! Start coding here...\n\ndef greet(name):\n    """Welcome function"""\n    return f"Hello, {name}! Ready to code?"\n\nprint(greet("Developer"))`,
            language: 'python',
            theme: 'vs-dark',
            fontSize: 14,
            fontFamily: 'JetBrains Mono, monospace',
            minimap: { enabled: true },
            lineNumbers: 'on',
            roundedSelection: true,
            scrollBeyondLastLine: false,
            automaticLayout: true,
            tabSize: 4,
            insertSpaces: true,
            wordWrap: 'on',
            suggestOnTriggerCharacters: true,
            quickSuggestions: true,
            formatOnType: true,
            formatOnPaste: true
        });
        
        // Store globally
        window.monacoEditor = monacoEditor;
        
        // Analyze code on change (debounced)
        monacoEditor.onDidChangeModelContent(debounce(async () => {
            await analyzeCode();
        }, 1000));
    });
    
    // Initialize Pyodide for Python execution
    initializePyodide();
}

async function initializePyodide() {
    if (typeof loadPyodide === 'undefined') {
        console.warn('Pyodide not loaded');
        return;
    }
    
    try {
        pyodide = await loadPyodide({
            indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.24.1/full/'
        });
        console.log('Pyodide initialized');
    } catch (error) {
        console.error('Pyodide initialization error:', error);
    }
}

async function runCode() {
    if (!monacoEditor) {
        showToast('Editor not ready', 'warning');
        return;
    }
    
    const code = monacoEditor.getValue().trim();
    
    if (!code) {
        showToast('Please write some code first', 'warning');
        return;
    }
    
    const outputDiv = document.getElementById('code-output');
    if (!outputDiv) return;
    
    outputDiv.innerHTML = '<div class="output-running">Running code...</div>';
    
    if (!pyodide) {
        outputDiv.innerHTML = '<div class="output-error">Python runtime not ready. Please wait a moment and try again.</div>';
        initializePyodide();
        return;
    }
    
    try {
        // Capture stdout
        let output = '';
        
        pyodide.setStdout({
            batched: (text) => {
                output += text + '\n';
            }
        });
        
        pyodide.setStderr({
            batched: (text) => {
                output += `Error: ${text}\n`;
            }
        });
        
        // Run the code
        await pyodide.runPythonAsync(code);
        
        if (!output) {
            output = 'Code executed successfully (no output)';
        }
        
        outputDiv.innerHTML = `
            <div class="output-success">
                <div class="output-header">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Success
                </div>
                <pre class="output-text">${escapeHtml(output)}</pre>
            </div>
        `;
        
        showToast('Code executed successfully!', 'success');
    } catch (error) {
        outputDiv.innerHTML = `
            <div class="output-error">
                <div class="output-header">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Error
                </div>
                <pre class="output-text">${escapeHtml(error.message || String(error))}</pre>
            </div>
        `;
        
        showToast('Code execution failed', 'error');
    }
}

async function analyzeCode() {
    if (!monacoEditor) return;
    
    const code = monacoEditor.getValue().trim();
    if (!code || code.length < 10) return;
    
    try {
        const response = await apiRequest('POST', '/api/analyze-code', { code });
        
        if (response.success) {
            console.log('Code analysis:', response.analysis);
        }
    } catch (error) {
        console.error('Code analysis error:', error);
    }
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
