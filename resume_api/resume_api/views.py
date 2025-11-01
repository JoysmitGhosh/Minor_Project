from rest_framework.decorators import api_view, permission_classes
from rest_framework import status
from rest_framework.response import Response
from django.shortcuts import render
from django.http import HttpResponse
import pdfplumber
import google.generativeai as genai
from rest_framework import status
import json
import re
from rest_framework.permissions import IsAuthenticated,AllowAny
from accounts.models import AppUser, StudentMarks
from accounts.serializers import StudentMarksSerializer

# Configure your API key
#genai.configure(api_key='AIzaSyDpj2m6g0_-7EMkpWcqpM01Fbj0raAIGDk')  # Replace with your Gemini API key

# Initialize Gemini model
#model = genai.GenerativeModel("models/gemini-pro")

# ✅ Configure Gemini API key
genai.configure(api_key='AIzaSyDpj2m6g0_-7EMkpWcqpM01Fbj0raAIGDk')

# ✅ Correct model name
model = genai.GenerativeModel("models/gemini-1.5-flash")  # Or "models/gemini-1.5-pro"


@api_view(['GET'])
def home(request):
    return Response({"message": "Home page"})


@api_view(['POST'])
@permission_classes([AllowAny])
def upload_resume(request):
    uploaded_file = request.FILES.get('resume')

    if not uploaded_file:
        return Response({'error': 'No file uploaded'}, status=400)

    if not uploaded_file.name.endswith('.pdf'):
        return Response({'error': 'Only PDF files are allowed'}, status=400)

    text = ''
    try:
        with pdfplumber.open(uploaded_file) as pdf:
            for page in pdf.pages:
                page_text = page.extract_text()
                if page_text:
                    text += page_text + '\n'
    except Exception as e:
        return Response({'error': f'Failed to process PDF: {str(e)}'}, status=500)

    if not text.strip():
        return Response({'error': 'No extractable text found in the PDF'}, status=400)

    # ✅ Ask Gemini to generate relevant job roles
    try:
        prompt = f"""
        You are an expert career advisor.
        Based on the resume below, identify the **most relevant job roles** 
        the candidate is suitable for. 

        - Suggest at least 2 roles, maximum 5.
        - Use simple, professional role titles (e.g., "Data Analyst", "Software Engineer", "Project Manager").
        - Output must be in **pure JSON** format like:
        {{"roles": ["Role1", "Role2", "Role3"]}}

        Resume:
        {text}
        """

        response = model.generate_content(prompt)
        reply = response.text.strip()

        # Remove markdown if present
        reply_clean = re.sub(r"^```(?:json)?|```$", "", reply, flags=re.MULTILINE).strip()

        try:
            analysis = json.loads(reply_clean)
        except json.JSONDecodeError:
            analysis = {"raw_response": reply}  # fallback if JSON parsing fails

    except Exception as e:
        return Response({'error': f'Failed to analyze resume: {str(e)}'}, status=500)

    return Response({
    'filename': uploaded_file.name,
    'resume_text': text[:1000] + "...",
    'suggested_roles': analysis.get("roles", [])
})



@api_view(['POST'])
@permission_classes([AllowAny])
def get_role(request):
    selected_role = request.data.get('selected_role')
    print("Headers:", request.headers)

    if not selected_role:
        return Response({'error': 'No role provided'}, status=status.HTTP_400_BAD_REQUEST)

    try:
        prompt = f"""
You are an expert interviewer for a "{selected_role}".Based on the most relevant skills, generate a JSON object with a "questions" key.
The value must be an array of  5 foundational screening questions. Each question should be a single, direct sentence.
Example: {{"questions": ["What is the purpose of a constructor in a class?", "Explain what a foreign key is in a SQL database."]}}
Output ONLY the raw JSON object.
"""


        response = model.generate_content(prompt)
        reply = response.text

        # Extract individual questions
        json_string = re.sub(r"^```(?:json)?|```$", "", reply.strip(), flags=re.MULTILINE).strip()

        try:
            parsed = json.loads(json_string)
            questions = parsed.get("questions", [])
        except json.JSONDecodeError:
            return Response({'error': 'Could not parse questions from model response.'}, status=500)

        return Response({'role': selected_role, 'questions': questions}, status=status.HTTP_200_OK)

    except Exception as e:
        return Response({'error': f'Failed to generate questions: {str(e)}'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)



@api_view(['POST'])
@permission_classes([AllowAny])
def evaluate_answers(request):
    email = request.data.get("email")
    role = request.data.get("role")
    responses = request.data.get("responses")

    if not role or not responses:
        return Response({'error': 'Role and responses are required.'}, status=400)

    evaluation_prompt = f"""
You are an expert interviewer for the role of "{role}".
You will be given 5 screening questions and the candidate's answers.
Evaluate the overall performance and give only a score out of 10. Each answer has 2 marks.If marks can't be determined give 0.

Output ONLY the raw number (like 7 or 8.5), nothing else.
Here are the questions and answers:
"""

    for i, qa in enumerate(responses, 1):
        q = qa.get("question", "")
        a = qa.get("answer", "")
        evaluation_prompt += f"\nQ{i}: {q}\nA{i}: {a}\n"

    try:
        response = model.generate_content(evaluation_prompt)
        score = response.text.strip()

        # Optional: convert to float for validation
        score = float(score)

        try:
            student = AppUser.objects.get(email=email, role="student")
            StudentMarks.objects.create(student=student, score=score, role=role)
        except AppUser.DoesNotExist:
            return Response({'error': 'Student with this email does not exist.'}, status=404)

        return Response({'score': score}, status=200)
    except Exception as e:
        return Response({'error': f'Failed to evaluate answers: {str(e)}'}, status=500)
    

@api_view(['GET'])
@permission_classes([AllowAny])  # only teachers should access
def get_student_marks(request):
    if request.user.role != "teacher":
        return Response({"error": "Only teachers can view this."}, status=403)

    marks = StudentMarks.objects.all().order_by('-created_at')
    serializer = StudentMarksSerializer(marks, many=True)
    return Response(serializer.data)





# This View is to get the frames from the frontend and analyze it and store violation types in the model.

import cv2
import numpy as np
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from django.core.files.base import ContentFile
from accounts.models import AppUser
from accounts.models import ExamViolation
import base64
import datetime

# Load Haar cascade once
face_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')

@api_view(['POST'])
@permission_classes([AllowAny])
def monitor_frame(request):
    email = request.data.get("email")
    frame_file = request.FILES.get("frame")

    if not email or not frame_file:
        return Response({"error": "Email and frame are required"}, status=400)

    try:
        student = AppUser.objects.get(email=email, role="student")
    except AppUser.DoesNotExist:
        return Response({"error": "Student not found"}, status=404)

    # Read image from uploaded file
    file_bytes = np.frombuffer(frame_file.read(), np.uint8)
    frame = cv2.imdecode(file_bytes, cv2.IMREAD_COLOR)

    if frame is None:
        return Response({"error": "Invalid frame"}, status=400)

    # Convert to grayscale for face detection
    gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
    faces = face_cascade.detectMultiScale(gray, scaleFactor=1.1, minNeighbors=5)

    violation_type = None
    if len(faces) == 0:
        violation_type = "No face detected"
    elif len(faces) > 1:
        violation_type = "Multiple faces detected"

    if violation_type:
        # Save violation log
        log = ExamViolation(student=student, violation_type=violation_type)
        log.save()

    return Response({"message": "Frame processed", "faces_detected": len(faces)})
