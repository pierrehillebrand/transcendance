from django.contrib.auth import authenticate, get_user_model
from rest_framework import status
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.exceptions import InvalidToken
from rest_framework_simplejwt.tokens import RefreshToken
from .serializer import UserSerializer, LoginSerializer, RegisterSerializer, UpdateProfileSerializer
from .models import SocialAccount, EmailVerificationToken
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