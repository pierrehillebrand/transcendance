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

from .serializer import UserSerializer, LoginSerializer, RegisterSerializer, UpdateProfileSerializer
from .models import SocialAccount, EmailVerificationToken, Friend_Request
import requests
from .emails import send_verification_email
#from .providers import PROVIDERS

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

    def get_object(self):
        return self.request.user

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

""" class CookieTokenRefreshView(APIView):
    def post(self, request):
        refresh_token = request.COOKIES.get("refresh_token")
        if not refresh_token:
            return Response(
                {"detail": "No refresh token"},
                status=400
            )
        try:
            refresh = RefreshToken(refresh_token)
            access_token = str(refresh.access_token)
            return Response({"access": access_token})
        except Exception:
            raise InvalidToken("Invalid refresh tooken") """
        
class MeView(APIView):
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser, JSONParser]
    def get(self, request):
        ser = UserSerializer(request.user)
        return Response(ser.data)

class LogoutView(APIView):
    def post(self, request):
        response = Response({"detail": "Logged out"})
        response.delete_cookie("refresh_token")
        return response

""" class UpdateProfileView(APIView):
    serializer_class = UpdateProfileSerializer
    permission_classes = [IsAuthenticated]
    def update_profile(request):
"""

# //PROFILE SYSTEM// #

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
@permission_classes([IsAuthenticated])
def send_friend_request(request, userID):
    from_user = request.user
    to_user = User.objects.get(id=userID)
    if from_user == to_user:
        return HttpResponse('Cannot add yourself')
    friend_request, created = Friend_Request.objects.get_or_create(from_user=from_user, to_user=to_user)
    if created:
        return HttpResponse('Friend request sent')
    else:
        return HttpResponse('Friend request was already sent')

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_friend_requests(request):
    requests = Friend_Request.objects.filter(to_user=request.user).select_related('from_user')
    data = [{'id': req.id, 'from_username': req.from_user.username} for req in requests]
    return Response(data)

@api_view(['POST'])
def accept_friend_request(request, requestID):
    friend_request = Friend_Request.objects.get(id=requestID)
    if friend_request.to_user == request.user:
        friend_request.to_user.friends.add(friend_request.from_user.username) # check this
        friend_request.from_user.friends.add(friend_request.to_user.username) # check this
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