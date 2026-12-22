// Spinning world for partner search (rebuilt from Globe_World.json: sphere, scrolling map, edge shade).
export const FIND_MS = 3600; // shortest time the search screen stays up, so the globe doesn't just flash

export function globeSearch(host) {
  host.innerHTML = '<div class="globe" aria-hidden="true"><img src="globe/globe.webp" alt=""><i></i><img src="globe/shade.webp" alt=""></div>';
}
