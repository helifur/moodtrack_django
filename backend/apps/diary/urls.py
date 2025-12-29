from django.urls import path

from . import views

app_name = "diary"

# TODO: Add API endpoints for mood entries
urlpatterns = [
    path("", views.main_page, name="main"),
    path("statistics/", views.statistics_page, name="statistics"),
]
