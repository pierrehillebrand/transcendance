from rest_framework import serializers

from .models import Profile

#for django built in output
    # data = serializers.serialize("json", Profile.objects.all())


#for Django REST framework output which is easier to use
class ProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = Profile
        fields = ["user", "display_name", "bio", "creation_date"]