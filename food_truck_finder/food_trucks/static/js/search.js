var searchButton = document.getElementById('truck-search-button');
var searchInput = document.getElementById('search-input');

function searchTrucks() {
    var term = searchInput.value.trim();
    if (!term) {
        alert("Please enter a search term");
        return;
    }
    window.location.href = '/search?search=' + encodeURIComponent(term);
}

if (searchButton && searchInput) {
    searchButton.addEventListener('click', searchTrucks);
    searchInput.addEventListener('keydown', function (event) {
        if (event.key === 'Enter') {
            searchTrucks();
        }
    });
}
