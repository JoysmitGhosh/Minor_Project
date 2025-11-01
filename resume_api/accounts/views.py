from django.contrib.auth.hashers import make_password
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework import status
from .models import AppUser
from django.contrib.auth.hashers import check_password
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework.permissions import IsAuthenticated,AllowAny


@api_view(['POST'])
@permission_classes([AllowAny])
def signup(request):
    data = request.data
    email = data.get('email')
    name = data.get('username')
    password = data.get('password')
    role = data.get('role', 'student')  # default to student

    if AppUser.objects.filter(email=email).exists():
        return Response({"error": "Email already exists"}, status=status.HTTP_400_BAD_REQUEST)

    user = AppUser(
        email=email,
        name=name,
        role=role,
        password=make_password(password)  # hash password manually
    )
    user.save()

    return Response({"message": "User registered successfully"}, status=status.HTTP_201_CREATED)


@api_view(['POST'])
@permission_classes([AllowAny])
def login(request):
    data = request.data
    email = data.get('email')
    password = data.get('password')

    try:
        user = AppUser.objects.get(email=email)
        print(user.password)  # see if it starts with something like "pbkdf2_sha256$..."
        print(check_password("your_plain_password", user.password))
        
    except AppUser.DoesNotExist:
        return Response({'error': 'Invalid email or password'}, status=status.HTTP_400_BAD_REQUEST)

    if not check_password(password, user.password):
        return Response({'error': 'Invalid email or password'}, status=status.HTTP_400_BAD_REQUEST)

    # Generate JWT token
    refresh = RefreshToken.for_user(user)
    return Response({
        'message': 'Login successful',
        'email': user.email,
        'name': user.name,
        'role': user.role,
        'refresh': str(refresh),
        'access': str(refresh.access_token)
    }, status=status.HTTP_200_OK)

