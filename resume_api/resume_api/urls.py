"""
URL configuration for resume_api project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/5.1/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.contrib import admin
from .views import upload_resume,home,get_role,evaluate_answers,get_student_marks,monitor_frame
from django.urls import path, include
from django.views.generic import RedirectView

urlpatterns = [
    path('admin/', admin.site.urls),
    path('',home,name='home'),
    path('upload/',upload_resume,name='resume'),
    path('get_role/',get_role,name='get_role'),
    path('evaluate-answers/', evaluate_answers, name='evaluate_answers'),
    path("student-marks/", get_student_marks, name="student_marks"),
    path("monitor-frame/", monitor_frame, name="monitor_frame"),

    path('accounts/', include('accounts.urls')),

]
