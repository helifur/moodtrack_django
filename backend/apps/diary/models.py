from apps.users.models import User
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models


class MoodEntry(models.Model):
    """
    Модель для записи настроения
    Attributes:
        mood: Выбор настроения
        user: ForeignKey к модели User
        date: Дата записи
        intensity: Интенсивность настроения
        notes: Заметки
    """

    HAPPY = "happy"
    CALM = "calm"
    SAD = "sad"
    ANGRY = "angry"
    TIRED = "tired"

    MOOD_CHOICES = [
        (HAPPY, "Счастливый"),
        (CALM, "Спокойный"),
        (SAD, "Грустный"),
        (ANGRY, "Злой"),
        (TIRED, "Усталый"),
    ]

    mood = models.CharField(
        max_length=255, choices=MOOD_CHOICES, default=CALM, verbose_name="Mood"
    )

    user = models.ForeignKey(User, on_delete=models.CASCADE, verbose_name="User")
    date = models.DateField(auto_now_add=True, verbose_name="Date")
    intensity = models.IntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(10)],
        verbose_name="Intensity",
    )
    notes = models.TextField(blank=True, verbose_name="Notes")

    class Meta:
        verbose_name = "Запись настроения"
        verbose_name_plural = "Записи настроений"
        ordering = ["-date"]

    def __str__(self):
        return f"{self.mood} - {self.date}"
