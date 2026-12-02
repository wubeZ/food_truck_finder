// Ensure the document is ready before initializing the map
document.addEventListener('DOMContentLoaded', function () {
    // Get the map container
    var mapContainer = document.getElementById('map');

    var foodTruckDataDiv = document.getElementById('food-truck-data');
    if (foodTruckDataDiv){
        var foodTruckName = foodTruckDataDiv.getAttribute('data-name');
        var foodTruck_location_description = foodTruckDataDiv.getAttribute('data-loc-description');
        var latitude = parseFloat(foodTruckDataDiv.getAttribute('data-lat')); 
        var longitude = parseFloat(foodTruckDataDiv.getAttribute('data-lng'));
    }

    // Show the user's own location only when it is this close to the
    // truck. Farther away, fitting both pins zooms out to a whole country.
    var NEARBY_METERS = 50000;

    // Build a popup from text, so names from the dataset are not parsed as HTML
    function boldPopup(text) {
        var b = document.createElement('b');
        b.textContent = text;
        return b;
    }

    // Check if the map container exists
    if (mapContainer && foodTruckDataDiv) {
        var truckLatLng = L.latLng(latitude, longitude);

        // Initialize the map centered on the food truck
        var map = L.map('map', {
            minZoom: 2,
            maxBounds: L.latLngBounds([-90, -180], [90, 180]), // Set the map's max bounds
            maxBoundsViscosity: 1.0, // Set the max bounds viscosity
        }).setView(truckLatLng, 16);

        // Add the tile layer right away, so the map renders even when the
        // user blocks location access
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 19,
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        }).addTo(map);

        var truckIcon = L.icon({
            iconUrl: foodTruckDataDiv.getAttribute('data-icon'),
            iconSize: [30, 35], // size of the icon
            popupAnchor: [-3, -14] // point from which the popup should open relative to the iconAnchor
        });

        // Add the food truck marker to the map
        var foodTruckMarker = L.marker(truckLatLng, {icon: truckIcon}).addTo(map).bindPopup(boldPopup(foodTruckName)).openPopup();

        // Zoom in when clicking on the food truck marker
        foodTruckMarker.on('click', function() {
            map.setView(truckLatLng, 16);
        });

        // Add the user's location when it is available and nearby
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(function (position) {
                var userLatLng = L.latLng(position.coords.latitude, position.coords.longitude);
                if (map.distance(userLatLng, truckLatLng) > NEARBY_METERS) {
                    return;
                }

                var userMarker = L.marker(userLatLng).addTo(map).bindPopup(boldPopup('Your Location'));

                // Zoom in when clicking on the user marker
                userMarker.on('click', function() {
                    map.setView(userLatLng, 16);
                });

                // Fit the map to both markers
                map.fitBounds(L.latLngBounds([truckLatLng, userLatLng]), {padding: [40, 40]});
            });
        }
    }

    // Get the location button element
    var location_btn = document.getElementById('location-button')
    
    // Check if the location button exists
    if (location_btn){
        location_btn.addEventListener('click', function() {
            // Check if geolocation is supported by the browser
        if (navigator.geolocation) {
            
            navigator.geolocation.getCurrentPosition(function (position) {
                var latitude = position.coords.latitude;
                var longitude = position.coords.longitude;
    
                // Redirect to the search by location page
                window.location.href = '/searchByLoc?latitude=' + latitude + '&longitude=' + longitude;
            });
        } else {
            console.error('Geolocation is not supported by your browser');
            alert("Geolocation is not supported by your browser")
        }
        });
    }

});

