from django.contrib.auth import authenticate, get_user_model
from django.contrib.auth.decorators import login_required
from django.http import HttpResponse
from rest_framework import generics, status
from rest_framework import status
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.exceptions import InvalidToken
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework.decorators import api_view, renderer_classes, permission_classes
from rest_framework.renderers import JSONRenderer, TemplateHTMLRenderer
from rest_framework_simplejwt.exceptions import TokenError
from allauth.socialaccount.providers.google.views import GoogleOAuth2Adapter
from allauth.socialaccount.providers.oauth2.client import OAuth2Client
from dj_rest_auth.registration.views import SocialLoginView
from .serializer import UserSerializer, LoginSerializer, RegisterSerializer, UpdateProfileSerializer
from .models import Friend_Request
import requests
#from .providers import PROVIDERS
from .adapters import *

User = get_user_model()
class RegisterView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        ser = RegisterSerializer(data=request.data)
        ser.is_valid(raise_exception=True)
        user = ser.save()
        refresh = RefreshToken.for_user(user)
        return Response(
            {
            'user': UserSerializer(user, context={"request": request}).data,
            'access':str(refresh.access_token),
            'refresh':str(refresh),
            },
            status=status.HTTP_201_CREATED
            )

class LoginView(APIView):
    permission_classes = [AllowAny]
    def post(self, request):
        ser = LoginSerializer(data=request.data)
        ser.is_valid(raise_exception=True)
        user = ser.validated_data['user']
        refresh = RefreshToken.for_user(user)
        return Response({
            'access':str(refresh.access_token),
            'refresh':str(refresh),
            'user': UserSerializer(user, context={"request": request}).data,
        })
 
#generics:(benef) permet de regrouper voir son profile et le modifer en 1 fct
class MeView(generics.RetrieveUpdateAPIView):
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser, JSONParser]
    def get_object(self):
        return self.request.user

class LogoutView(APIView):
    permission_classes = [IsAuthenticated]
    def post(self, request):
        try:
            refresh_token = request.data["refresh"]
            token = RefreshToken(refresh_token)
            token.blacklist()
            return Response(
                {"detail": "Logout successful"},
                status=status.HTTP_205_RESET_CONTENT
            )
        except TokenError:
            return Response(
                {"error": "Invalid token"},
                status=status.HTTP_400_BAD_REQUEST
            )

# //PROFILE SYSTEM//#

@api_view(('GET',))
@permission_classes([AllowAny]) #to remove
def get_profile(request, username):
    user = User.objects.get(username=username)
    serializer = UserSerializer(user)
    return Response(serializer.data)

@api_view(('GET',))
@permission_classes([AllowAny]) #to remove
def get_friendlist(request):
    friends = request.user.friends.all()
    serializer = UserSerializer(friends, many=True)
    return Response(serializer.data)

# //FRIEND SYSTEM// #

@api_view(['POST'])
def send_friend_request(request, userID):
    from_user = request.user
    to_user = User.objects.get(id=userID)
    friend_request, created = Friend_Request.objects.get_or_create(from_user=from_user, to_user=to_user)
    if created:
        return HttpResponse('friend request sent')
    else:
        return HttpResponse('friend request was already sent')

@api_view(['POST'])
def accept_friend_request(request, requestID):
    friend_request = Friend_Request.objects.get(id=requestID)
    if friend_request.to_user == request.user:
        friend_request.to_user.friends.add(friend_request.from_user)
        friend_request.from_user.friends.add(friend_request.to_user)
        friend_request.delete()
        return HttpResponse ('friend request accepted')
    else:
        friend_request.delete() #necessary??
        return HttpResponse('friend request rejected')

@api_view(['POST'])
def delete_friend(request, userID):
    to_remove = User.objects.get(id=userID)
    requester = request.user
    requester.friends.remove(to_remove)
    to_remove.friends.remove(requester)
    return HttpResponse('friend removed')
#verifier si l'utilisateur existe et s'il est dans la liste, pareil pour accept friend request et send

#need to add a reject request


class GoogleLogin(SocialLoginView):    
    adapter_class = GoogleOAuth2Adapter
    callback_url = 'http://localhost:5173/auth/google/callback'
    client_class = OAuth2Client

class Login42(SocialLoginView):
    adapter_class = FortyTwoOAuth2Adapter
    callback_url = 'http://localhost:5173/auth/42/callback'
    client_class = OAuth2Client