from django.urls import path

urlpatterns = [
    path("profile/<slug:username>/", views.username)
]