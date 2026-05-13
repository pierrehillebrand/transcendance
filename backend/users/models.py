from django.db import models

#importing django built in user system
from django.contrib.auth.models import User

# Create your models here.

class Profile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE)
    display_name = models.CharField(max_length=30)
    bio = models.TextField(max_length=200)
    creation_date = models.DateField(auto_now_add=True)


# user = get_user_model().objects.create_user()

#requirements and fields needed
#avatar, bio, name
#class
