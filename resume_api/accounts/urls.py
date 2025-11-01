from django.urls import path
from .views import signup,login  # import any other views you create

urlpatterns = [
    path('signup/', signup, name='signup'),
    path('login/', login, name='login'),
]