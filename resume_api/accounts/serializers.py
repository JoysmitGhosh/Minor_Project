from rest_framework import serializers
from .models import StudentMarks, ExamViolation

class StudentMarksSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source="student.name", read_only=True)
    student_email = serializers.EmailField(source="student.email", read_only=True)
    violations_count = serializers.SerializerMethodField()

    class Meta:
        model = StudentMarks
        fields = ["id", "student_name", "student_email", "score", "role", "created_at", "violations_count"]

    def get_violations_count(self, obj):
        return ExamViolation.objects.filter(student=obj.student).count()
