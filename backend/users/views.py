from django.shortcuts import render

# Create your views here.

#Views return an httpresponse obj of requested page
#or an exception (i.e. http404)
#retrieves data from param, load template and render w/ data

from django.http import HttpResponse
from .models import Profile

#request = incoming HTTP request
#username = from the URL pattern, username will be extracted
def username(request, username):
    return HttpResponse("Test http response from views.py")
