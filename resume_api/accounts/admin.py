from django.contrib import admin
from .models import AppUser,StudentMarks,ExamViolation

# Register your models here.

admin.site.register(AppUser)
admin.site.register(StudentMarks)
admin.site.register(ExamViolation)
