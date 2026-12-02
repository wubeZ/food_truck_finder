from django.urls import path, include


urlpatterns = [
    path('', include('food_trucks.urls')),
]
