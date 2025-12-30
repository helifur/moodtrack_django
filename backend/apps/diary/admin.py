from django.contrib import admin

from .models import MoodEntry


@admin.register(MoodEntry)
class MoodEntryAdmin(admin.ModelAdmin):
    """
    Admin для модели MoodEntry
    """

    list_display = ("user", "mood", "intensity", "date", "notes_preview")
    list_filter = ("mood", "date", "intensity")
    search_fields = ("user__username", "user__email", "notes")
    readonly_fields = ("date",)
    date_hierarchy = "date"
    ordering = ("-date",)

    fieldsets = (
        ("Основная информация", {"fields": ("user", "mood", "intensity", "date")}),
        ("Дополнительно", {"fields": ("notes",)}),
    )

    def notes_preview(self, obj):
        """Показывает превью заметок в списке"""
        if obj.notes:
            return obj.notes[:50] + "..." if len(obj.notes) > 50 else obj.notes
        return "-"

    notes_preview.short_description = "Заметки"
