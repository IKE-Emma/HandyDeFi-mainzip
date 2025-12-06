import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { X } from 'lucide-react';

// Fix default marker icon issue
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.3.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.3.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.3.1/images/marker-shadow.png',
});

interface MapModalProps {
  isOpen: boolean;
  onClose: () => void;
  location: string;
  coordinates?: { lat: number; lng: number };
}

// Simple geocoding using OpenStreetMap's Nominatim API
async function geocodeAddress(address: string): Promise<{ lat: number; lng: number } | null> {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}`
    );
    const data = await response.json();
    if (data.length > 0) {
      return { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) };
    }
  } catch (error) {
    console.error('Geocoding error:', error);
  }
  return null;
}

export default function MapModal({ isOpen, onClose, location, coordinates }: MapModalProps) {
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(coordinates || null);
  const [loading, setLoading] = useState(!coordinates);

  useEffect(() => {
    if (isOpen && !coordinates) {
      setLoading(true);
      geocodeAddress(location).then((result) => {
        setCoords(result);
        setLoading(false);
      });
    }
  }, [isOpen, location, coordinates]);

  // Default to San Francisco if geocoding fails
  const mapCoords = coords || { lat: 37.7749, lng: -122.4194 };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] p-0 overflow-hidden">
        <DialogHeader className="px-6 pt-4 pb-0">
          <div className="flex items-center justify-between">
            <DialogTitle>Job Location - {location}</DialogTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              data-testid="button-close-map"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </DialogHeader>

        <div className="w-full h-[600px] relative">
          {loading && (
            <div className="absolute inset-0 bg-white/80 flex items-center justify-center z-10">
              <p className="text-muted-foreground">Loading map...</p>
            </div>
          )}
          <MapContainer
            center={[mapCoords.lat, mapCoords.lng]}
            zoom={15}
            style={{ width: '100%', height: '100%' }}
            className="rounded-b-lg"
            data-testid="map-container"
          >
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            />
            <Marker position={[mapCoords.lat, mapCoords.lng]}>
              <Popup>
                <div className="text-sm">
                  <p className="font-semibold">{location}</p>
                  <p className="text-xs text-muted-foreground">
                    {mapCoords.lat.toFixed(4)}, {mapCoords.lng.toFixed(4)}
                  </p>
                </div>
              </Popup>
            </Marker>
          </MapContainer>
        </div>
      </DialogContent>
    </Dialog>
  );
}
