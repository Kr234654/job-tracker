from django.urls import include, path
from rest_framework.authtoken.views import obtain_auth_token
from rest_framework.routers import DefaultRouter
from jobs.views import JobViewSet, register

router = DefaultRouter()
router.register("jobs", JobViewSet, basename="job")

urlpatterns = [
    path("api/register/", register),
    path("api/login/", obtain_auth_token),
    path("api/", include(router.urls)),
]
