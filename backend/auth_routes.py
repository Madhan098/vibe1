import os
import json
from flask import Blueprint, request, jsonify, make_response
from google.oauth2 import id_token
from google.auth.transport import requests as google_requests
import requests
from database import create_user, get_user_by_google_id, get_user_by_email, update_last_login
from app import create_token, limiter

auth_bp = Blueprint('auth', __name__, url_prefix='/api/auth')

GOOGLE_CLIENT_ID = os.environ.get('GOOGLE_CLIENT_ID')
GOOGLE_CLIENT_SECRET = os.environ.get('GOOGLE_CLIENT_SECRET')
GOOGLE_REDIRECT_URI = os.environ.get('GOOGLE_REDIRECT_URI', 'http://localhost:5000/api/auth/google/callback')

@auth_bp.route('/google/url', methods=['GET'])
def google_auth_url():
    if not GOOGLE_CLIENT_ID:
        return jsonify({'error': 'Google OAuth not configured'}), 500
    
    auth_url = (
        f"https://accounts.google.com/o/oauth2/v2/auth?"
        f"client_id={GOOGLE_CLIENT_ID}&"
        f"redirect_uri={GOOGLE_REDIRECT_URI}&"
        f"response_type=code&"
        f"scope=openid%20email%20profile&"
        f"access_type=offline"
    )
    
    return jsonify({'url': auth_url}), 200

@auth_bp.route('/google/callback', methods=['GET', 'POST'])
@limiter.limit("10 per minute")
def google_callback():
    code = request.args.get('code') or request.json.get('code') if request.is_json else None
    
    if not code:
        return jsonify({'error': 'Authorization code missing'}), 400
    
    if not GOOGLE_CLIENT_ID or not GOOGLE_CLIENT_SECRET:
        return jsonify({'error': 'Google OAuth not configured'}), 500
    
    try:
        token_url = "https://oauth2.googleapis.com/token"
        token_data = {
            'code': code,
            'client_id': GOOGLE_CLIENT_ID,
            'client_secret': GOOGLE_CLIENT_SECRET,
            'redirect_uri': GOOGLE_REDIRECT_URI,
            'grant_type': 'authorization_code',
        }
        
        token_response = requests.post(token_url, data=token_data)
        token_response.raise_for_status()
        tokens = token_response.json()
        
        id_token_jwt = tokens.get('id_token')
        
        idinfo = id_token.verify_oauth2_token(
            id_token_jwt, 
            google_requests.Request(), 
            GOOGLE_CLIENT_ID
        )
        
        google_id = idinfo.get('sub')
        email = idinfo.get('email')
        name = idinfo.get('name')
        picture = idinfo.get('picture')
        
        user = get_user_by_google_id(google_id)
        
        if not user:
            user = create_user(google_id, email, name, picture)
        else:
            update_last_login(user['id'])
        
        auth_token = create_token(user['id'])
        
        response = make_response(jsonify({
            'success': True,
            'user': {
                'id': user['id'],
                'email': user['email'],
                'name': user['name'],
                'profile_picture': user['profile_picture']
            },
            'token': auth_token
        }))
        
        response.set_cookie(
            'auth_token',
            auth_token,
            max_age=30*24*60*60,
            httponly=True,
            secure=False,
            samesite='Lax'
        )
        
        return response, 200
        
    except Exception as e:
        print(f"Error during Google OAuth: {str(e)}")
        return jsonify({'error': 'Authentication failed', 'details': str(e)}), 500

@auth_bp.route('/verify', methods=['GET'])
def verify_auth():
    token = request.headers.get('Authorization')
    
    if not token:
        token = request.cookies.get('auth_token')
    
    if token and token.startswith('Bearer '):
        token = token[7:]
    
    if not token:
        return jsonify({'authenticated': False}), 401
    
    from app import verify_token
    user_id = verify_token(token)
    
    if not user_id:
        return jsonify({'authenticated': False}), 401
    
    from database import get_user_by_id
    user = get_user_by_id(user_id)
    
    if not user:
        return jsonify({'authenticated': False}), 401
    
    return jsonify({
        'authenticated': True,
        'user': {
            'id': user['id'],
            'email': user['email'],
            'name': user['name'],
            'profile_picture': user['profile_picture']
        }
    }), 200

@auth_bp.route('/logout', methods=['POST'])
def logout():
    response = make_response(jsonify({'success': True, 'message': 'Logged out successfully'}))
    response.set_cookie('auth_token', '', max_age=0)
    return response, 200

def register_auth_routes(app):
    app.register_blueprint(auth_bp)
