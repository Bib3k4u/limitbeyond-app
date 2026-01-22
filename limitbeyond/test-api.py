#!/usr/bin/env python3
"""
Python script to test the User Authentication API
Make sure the Spring Boot application is running before executing this script
"""

import requests
import json
import sys

BASE_URL = "http://localhost:8080/api/auth"

def print_test(test_name):
    print(f"\n{'='*50}")
    print(f"Test: {test_name}")
    print('='*50)

def print_success(message):
    print(f"✓ {message}")

def print_error(message):
    print(f"✗ {message}")

def test_signup():
    print_test("User Signup")
    data = {
        "email": "test@example.com",
        "password": "password123"
    }
    try:
        response = requests.post(f"{BASE_URL}/signup", json=data)
        if response.status_code == 201:
            user_data = response.json()
            print_success("Signup successful!")
            print(f"  User ID: {user_data.get('userId')}")
            print(f"  Email: {user_data.get('email')}")
            return True
        else:
            print_error(f"Signup failed: {response.status_code}")
            print(f"  Response: {response.text}")
            return False
    except Exception as e:
        print_error(f"Signup failed: {str(e)}")
        return False

def test_login():
    print_test("User Login")
    data = {
        "email": "test@example.com",
        "password": "password123"
    }
    try:
        response = requests.post(f"{BASE_URL}/login", json=data)
        if response.status_code == 200:
            login_data = response.json()
            token = login_data.get('token')
            print_success("Login successful!")
            print(f"  Token: {token[:50]}...")
            print(f"  Token Type: {login_data.get('tokenType')}")
            print(f"  User Email: {login_data.get('user', {}).get('email')}")
            return token
        else:
            print_error(f"Login failed: {response.status_code}")
            print(f"  Response: {response.text}")
            return None
    except Exception as e:
        print_error(f"Login failed: {str(e)}")
        return None

def test_get_current_user(token):
    print_test("Get Current User")
    headers = {"Authorization": f"Bearer {token}"}
    try:
        response = requests.get(f"{BASE_URL}/me", headers=headers)
        if response.status_code == 200:
            user_data = response.json()
            print_success("Get current user successful!")
            print(f"  User ID: {user_data.get('userId')}")
            print(f"  Email: {user_data.get('email')}")
            print(f"  Username: {user_data.get('username') or 'null'}")
            print(f"  Contact: {user_data.get('contact') or 'null'}")
            print(f"  Weight: {user_data.get('weight') or 'null'}")
            print(f"  Height: {user_data.get('height') or 'null'}")
            return True
        else:
            print_error(f"Get current user failed: {response.status_code}")
            print(f"  Response: {response.text}")
            return False
    except Exception as e:
        print_error(f"Get current user failed: {str(e)}")
        return False

def test_update_profile(token):
    print_test("Update Profile")
    headers = {"Authorization": f"Bearer {token}"}
    data = {
        "username": "testuser",
        "contact": "1234567890",
        "weight": 75.5,
        "height": 180.0
    }
    try:
        response = requests.put(f"{BASE_URL}/profile", json=data, headers=headers)
        if response.status_code == 200:
            user_data = response.json()
            print_success("Profile update successful!")
            print(f"  Username: {user_data.get('username')}")
            print(f"  Contact: {user_data.get('contact')}")
            print(f"  Weight: {user_data.get('weight')}")
            print(f"  Height: {user_data.get('height')}")
            return True
        else:
            print_error(f"Profile update failed: {response.status_code}")
            print(f"  Response: {response.text}")
            return False
    except Exception as e:
        print_error(f"Profile update failed: {str(e)}")
        return False

def test_change_password(token):
    print_test("Change Password")
    headers = {"Authorization": f"Bearer {token}"}
    data = {
        "currentPassword": "password123",
        "newPassword": "newpassword123"
    }
    try:
        response = requests.put(f"{BASE_URL}/change-password", json=data, headers=headers)
        if response.status_code == 200:
            result = response.json()
            print_success("Password change successful!")
            print(f"  Message: {result.get('message')}")
            return True
        else:
            print_error(f"Password change failed: {response.status_code}")
            print(f"  Response: {response.text}")
            return False
    except Exception as e:
        print_error(f"Password change failed: {str(e)}")
        return False

def test_login_new_password():
    print_test("Login with New Password")
    data = {
        "email": "test@example.com",
        "password": "newpassword123"
    }
    try:
        response = requests.post(f"{BASE_URL}/login", json=data)
        if response.status_code == 200:
            login_data = response.json()
            token = login_data.get('token')
            print_success("Login with new password successful!")
            print(f"  New token received: {token is not None}")
            return token
        else:
            print_error(f"Login with new password failed: {response.status_code}")
            print(f"  Response: {response.text}")
            return None
    except Exception as e:
        print_error(f"Login with new password failed: {str(e)}")
        return None

def test_cors():
    print_test("Test CORS Configuration")
    headers = {"Origin": "http://localhost:3000"}
    try:
        response = requests.options(f"{BASE_URL}/me", headers=headers)
        cors_headers = {
            'Access-Control-Allow-Origin': response.headers.get('Access-Control-Allow-Origin'),
            'Access-Control-Allow-Methods': response.headers.get('Access-Control-Allow-Methods'),
            'Access-Control-Allow-Headers': response.headers.get('Access-Control-Allow-Headers')
        }
        if any(cors_headers.values()):
            print_success("CORS preflight successful!")
            for key, value in cors_headers.items():
                if value:
                    print(f"  {key}: {value}")
            return True
        else:
            print_error("CORS headers not found")
            return False
    except Exception as e:
        print_error(f"CORS test failed: {str(e)}")
        return False

def test_invalid_token():
    print_test("Test Invalid Token")
    headers = {"Authorization": "Bearer invalid_token_here"}
    try:
        response = requests.get(f"{BASE_URL}/me", headers=headers)
        if response.status_code in [401, 403]:
            print_success("Invalid token correctly rejected!")
            return True
        else:
            print_error(f"Should have failed with invalid token: {response.status_code}")
            return False
    except Exception as e:
        print_error(f"Invalid token test failed: {str(e)}")
        return False

def test_duplicate_email():
    print_test("Test Duplicate Email Signup")
    data = {
        "email": "test@example.com",
        "password": "password123"
    }
    try:
        response = requests.post(f"{BASE_URL}/signup", json=data)
        if response.status_code == 400:
            print_success("Duplicate email correctly rejected!")
            return True
        else:
            print_error(f"Should have failed with duplicate email: {response.status_code}")
            return False
    except Exception as e:
        print_error(f"Duplicate email test failed: {str(e)}")
        return False

def main():
    print("\n" + "="*50)
    print("Testing User Authentication API")
    print("="*50)
    
    # Test 1: Signup
    if not test_signup():
        print("\n⚠ Signup failed. Some tests may not work correctly.")
        sys.exit(1)
    
    # Test 2: Login
    token = test_login()
    if not token:
        print("\n⚠ Login failed. Cannot continue with authenticated tests.")
        sys.exit(1)
    
    # Test 3: Get Current User
    test_get_current_user(token)
    
    # Test 4: Update Profile
    test_update_profile(token)
    
    # Test 5: Change Password
    test_change_password(token)
    
    # Test 6: Login with new password
    new_token = test_login_new_password()
    
    # Test 7: CORS
    test_cors()
    
    # Test 8: Invalid token
    test_invalid_token()
    
    # Test 9: Duplicate email
    test_duplicate_email()
    
    print("\n" + "="*50)
    print("All tests completed!")
    print("="*50 + "\n")

if __name__ == "__main__":
    main()
