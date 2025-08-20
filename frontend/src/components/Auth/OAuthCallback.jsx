import React, { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const OAuthCallback = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { setAuthData } = useAuth();

  useEffect(() => {
    const handleCallback = () => {
      // Parse the hash fragment
      const hash = location.hash.substring(1); // Remove the leading #
      const params = new URLSearchParams(hash);
      
      if (params.get('error')) {
        // Handle error
        const errorMessage = params.get('message') || 'Authentication failed';
        console.error('OAuth error:', errorMessage);
        navigate('/?error=' + encodeURIComponent(errorMessage));
        return;
      }

      // Extract token and user data
      const token = params.get('token');
      const refreshToken = params.get('refresh_token');
      const userStr = params.get('user');
      const redirectPath = params.get('redirectPath') || '/user/dashboard';

      if (token && userStr) {
        try {
          const user = JSON.parse(decodeURIComponent(userStr));
          
          // Store auth data
          localStorage.setItem('token', token);
          if (refreshToken) {
            localStorage.setItem('refreshToken', refreshToken);
          }
          localStorage.setItem('user', JSON.stringify(user));
          
          // Update auth context
          setAuthData({
            token,
            refreshToken,
            user,
            isAuthenticated: true
          });

          // Redirect to dashboard or specified path
          navigate(redirectPath);
        } catch (error) {
          console.error('Error parsing user data:', error);
          navigate('/?error=invalid_response');
        }
      } else {
        navigate('/?error=missing_credentials');
      }
    };

    handleCallback();
  }, [location, navigate, setAuthData]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
        <p className="mt-4 text-gray-600">Completing authentication...</p>
      </div>
    </div>
  );
};

export default OAuthCallback;