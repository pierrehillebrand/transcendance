from django.core.mail import send_mail
from django.conf import settings

def send_verification_email(email: str, token: str):
    verify_url = f"{settings.HOST}/api/auth/verify-email/?token={token}"
    subject = "Verify your email"
    body = f"Hello! Please click the link below to verify your email:\n\n{verify_url}\n\nIf you didnt register to this service please ignore this email."
    send_mail(subject, body, settings.DEFAULT_FROM_EMAIL, [email], fail_silently=True)
