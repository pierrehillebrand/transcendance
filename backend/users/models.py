from django.db import models
from django.contrib.auth.models import AbstractUser
import uuid
from django.utils import timezone

class User(AbstractUser):
    email = models.EmailField(unique=True)
    email_verified = models.BooleanField(default=False)
    display_name = models.CharField(max_length=50, blank=True)
    bio = models.TextField(max_length=200, blank=True)
    avatar = models.ImageField(upload_to='images_avatar/', null=True, blank=True)
    #last_activity = models.DateTimeField(null=True, blank=True)
    friends = models.ManyToManyField("self", blank=True, symmetrical=True)
    REQUIRED_FIELDS = ["email"]
    @property
    def avatar_url(self):
        if self.avatar:
            return self.avatar.url
        return '/static/avatars/default.png'
    def __str__(self):
        return self.username

class Friend_Request(models.Model):
    from_user = models.ForeignKey(
        User, related_name='from_user', on_delete=models.CASCADE)
    to_user = models.ForeignKey(
        User, related_name='to_user', on_delete=models.CASCADE)

class SocialAccount(models.Model):
    PROVIDERS = (
        ("google", "Google"),
        ("github", "GitHub"),
    )
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='social_account')
    provider = models.CharField(max_length=20, choices=PROVIDERS)
    provider_uid = models.CharField(max_length=255)
    extra_data = models.JSONField(default=dict, blank=True)

    class Meta:
        unique_together = ("provider", "provider_uid")


class EmailVerificationToken(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='email_tokens')
    token = models.UUIDField(default=uuid.uuid4, unique=True, editable=False)
    created_at = models.DateTimeField(default=timezone.now)
    is_used = models.BooleanField(default=False)    friends = models.ManyToManyField("User", blank=True)

class Friend_Request(models.Model):
    from_user = models.ForeignKey(
        User, related_name='from_user', on_delete=models.CASCADE)
    to_user = models.ForeignKey(
        User, related_name='to_user', on_delete=models.CASCADE)