'''from django.db import models

# Create your models here.

class AppUser(models.Model):
    ROLE_CHOICES = [
        ('student', 'Student'),
        ('teacher', 'Teacher'),
    ]

    email = models.EmailField(unique=True)
    name = models.CharField(max_length=100)
    password = models.CharField(max_length=255)  # will store a hashed password
    role = models.CharField(max_length=10, choices=ROLE_CHOICES, default='student')

    def __str__(self):
        return f"{self.name} ({self.role})"'''



from django.db import models
from django.contrib.auth.models import AbstractBaseUser, PermissionsMixin, BaseUserManager
from django.conf import settings




class AppUserManager(BaseUserManager):
    def create_user(self, email, name, role="student", password=None):
        """Create and save a regular user"""
        if not email:
            raise ValueError("Users must have an email address")
        email = self.normalize_email(email)
        user = self.model(email=email, name=name, role=role)
        user.set_password(password)   # hashes password
        user.save(using=self._db)
        return user

    def create_superuser(self, email, name, password=None):
        """Create and save a superuser"""
        user = self.create_user(email=email, name=name, role="teacher", password=password)
        user.is_staff = True
        user.is_superuser = True
        user.save(using=self._db)
        return user


class AppUser(AbstractBaseUser, PermissionsMixin):
    ROLE_CHOICES = [
        ('student', 'Student'),
        ('teacher', 'Teacher'),
    ]

    email = models.EmailField(unique=True)
    name = models.CharField(max_length=100)
    role = models.CharField(max_length=10, choices=ROLE_CHOICES, default="student")

    # ✅ Required fields for Django auth system
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)   # can log into Django Admin
    is_superuser = models.BooleanField(default=False)  # Django superuser

    objects = AppUserManager()

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = ["name"]

    def __str__(self):
        return f"{self.name} ({'Superuser' if self.is_superuser else self.role})"
    


class StudentMarks(models.Model):
    student = models.ForeignKey(
        settings.AUTH_USER_MODEL,  # links to AppUser
        on_delete=models.CASCADE,
        related_name="marks"
    )
    score = models.FloatField()   # the evaluated score (out of 10)
    role = models.CharField(max_length=100)  # role of the test (Python Dev, etc.)
    created_at = models.DateTimeField(auto_now_add=True)  # timestamp

    def __str__(self):
        return f"{self.student.email} - {self.role} - {self.score}"
    


class ExamViolation(models.Model):
    student = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="violations"
    )
    violation_type = models.CharField(max_length=100)  # e.g., "No Face", "Multiple Faces", "Looking Away"
    description = models.TextField(blank=True, null=True)  # extra details
    timestamp = models.DateTimeField(auto_now_add=True)  # when it happened
    exam_role = models.CharField(max_length=100)  # role/test name (Python Dev, Data Analyst, etc.)

    def __str__(self):
        return f"{self.student.email} - {self.violation_type} at {self.timestamp.strftime('%Y-%m-%d %H:%M:%S')}"

