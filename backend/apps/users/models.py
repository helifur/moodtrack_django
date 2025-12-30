from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    bio = models.TextField(blank=True)

    def user_avatar_upload_path(instance, filename):
        # Always save as avatar.jpg in avatars/<user_id>/
        return f"avatars/{instance.id}/avatar.jpg"

    avatar = models.ImageField(upload_to=user_avatar_upload_path, blank=True)

    def __str__(self):
        return self.username

    class Meta:
        verbose_name = "Пользователь"
        verbose_name_plural = "Пользователи"
