import os
import ast
import json
from flask import Blueprint, request, jsonify
from app import token_required
from database import (
    get_user_profile, create_or_update_profile,
    save_code_snippet, get_user_snippets,
    save_ai_interaction
)

api_bp = Blueprint('api', __name__, url_prefix='/api')

@api_bp.route('/profile', methods=['GET'])
@token_required
def get_profile(user_id):
    profile = get_user_profile(user_id)
    
    if not profile:
        return jsonify({
            'experience_level': None,
            'pathway': None,
            'style_preferences': {},
            'coding_stats': {}
        }), 200
    
    return jsonify(profile), 200

@api_bp.route('/profile', methods=['POST', 'PUT'])
@token_required
def update_profile(user_id):
    data = request.json
    
    experience_level = data.get('experience_level')
    pathway = data.get('pathway')
    style_preferences = data.get('style_preferences')
    coding_stats = data.get('coding_stats')
    
    profile = create_or_update_profile(
        user_id,
        experience_level=experience_level,
        pathway=pathway,
        style_preferences=style_preferences,
        coding_stats=coding_stats
    )
    
    return jsonify(profile), 200

@api_bp.route('/style-quiz', methods=['POST'])
@token_required
def submit_style_quiz(user_id):
    data = request.json
    answers = data.get('answers', {})
    
    style_preferences = analyze_style_preferences(answers)
    
    profile = create_or_update_profile(
        user_id,
        style_preferences=style_preferences
    )
    
    return jsonify({
        'success': True,
        'style_preferences': style_preferences,
        'profile': profile
    }), 200

def analyze_style_preferences(answers):
    preferences = {
        'naming_convention': 'snake_case',
        'code_verbosity': 'balanced',
        'documentation_style': 'moderate',
        'error_handling': 'selective',
        'type_hints': 'yes'
    }
    
    q1 = answers.get('q1')
    if q1 == 'camelCase':
        preferences['naming_convention'] = 'camelCase'
    elif q1 == 'snake_case':
        preferences['naming_convention'] = 'snake_case'
    
    q2 = answers.get('q2')
    if q2 == 'concise':
        preferences['code_verbosity'] = 'concise'
    elif q2 == 'explicit':
        preferences['code_verbosity'] = 'explicit'
    
    q3 = answers.get('q3')
    if q3 == 'comprehensive':
        preferences['documentation_style'] = 'comprehensive'
    elif q3 == 'minimal':
        preferences['documentation_style'] = 'minimal'
    elif q3 == 'moderate':
        preferences['documentation_style'] = 'moderate'
    
    q4 = answers.get('q4')
    if q4 == 'everywhere':
        preferences['error_handling'] = 'comprehensive'
    elif q4 == 'selective':
        preferences['error_handling'] = 'selective'
    elif q4 == 'minimal':
        preferences['error_handling'] = 'minimal'
    
    q5 = answers.get('q5')
    if q5 == 'always':
        preferences['type_hints'] = 'always'
    elif q5 == 'sometimes':
        preferences['type_hints'] = 'sometimes'
    elif q5 == 'never':
        preferences['type_hints'] = 'never'
    
    return preferences

@api_bp.route('/snippets', methods=['GET'])
@token_required
def get_snippets(user_id):
    snippets = get_user_snippets(user_id)
    return jsonify(snippets), 200

@api_bp.route('/snippets', methods=['POST'])
@token_required
def create_snippet(user_id):
    data = request.json
    
    title = data.get('title')
    code = data.get('code')
    language = data.get('language', 'python')
    category = data.get('category')
    tags = data.get('tags')
    
    if not title or not code:
        return jsonify({'error': 'Title and code are required'}), 400
    
    snippet_id = save_code_snippet(user_id, title, code, language, category, tags)
    
    return jsonify({
        'success': True,
        'snippet_id': snippet_id
    }), 201

@api_bp.route('/analyze-code', methods=['POST'])
@token_required
def analyze_code(user_id):
    data = request.json
    code = data.get('code', '')
    
    if not code:
        return jsonify({'error': 'Code is required'}), 400
    
    try:
        analysis = analyze_python_code(code)
        
        profile = get_user_profile(user_id)
        current_stats = profile.get('coding_stats', {}) if profile else {}
        
        current_stats['lines_analyzed'] = current_stats.get('lines_analyzed', 0) + analysis['line_count']
        current_stats['functions_written'] = current_stats.get('functions_written', 0) + analysis['function_count']
        current_stats['classes_written'] = current_stats.get('classes_written', 0) + analysis['class_count']
        
        create_or_update_profile(user_id, coding_stats=current_stats)
        
        return jsonify({
            'success': True,
            'analysis': analysis
        }), 200
        
    except SyntaxError as e:
        return jsonify({
            'success': False,
            'error': 'Syntax error in code',
            'details': str(e)
        }), 400
    except Exception as e:
        return jsonify({
            'success': False,
            'error': 'Analysis failed',
            'details': str(e)
        }), 500

def analyze_python_code(code):
    try:
        tree = ast.parse(code)
        
        functions = [node for node in ast.walk(tree) if isinstance(node, ast.FunctionDef)]
        classes = [node for node in ast.walk(tree) if isinstance(node, ast.ClassDef)]
        imports = [node for node in ast.walk(tree) if isinstance(node, (ast.Import, ast.ImportFrom))]
        
        has_docstrings = any(
            ast.get_docstring(node) is not None 
            for node in functions + classes
        )
        
        has_type_hints = any(
            node.returns is not None or any(arg.annotation for arg in node.args.args)
            for node in functions
        )
        
        naming_style = detect_naming_style(functions, classes)
        
        lines = code.split('\n')
        line_count = len([line for line in lines if line.strip()])
        
        return {
            'line_count': line_count,
            'function_count': len(functions),
            'class_count': len(classes),
            'import_count': len(imports),
            'has_docstrings': has_docstrings,
            'has_type_hints': has_type_hints,
            'naming_style': naming_style,
            'complexity': 'simple' if len(functions) < 5 and len(classes) < 2 else 'moderate' if len(functions) < 10 else 'complex'
        }
    except Exception as e:
        raise e

def detect_naming_style(functions, classes):
    names = [node.name for node in functions + classes]
    
    if not names:
        return 'unknown'
    
    snake_case_count = sum(1 for name in names if '_' in name and name.islower())
    camel_case_count = sum(1 for name in names if name[0].islower() and any(c.isupper() for c in name))
    pascal_case_count = sum(1 for name in names if name[0].isupper())
    
    if snake_case_count > camel_case_count and snake_case_count > pascal_case_count:
        return 'snake_case'
    elif camel_case_count > snake_case_count:
        return 'camelCase'
    elif pascal_case_count > 0:
        return 'PascalCase'
    
    return 'mixed'

@api_bp.route('/ai/suggest', methods=['POST'])
@token_required
def ai_suggest(user_id):
    ANTHROPIC_API_KEY = os.environ.get('ANTHROPIC_API_KEY')
    
    if not ANTHROPIC_API_KEY:
        return jsonify({
            'error': 'AI service not configured',
            'suggestion': '# AI suggestions require an Anthropic API key\n# Please set ANTHROPIC_API_KEY environment variable'
        }), 503
    
    data = request.json
    code = data.get('code', '')
    context = data.get('context', '')
    
    try:
        from anthropic import Anthropic
        
        profile = get_user_profile(user_id)
        style_prefs = profile.get('style_preferences', {}) if profile else {}
        experience_level = profile.get('experience_level', 'beginner') if profile else 'beginner'
        
        style_context = f"""
User's coding style preferences:
- Naming convention: {style_prefs.get('naming_convention', 'snake_case')}
- Code verbosity: {style_prefs.get('code_verbosity', 'balanced')}
- Documentation: {style_prefs.get('documentation_style', 'moderate')}
- Error handling: {style_prefs.get('error_handling', 'selective')}
- Type hints: {style_prefs.get('type_hints', 'yes')}
- Experience level: {experience_level}
"""
        
        client = Anthropic(api_key=ANTHROPIC_API_KEY)
        
        prompt = f"""{style_context}

Based on the user's preferences and experience level, provide code suggestions for:

Context: {context if context else 'General code improvement'}

Code:
```python
{code}
```

Provide helpful, personalized suggestions that match their style. Be encouraging and adapt explanations to their experience level."""
        
        message = client.messages.create(
            model="claude-sonnet-4-20250514",
            max_tokens=1024,
            messages=[
                {"role": "user", "content": prompt}
            ]
        )
        
        suggestion = message.content[0].text
        
        save_ai_interaction(user_id, code, suggestion, context)
        
        return jsonify({
            'success': True,
            'suggestion': suggestion
        }), 200
        
    except Exception as e:
        print(f"AI suggestion error: {str(e)}")
        return jsonify({
            'error': 'AI suggestion failed',
            'details': str(e)
        }), 500

def register_api_routes(app):
    app.register_blueprint(api_bp)
