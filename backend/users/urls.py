from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView

from .views import RegisterView, LoginView, MeView, get_profile, get_friendlist, send_friend_request, accept_friend_request, get_friend_requests

urlpatterns = [
    path('auth/register/', RegisterView.as_view()),
    path('auth/login/', LoginView.as_view()),
    path('auth/refresh/', TokenRefreshView.as_view()),
    
    path('me/', MeView.as_view()),
    path('me/friends/', get_friendlist, name='friendlist'),
    path('send_friend_request/<int:userID>/', send_friend_request, name='send friend request'),
    path('accept_friend_request/<int:requestID>/', accept_friend_request, name='accept friend request'),
    path('friend_requests/', get_friend_requests),
    path('<str:username>/', get_profile, name='profile'),
]