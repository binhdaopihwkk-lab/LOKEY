import React, { useEffect, useRef, MutableRefObject } from 'react';
import { Post } from '../../types';

// Let TypeScript know Leaflet and plugins are available on the global window object
declare var L: any;

interface MapComponentProps {
  posts: Post[];
  mapRef?: MutableRefObject<any>;
}

const MapComponent: React.FC<MapComponentProps> = ({ posts, mapRef }) => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const internalMapRef = useRef<any>(null); // To hold the map instance

  useEffect(() => {
    if (!mapContainer.current) return;

    // Remove previous map instance if it exists to allow re-initialization
    if (internalMapRef.current) {
      internalMapRef.current.remove();
      internalMapRef.current = null;
    }
    
    const postsWithCoords = posts.filter(p => p.coordinates);

    // Set initial view to a default location (Hanoi)
    const initialCoords: [number, number] = [21.0285, 105.8542];
    
    const map = L.map(mapContainer.current, { zoomControl: false }).setView(initialCoords, 13);
    L.control.zoom({ position: 'bottomright' }).addTo(map);

    internalMapRef.current = map;
    if (mapRef) {
        mapRef.current = map;
    }

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors'
    }).addTo(map);

    if (postsWithCoords.length > 0) {
      // Initialize marker cluster group
      const markers = L.markerClusterGroup();

      postsWithCoords.forEach(post => {
        
        // Create custom HTML icon using user's avatar
        const iconHtml = `<div style="background-image: url(${post.user.avatar})" class="avatar-marker"></div>`;

        const customIcon = L.divIcon({
          html: iconHtml,
          className: 'leaflet-avatar-icon', // Base class for the container
          iconSize: [48, 48],
          iconAnchor: [24, 24],     // Center of the icon
          popupAnchor: [0, -28]     // Position popup just above the icon
        });

        const marker = L.marker(post.coordinates!, { icon: customIcon })
          .bindPopup(`
            <div style="font-family: sans-serif; line-height: 1.4; color: #0D0D0D;">
              <div style="display: flex; align-items: center; margin-bottom: 8px;">
                <img src="${post.user.avatar}" alt="${post.user.username}" style="width: 32px; height: 32px; border-radius: 50%; margin-right: 8px;" />
                <strong style="font-size: 14px;">@${post.user.username}</strong>
              </div>
              <p style="font-size: 13px; margin: 0;">${post.caption.substring(0, 70)}...</p>
            </div>
          `);
        markers.addLayer(marker);
      });

      // Add the cluster group to the map
      map.addLayer(markers);

      // Fit map to show all markers with some padding
      try {
        map.fitBounds(markers.getBounds(), { padding: [50, 50] });
      } catch (e) {
        // Fallback if fitBounds fails
        console.error("Could not fit map bounds:", e);
        if(postsWithCoords[0].coordinates) {
             map.setView(postsWithCoords[0].coordinates, 13);
        }
      }
    }

    // Cleanup function to remove map instance on component unmount
    return () => {
      if (internalMapRef.current) {
        internalMapRef.current.remove();
        internalMapRef.current = null;
        if (mapRef) {
            mapRef.current = null;
        }
      }
    };
  }, [posts]);

  return <div ref={mapContainer} className="w-full h-full z-0" />;
};

export default MapComponent;