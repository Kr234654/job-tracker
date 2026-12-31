from django.contrib.auth.models import User
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
from rest_framework import viewsets
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from .models import Job
from .serializers import JobSerializer

@api_view(["POST"])
@permission_classes([AllowAny])
def register(request):
    username = str(request.data.get("username", "")).strip()
    password = str(request.data.get("password", ""))
    if not username or User.objects.filter(username=username).exists():
        return Response({"error": "Username khali hai ya pehle se hai"}, status=400)
    try:
        validate_password(password)
        if len(password) < 8:
            raise ValidationError("Password kam se kam 8 characters ka ho")
    except ValidationError as e:
        return Response({"error": e.messages}, status=400)
    User.objects.create_user(username=username, password=password)
    return Response({"message": "Account ban gaya"}, status=201)

class JobViewSet(viewsets.ModelViewSet):
    serializer_class = JobSerializer

    def get_queryset(self):  # har user ko sirf apni jobs
        return Job.objects.filter(owner=self.request.user).order_by("-created_at")

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)
