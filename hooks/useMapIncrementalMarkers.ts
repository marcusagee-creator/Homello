import { useState, useRef, useCallback, useEffect } from "react";
import { propertyService } from "@/lib/services/propertyService";
import { Property } from "@/types/property";

export interface Viewport {
    neLat: number;
    neLng: number;
    swLat: number;
    swLng: number;
}

export interface Marker extends Property {
    latitude: number;
    longitude: number;
    isMls?: boolean;
}

interface UseMapIncrementalMarkersOptions {
    filters: any;
    selectedLocation: any;
    getFilterParams: (
        pageParam?: number,
        currentViewport?: Viewport | null,
        isMap?: boolean,
    ) => any;
    refetchTrigger?: number;
}

const getTileSize = (latDelta: number) => {
    if (latDelta > 1.0) return 0.5; // Very zoomed out
    if (latDelta > 0.1) return 0.05; // Medium zoom
    if (latDelta > 0.02) return 0.01; // Standard zoom
    return 0.002; // Very zoomed in
};

export function useMapIncrementalMarkers({
    filters,
    selectedLocation,
    getFilterParams,
    refetchTrigger,
}: UseMapIncrementalMarkersOptions) {
    const [accumulatedMarkers, setAccumulatedMarkers] = useState<Map<string, Marker>>(new Map());
    const [isMarkersLoading, setIsMarkersLoading] = useState(false);
    
    // LRU Cache for tiles: stores tileKey -> Marker IDs
    const tileCache = useRef<Map<string, string[]>>(new Map());
    // Tracks order of tile usage for eviction
    const tileLRU = useRef<string[]>([]);
    const MAX_TILES = 150;

    const markersCountRef = useRef(0);
    const lastLatDelta = useRef<number>(0);
    const lastTileSize = useRef<number>(0.01);
    const lastViewport = useRef<Viewport | null>(null);

    useEffect(() => {
        markersCountRef.current = accumulatedMarkers.size;
    }, [accumulatedMarkers.size]);

    const getTileKey = useCallback((lat: number, lng: number, tileSize: number) => {
        const latIdx = Math.floor(lat / tileSize);
        const lngIdx = Math.floor(lng / tileSize);
        // Include tileSize in the key to support multi-level caching
        return `${tileSize}:${latIdx}:${lngIdx}`;
    }, []);

    const evictOldTiles = useCallback(() => {
        if (tileCache.current.size <= MAX_TILES) return;

        setAccumulatedMarkers((prev) => {
            const next = new Map(prev);
            
            while (tileCache.current.size > MAX_TILES && tileLRU.current.length > 0) {
                const oldestTileKey = tileLRU.current.shift();
                if (oldestTileKey && tileCache.current.has(oldestTileKey)) {
                    const markerIds = tileCache.current.get(oldestTileKey) || [];
                    // Only delete markers that aren't present in any other cached tiles
                    // (Simplification: if they were in this tile, they are candidates for removal)
                    markerIds.forEach(id => next.delete(id));
                    tileCache.current.delete(oldestTileKey);
                }
            }
            
            return next;
        });
    }, []);

    const fetchIncrementalMarkers = useCallback(async (vp: Viewport) => {
        lastViewport.current = vp;
        const currentLatDelta = vp.neLat - vp.swLat;
        const tileSize = getTileSize(currentLatDelta);

        // If zoom level changed, we just log it. The multi-level cache handles the rest.
        if (tileSize !== lastTileSize.current) {
            console.log(`🔍 [Map Fetch] Zoom level changed. Now using tile size: ${tileSize}.`);
        }
        
        lastLatDelta.current = currentLatDelta;
        lastTileSize.current = tileSize;

        const missingTiles: string[] = [];
        const visibleTileKeys: string[] = [];

        for (
            let lat = vp.swLat;
            lat <= vp.neLat + tileSize;
            lat += tileSize
        ) {
            for (
                let lng = vp.swLng;
                lng <= vp.neLng + tileSize;
                lng += tileSize
            ) {
                const key = getTileKey(lat, lng, tileSize);
                visibleTileKeys.push(key);
                
                if (!tileCache.current.has(key)) {
                    missingTiles.push(key);
                } else {
                    // Update LRU position for existing tile
                    const idx = tileLRU.current.indexOf(key);
                    if (idx > -1) tileLRU.current.splice(idx, 1);
                    tileLRU.current.push(key);
                }
            }
        }

        if (missingTiles.length === 0) {
            if (markersCountRef.current === 0) {
                // Force fetch if empty
                missingTiles.push(...visibleTileKeys);
            } else {
                return;
            }
        }

        let minLat = Infinity,
            maxLat = -Infinity,
            minLng = Infinity,
            maxLng = -Infinity;
        
        missingTiles.forEach((key) => {
            const [tileSizeKey, latIdx, lngIdx] = key.split(":").map(Number);
            const tLat = latIdx * tileSizeKey;
            const tLng = lngIdx * tileSizeKey;
            minLat = Math.min(minLat, tLat);
            maxLat = Math.max(maxLat, tLat + tileSizeKey);
            minLng = Math.min(minLng, tLng);
            maxLng = Math.max(maxLng, tLng + tileSizeKey);
        });

        const fetchVp: Viewport = {
            neLat: Math.min(maxLat, vp.neLat),
            neLng: Math.min(maxLng, vp.neLng),
            swLat: Math.max(minLat, vp.swLat),
            swLng: Math.max(minLng, vp.swLng),
        };

        try {
            console.log("📍 [Map Fetch] Starting incremental fetch for viewport:", fetchVp);
            setIsMarkersLoading(true);
            const params = getFilterParams(undefined, fetchVp, true);
            const newMarkers = (await propertyService.mapProperties(params)) as Marker[];
            console.log(`✅ [Map Fetch] Success. Found ${newMarkers.length} markers.`);

            // Group markers by their tiles
            const markersByTile: { [key: string]: Marker[] } = {};
            newMarkers.forEach(m => {
                const key = getTileKey(m.latitude, m.longitude, tileSize);
                if (!markersByTile[key]) markersByTile[key] = [];
                markersByTile[key].push(m);
            });

            setAccumulatedMarkers((prev) => {
                const next = new Map(prev);
                
                Object.entries(markersByTile).forEach(([tileKey, markers]) => {
                    const markerIds: string[] = [];
                    markers.forEach(m => {
                        next.set(m.id, m);
                        markerIds.push(m.id);
                    });
                    
                    // Store in cache and update LRU
                    tileCache.current.set(tileKey, markerIds);
                    const idx = tileLRU.current.indexOf(tileKey);
                    if (idx > -1) tileLRU.current.splice(idx, 1);
                    tileLRU.current.push(tileKey);
                });

                return next;
            });

            evictOldTiles();

        } catch (error) {
            console.log("Error fetching incremental markers:", error);
        } finally {
            setIsMarkersLoading(false);
        }
    }, [getFilterParams, getTileKey, evictOldTiles]);

    const filterKey = JSON.stringify({ filters, selectedLocation });
    const lastFilterKey = useRef(filterKey);

    useEffect(() => {
        if (lastFilterKey.current !== filterKey) {
            tileCache.current.clear();
            tileLRU.current = [];
            setAccumulatedMarkers(new Map());
            lastFilterKey.current = filterKey;
        }
    }, [filterKey]);

    useEffect(() => {
        if (refetchTrigger && lastViewport.current) {
            console.log("🔄 [Map Fetch] Refetch triggered by search submit");
            tileCache.current.clear();
            tileLRU.current = [];
            setAccumulatedMarkers(new Map());
            fetchIncrementalMarkers(lastViewport.current);
        }
    }, [refetchTrigger, fetchIncrementalMarkers]);

    const markers = Array.from(accumulatedMarkers.values()) as Property[];

    return {
        markers,
        isMarkersLoading,
        fetchIncrementalMarkers,
    };
}