from django.contrib.auth.password_validation import validate_password
from mooddiary import settings
from rest_framework import serializers

from .models import User


def validate_avatar_file(value):
    """Валидация файла аватара"""
    if not value:
        return value

    # Проверка типа файла
    allowed_types = ["image/jpeg", "image/jpg", "image/png", "image/gif", "image/webp"]
    content_type = getattr(value, "content_type", None)
    if content_type and content_type not in allowed_types:
        raise serializers.ValidationError(
            "Please select an image file (JPEG, PNG, GIF, or WebP)."
        )

    # Проверка размера файла (максимум 5MB)
    max_size = 5 * 1024 * 1024  # 5MB in bytes
    file_size = getattr(value, "size", None)
    if file_size and file_size > max_size:
        raise serializers.ValidationError("Image size should be less than 5MB.")

    return value


class UserSerializer(serializers.ModelSerializer):
    """Serializer для модели User"""

    avatar = serializers.ImageField(
        required=False,
        allow_null=True,
        validators=[validate_avatar_file],
        write_only=True,
    )
    avatar_url = serializers.SerializerMethodField(method_name="get_avatar")

    class Meta:
        model = User
        fields = [
            "id",
            "username",
            "email",
            "first_name",
            "last_name",
            "bio",
            "avatar",
            "avatar_url",
        ]
        read_only_fields = ["id", "username"]

    def get_avatar(self, instance):
        """Получение URL аватара"""
        if instance.avatar:
            host = settings.BACKEND_MEDIA_HOST.rstrip("/")
            return f"{host}{instance.avatar.url}"
        return None

    def update(self, instance, validated_data):
        """Обновление данных пользователя"""
        if "avatar" in validated_data:
            avatar_value = validated_data["avatar"]
            # Обработка пустой строки или None для удаления
            if avatar_value == "" or avatar_value is None:
                if instance.avatar:
                    instance.avatar.delete(save=False)
                validated_data["avatar"] = None
        return super().update(instance, validated_data)


class UserRegistrationSerializer(serializers.ModelSerializer):
    """Serializer для регистрации пользователя"""

    password = serializers.CharField(
        write_only=True, required=True, validators=[validate_password]
    )
    password_repeat = serializers.CharField(write_only=True, required=True)

    class Meta:
        model = User
        fields = [
            "username",
            "email",
            "password",
            "password_repeat",
            "first_name",
            "last_name",
        ]

    def validate(self, attrs):
        """Валидация данных пользователя"""
        if attrs["password"] != attrs["password_repeat"]:
            raise serializers.ValidationError({"password": "Пароли не совпадают."})
        return attrs

    def create(self, validated_data):
        """Создание пользователя"""
        validated_data.pop("password_repeat")
        user = User.objects.create_user(**validated_data)
        return user
