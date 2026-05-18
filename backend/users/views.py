from django.contrib.auth import authenticate, get_user_model
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.exceptions import InvalidToken
from rest_framework_simplejwt.tokens import RefreshToken
from .serializer import UserSerializer, LoginSerializer, RegisterSerializer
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
        return Response(
                UserSerializer(user).data,
            status=status.HTTP_201_CREATED,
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
            'user':{'id': user.id, 'username':user.username, 'email':user.email, 'email_verified': user.email_verified}
        })

class CookieTokenRefreshView(APIView):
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
            raise InvalidToken("Invalid refresh tooken")
        
class MeView(APIView):
    permission_classes = [IsAuthenticated]
    def get(self, request):
        ser = UserSerializer(request.user)
        return Response(ser.data)

class LogoutView(APIView):
    def post(self, request):
        response = Response({"detail": "Logged out"})
        response.delete_cookie("refresh_token")
        return response

""" class SocialAuthView(APIView):
    permission_classes = [AllowAny]
    @transaction.atomic
    def post(self, request, provider):
        if provider not in PROVIDERS:
            return Response({"detail": "Unsupported provider"}, status=400)
        serializer = SocialAuthSerializer(data={**request.data, 'provider': provider})
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        code = data.get('code')

        Provider = PROVIDERS[provider]
        if code and not access_token:
            try:
                if provider == 'google':
                    payload = {
                        'code': code,
                        'client_id': self.settings.GOOGLE_CLIENT_ID,
                        'client_secret': self.settings.GOOGLE_CLIENT_SECRET,
                        'redirect_uri': self.settings.OAUTH_REDIRECT_URI,
                        'grant_type': 'authorization_code',
                    }
                    r = request.post('https://oauth2.googleapis.com/token', data=payload)
                    r.raise_for_status(); tok = r.json()
                    access_token = tok.get('access_token'); id_token = tok.get('id_token')
            except requests.RequestException as e:
                return Response({'detail': 'Code exchange failed', 'error': str(e)}, status=400)
        try:
            if provider == 'google' and id_token:
                uid, profile = Provider.fetch_user(id_token=id_token)
            else:
                uid, ptofile = Provider.fetch_user(access_token=access_token)
        except Exception as e:
            return Response({'detail': 'Failed to fetch user from provider', 'error': str(e)}, status=400)
        email = profile.get('email')
        name = profile.get('name') or ''  """