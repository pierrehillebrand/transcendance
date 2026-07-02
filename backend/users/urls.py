from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView

from .views import RegisterView, LoginView, LogoutView, MeView, GoogleLogin, Login42, get_profile, get_friendlist, send_friend_request, accept_friend_request, reject_friend_request, get_friend_requests, get_friend_request_status, block_user

urlpatterns = [
    path('auth/register/', RegisterView.as_view()),
    path('auth/login/', LoginView.as_view()),
    path('auth/logout/', LogoutView.as_view()),
    path('auth/refresh/', TokenRefreshView.as_view()),
    path('auth/google/', GoogleLogin.as_view()),
    path('auth/42/', Login42.as_view()),
    
    path('users/me/', MeView.as_view()),
    path('users/<str:username>/', get_profile, name='profile'),
    path('me/friends/', get_friendlist, name='friendlist'),
    path('send_friend_request/<int:userID>/', send_friend_request, name='send friend request'),
    path('accept_friend_request/<int:requestID>/', accept_friend_request, name='accept friend request'),
    path('reject_friend_request/<int:requestID>/', reject_friend_request, name='reject friend request'),
    path('block_user/<int:userID>/', block_user, name='block user'),
    path('friend_requests/', get_friend_requests),
    path('friend_request_status/<int:userID>/', get_friend_request_status),
]