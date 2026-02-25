import { useState, useEffect } from 'react';

interface GeolocationState {
    latitude: number | null;
    longitude: number | null;
    error: string | null;
    isLoading: boolean;
}

export function useGeolocation() {
    const [state, setState] = useState<GeolocationState>({
        latitude: null,
        longitude: null,
        error: null,
        isLoading: true,
    });

    const getPosition = () => {
        setState((prev) => ({ ...prev, isLoading: true, error: null }));

        if (!navigator.geolocation) {
            setState({
                latitude: null,
                longitude: null,
                error: 'Geolocation is not supported by your browser',
                isLoading: false,
            });
            return;
        }

        navigator.geolocation.getCurrentPosition(
            (position) => {
                setState({
                    latitude: position.coords.latitude,
                    longitude: position.coords.longitude,
                    error: null,
                    isLoading: false,
                });
            },
            (error) => {
                let message = 'Failed to get location';
                if (error.code === error.PERMISSION_DENIED) {
                    message = 'Location permission denied. Please enable GPS.';
                } else if (error.code === error.POSITION_UNAVAILABLE) {
                    message = 'Location unavailable. Check your GPS.';
                } else if (error.code === error.TIMEOUT) {
                    message = 'Location request timed out.';
                }

                setState({
                    latitude: null,
                    longitude: null,
                    error: message,
                    isLoading: false,
                });
            },
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 0,
            }
        );
    };

    useEffect(() => {
        getPosition();
    }, []);

    return { ...state, refresh: getPosition };
}
