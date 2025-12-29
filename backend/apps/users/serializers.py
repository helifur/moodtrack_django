from django.contrib.auth.password_validation import validate_password
from mooddiary import settings
from rest_framework import serializers

from .models import User


class UserSerializer(serializers.ModelSerializer):
    avatar = serializers.SerializerMethodField()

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
        ]
        read_only_fields = ["id"]

    def get_avatar(self, obj):
        if not obj.avatar:
            return None

        host = settings.BACKEND_MEDIA_HOST.rstrip("/")
        return f"{host}{obj.avatar.url}"

    def update(self, instance, validated_data):
        if "avatar" in validated_data:
            if validated_data["avatar"] == "" or validated_data["avatar"] is None:
                if instance.avatar:
                    instance.avatar.delete(save=False)
                validated_data["avatar"] = None
        return super().update(instance, validated_data)


class UserRegistrationSerializer(serializers.ModelSerializer):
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
        if attrs["password"] != attrs["password_repeat"]:
            raise serializers.ValidationError(
                {"password": "Password fields didn't match."}
            )
        return attrs

    def create(self, validated_data):
        validated_data.pop("password_repeat")
        user = User.objects.create_user(**validated_data)
        return user
