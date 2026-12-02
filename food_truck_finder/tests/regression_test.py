import pytest
from django.test import Client

from food_trucks.models import FoodTruck
from utils.import_csv_to_mongodb import import_csv_to_mongodb


def make_truck(name, lng, lat, status="APPROVED"):
    return FoodTruck(
        name=name,
        facility_type="Truck",
        location_description="Test location",
        address="1 Test St",
        permit="TEST-1",
        status=status,
        location=[lng, lat],
    ).save()


@pytest.fixture
def trucks():
    FoodTruck.objects.delete()
    near = make_truck("Leo's Hot Dogs", -122.4188, 37.7601)
    far = make_truck("Far Away Tacos", -122.5100, 37.7800)
    yield near, far
    FoodTruck.objects.delete()


def test_search_by_location_returns_nearest_first(trucks):
    response = Client().get("/searchByLoc", {"latitude": 37.7600, "longitude": -122.4190})
    content = response.content.decode()
    assert response.status_code == 200
    assert content.index("Leo&#x27;s Hot Dogs") < content.index("Far Away Tacos")


def test_search_by_location_ignores_bad_coordinates(trucks):
    response = Client().get("/searchByLoc", {"latitude": "abc", "longitude": "1"})
    assert response.status_code == 200
    assert "Food Trucks Not Found" in response.content.decode()


@pytest.mark.parametrize("term", ["leo", "LEO'S", "hot dog"])
def test_search_matches_partial_name_in_any_case(trucks, term):
    response = Client().get("/search", {"search": term})
    assert "Leo&#x27;s Hot Dogs" in response.content.decode()


def test_search_treats_regex_characters_as_text(trucks):
    response = Client().get("/search", {"search": "[("})
    assert response.status_code == 200
    assert "Food Trucks Not Found" in response.content.decode()


@pytest.mark.parametrize("path", ["/manage.py", "/food_truck_finder/settings.py"])
def test_source_files_are_not_served(path):
    assert Client().get(path).status_code == 404


def test_import_keeps_existing_data_when_csv_is_missing(trucks, tmp_path):
    with pytest.raises(FileNotFoundError):
        import_csv_to_mongodb(tmp_path / "missing.csv")
    assert FoodTruck.objects.count() == 2


def test_import_replaces_data_from_csv(trucks, tmp_path):
    csv_file = tmp_path / "trucks.csv"
    csv_file.write_text(
        "Applicant,FacilityType,LocationDescription,Address,permit,Status,FoodItems,Latitude,Longitude,dayshours\n"
        "New Truck,Truck,Somewhere,2 Test St,P-2,APPROVED,Tacos:Burritos,37.77,-122.41,Mo-Fr:10AM-2PM\n"
        "No Location,Truck,Nowhere,3 Test St,P-3,APPROVED,,0,0,\n"
    )
    assert import_csv_to_mongodb(csv_file) == 1
    truck = FoodTruck.objects.get()
    assert truck.name == "New Truck"
    assert truck.food_items == ["Tacos", "Burritos"]
    assert truck.open_hours["Friday"] == [{"start_time": "10AM", "end_time": "2PM"}]
