from django.core.management.base import BaseCommand
from accounts.models import AppUser


# Create Teacher
# python manage.py create_teacher teacher@example.com "Mr. Smith" mypassword123


class Command(BaseCommand):
    help = "Create a teacher user"

    def add_arguments(self, parser):
        parser.add_argument("email", type=str, help="Email of the teacher")
        parser.add_argument("name", type=str, help="Name of the teacher")
        parser.add_argument("password", type=str, help="Password of the teacher")

    def handle(self, *args, **kwargs):
        email = kwargs["email"]
        name = kwargs["name"]
        password = kwargs["password"]

        if AppUser.objects.filter(email=email).exists():
            self.stdout.write(self.style.ERROR("User with this email already exists"))
            return

        teacher = AppUser.objects.create_user(
            email=email,
            name=name,
            role="teacher",
            password=password
        )

        self.stdout.write(self.style.SUCCESS(f"✅ Teacher created: {teacher.email}"))
