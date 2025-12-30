from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated

from .models import MoodEntry
from .serializers import MoodEntrySerializer


class MoodEntryViewSet(viewsets.ModelViewSet):
    """
    ViewSet для модели MoodEntry
    Attributes:
        queryset: QuerySet для модели MoodEntry
        serializer_class: Serializer для модели MoodEntry
        permission_classes: Список разрешений для viewSet
    """

    queryset = MoodEntry.objects.all()
    serializer_class = MoodEntrySerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return MoodEntry.objects.filter(user=self.request.user).order_by("-date", "-id")

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)
