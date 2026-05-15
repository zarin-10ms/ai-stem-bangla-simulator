from django.urls import path
from . import views

urlpatterns = [
    path("", views.index, name="index"),
    path("api/generate/", views.generate_simulation, name="generate_simulation"),
]
