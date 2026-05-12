from django.shortcuts import render

# Create your views here.

#Views return an httpresponse obj of requested page
#or an exception (i.e. http404)
#retrieves data from param, load template and render w/ data

from .models import models

#request = incoming HTTP request
#username = from the URL pattern, username will be extracted
def username(request, username):