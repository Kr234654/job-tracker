from django.contrib.auth.models import User
from rest_framework.test import APITestCase
from .models import Job

class JobApiTests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user("a", password="Testpass123")
        self.other = User.objects.create_user("b", password="Testpass123")

    def test_login_zaroori(self):
        self.assertEqual(self.client.get("/api/jobs/").status_code, 401)

    def test_create_and_update(self):
        self.client.force_authenticate(self.user)
        r = self.client.post("/api/jobs/", {"company": "Infosys", "role": "Developer"})
        self.assertEqual(r.status_code, 201)
        r = self.client.patch(f"/api/jobs/{r.data['id']}/", {"status": "interview"})
        self.assertEqual(r.data["status"], "interview")

    def test_dusre_ki_job_nahi_dikhti(self):
        job = Job.objects.create(owner=self.other, company="X", role="Y")
        self.client.force_authenticate(self.user)
        self.assertEqual(self.client.delete(f"/api/jobs/{job.id}/").status_code, 404)
