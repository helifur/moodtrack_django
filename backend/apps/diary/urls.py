from django.urls import include, path
from rest_framework.routers import DefaultRouter

from . import views

app_name = "diary"

# API router
router = DefaultRouter()
router.register(r"entries", views.MoodEntryViewSet, basename="moodentry")

urlpatterns = [
    # API endpoints
    path("", include(router.urls)),
]
