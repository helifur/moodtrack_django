from rest_framework import serializers

from .models import MoodEntry


class MoodEntrySerializer(serializers.ModelSerializer):
    """Serializer для модели MoodEntry"""

    class Meta:
        model = MoodEntry
        fields = ["id", "mood", "date", "intensity", "notes"]
        read_only_fields = ["id", "date"]

    def create(self, validated_data):
        """Создание записи настроения"""
        validated_data["user"] = self.context["request"].user
        return super().create(validated_data)
