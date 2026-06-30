/**
 * mandiPrice.js
 * Utility module to fetch mandi (agricultural market) prices
 * from the data.gov.in Agmarknet API.
 *
 * Usage:
 *   import { fetchMandiPrices, getMyLocationPrices } from './mandiPrice.js';
 *
 *   const result = await fetchMandiPrices({ state: 'Rajasthan', district: 'Kota', commodity: 'Wheat' });
 *   console.log(result.records);        // all records
 *   console.log(result.todayRecords);   // only today's records
 *   console.log(result.summary);        // { min, max, avgModal, count }
 */

import { MandiLocation } from "../models/mandiLocation.model.js";

const CONFIG = {
    apiKey: process.env.MANDI_API_KEY,
    baseURL: "https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070",
    geocodeURL: "https://nominatim.openstreetmap.org/reverse",
    defaultLimit: 10,
};


function getTodayString() {
    const d = new Date();
    const dd = String(d.getDate()).padStart(2, "0");
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    return `${dd}/${mm}/${d.getFullYear()}`;
}

function getLatestDate(records) {
    if (!records || records.length === 0) return null;
    let latestDateStr = records[0].arrival_date;
    let latestDateObj = new Date(0);

    for (const r of records) {
        if (r.arrival_date) {
            const [dd, mm, yyyy] = r.arrival_date.split("/");
            const dateObj = new Date(`${yyyy}-${mm}-${dd}T00:00:00Z`);
            if (dateObj > latestDateObj) {
                latestDateObj = dateObj;
                latestDateStr = r.arrival_date;
            }
        }
    }
    return latestDateStr;
}

function buildURL(filters = {}) {
    const url = new URL(CONFIG.baseURL);

    url.searchParams.set("api-key", CONFIG.apiKey);
    url.searchParams.set("format", "json");
    url.searchParams.set("offset", String(filters.offset ?? 0));
    url.searchParams.set("limit", String(filters.limit ?? CONFIG.defaultLimit));

    const fieldMap = {
        state: "filters[state.keyword]",
        district: "filters[district]",
        commodity: "filters[commodity]",
        market: "filters[market]",
        variety: "filters[variety]",
        grade: "filters[grade]",
    };

    for (const [key, param] of Object.entries(fieldMap)) {
        const val = filters[key];
        if (val && String(val).trim()) {
            url.searchParams.set(param, String(val).trim());
        }
    }

    return url.toString();
}

function computeSummary(records) {
    if (!records.length) return { min: null, max: null, avgModal: null, count: 0 };

    const toNum = (val) => {
        const n = parseFloat(val);
        return isNaN(n) ? null : n;
    };

    const mins = records.map(r => toNum(r.min_price)).filter(n => n !== null);
    const maxs = records.map(r => toNum(r.max_price)).filter(n => n !== null);
    const modals = records.map(r => toNum(r.modal_price)).filter(n => n !== null);

    return {
        min: mins.length ? Math.min(...mins) : null,
        max: maxs.length ? Math.max(...maxs) : null,
        avgModal: modals.length ? Math.round(modals.reduce((a, b) => a + b, 0) / modals.length) : null,
        count: records.length,
    };
}

function cleanDistrict(raw = "") {
    return raw.replace(/\s*district\s*/i, "").trim();
}


async function fetchMandiPrices(filters = {}) {
    const url = buildURL(filters);
    const today = getTodayString();

    let records = [], total = 0;

    try {
        const res = await fetch(url);

        if (!res.ok) {
            throw new Error(`API responded with HTTP ${res.status}: ${res.statusText}`);
        }

        const data = await res.json();

        records = Array.isArray(data.records) ? data.records : [];
        total = parseInt(data.total, 10) || records.length;

    } catch (err) {
        return {
            success: false,
            records: [],
            todayRecords: [],
            displayRecords: [],
            isToday: false,
            today,
            summary: computeSummary([]),
            total: 0,
            error: err.message,
        };
    }

    const todayRecords = records.filter(r => r.arrival_date === today);
    const isToday = todayRecords.length > 0;

    // Find the most recent date in the records to show as "latest" if today's data is unavailable
    const latestDate = getLatestDate(records);
    const displayRecords = latestDate ? records.filter(r => r.arrival_date === latestDate) : records;

    return {
        success: true,
        records,
        todayRecords,
        displayRecords,
        isToday,
        today,
        summary: computeSummary(displayRecords),
        total,
        error: null,
    };
}

async function detectLocation(lat, lon) {
    if (!lat || !lon) {
        return { success: false, error: "Latitude and Longitude are required for location detection." };
    }

    try {
        const res = await fetch(
            `${CONFIG.geocodeURL}?lat=${lat}&lon=${lon}&format=json`,
            { headers: { "Accept-Language": "en", "User-Agent": "KrishiGyanAI-App" } }
        );

        if (!res.ok) {
            throw new Error(`Geocoding service returned ${res.status}`);
        }

        const data = await res.json();
        const addr = data.address || {};

        const district = cleanDistrict(
            addr.county || addr.state_district || addr.district || ""
        );
        const state = addr.state || "";

        return { success: true, state, district, lat, lon, error: null };

    } catch (err) {
        return { success: false, error: `Reverse geocoding failed: ${err.message}` };
    }
}

async function getMyLocationPrices(commodity, lat, lon, extraFilters = {}) {
    const location = await detectLocation(lat, lon);

    if (!location.success) {
        return {
            success: false,
            records: [],
            todayRecords: [],
            displayRecords: [],
            isToday: false,
            today: getTodayString(),
            summary: computeSummary([]),
            total: 0,
            error: location.error,
            location: null,
        };
    }

    const result = await fetchMandiPrices({
        state: location.state,
        district: location.district,
        commodity,
        ...extraFilters,
    });

    return {
        ...result,
        location: {
            state: location.state,
            district: location.district,
            lat: location.lat,
            lon: location.lon,
        },
    };
}

async function fetchAllPages(filters = {}, maxPages = 5) {
    const pageSize = filters.limit ?? CONFIG.defaultLimit;
    const today = getTodayString();
    let allRecords = [];
    let page = 0;
    let lastError = null;

    while (page < maxPages) {
        const result = await fetchMandiPrices({ ...filters, offset: page * pageSize });

        if (!result.success) {
            lastError = result.error;
            break;
        }

        allRecords = allRecords.concat(result.records);

        if (result.records.length < pageSize) break; // last page
        page++;
    }

    const todayRecords = allRecords.filter(r => r.arrival_date === today);
    const isToday = todayRecords.length > 0;

    // Find the most recent date in the records to show as "latest" if today's data is unavailable
    const latestDate = getLatestDate(allRecords);
    const displayRecords = latestDate ? allRecords.filter(r => r.arrival_date === latestDate) : allRecords;

    return {
        success: lastError === null || allRecords.length > 0,
        records: allRecords,
        todayRecords,
        displayRecords,
        isToday,
        today,
        summary: computeSummary(displayRecords),
        pages: page + 1,
        error: lastError,
    };
}

// Helper: Haversine distance
function getHaversineDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // Radius of the earth in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const d = R * c; // Distance in km
    return d;
}

// Helper: Forward Geocode a market (mandi) name with district & state context
async function geocodeMarket(market, district, state) {
    try {
        const query = `${market}, ${district}, ${state}, India`;
        const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=1`;
        const res = await fetch(url, {
            headers: {
                "User-Agent": "KrishiGyanAI-MasterApp/1.0"
            }
        });
        if (res.ok) {
            const data = await res.json();
            if (data && data.length > 0) {
                return {
                    lat: parseFloat(data[0].lat),
                    lon: parseFloat(data[0].lon)
                };
            }
        }
    } catch (error) {
        console.error(`Failed to geocode market ${market}:`, error.message);
    }

    // Fallback: try geocoding district & state center
    try {
        const query = `${district}, ${state}, India`;
        const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=1`;
        const res = await fetch(url, {
            headers: {
                "User-Agent": "Bharat-FPO-Connect/1.0"
            }
        });
        if (res.ok) {
            const data = await res.json();
            if (data && data.length > 0) {
                return {
                    lat: parseFloat(data[0].lat),
                    lon: parseFloat(data[0].lon)
                };
            }
        }
    } catch (error) {
        console.error(`Failed to geocode fallback district ${district}:`, error.message);
    }

    return null;
}

// Fetch commodities and filter by distance
async function getNearbyMandiPricesHelper({ latitude, longitude, radius = 50, state, district }) {
    let resolvedState = state;
    let resolvedDistrict = district;
    let lat = latitude ? parseFloat(latitude) : null;
    let lon = longitude ? parseFloat(longitude) : null;

    // If coordinates are provided, reverse-geocode to find state and district of the coordinates
    if (lat !== null && lon !== null) {
        const loc = await detectLocation(lat, lon);
        if (loc.success) {
            resolvedState = loc.state;
            resolvedDistrict = loc.district;
        }
    }

    // Fall back to passed state and district (e.g., from req.user) if coordinates were not provided or geocoding failed
    if (!resolvedState || !resolvedDistrict) {
        resolvedState = state;
        resolvedDistrict = district;
    }

    if (!resolvedState || !resolvedDistrict) {
        throw new Error("Unable to determine location state and district.");
    }

    // Fetch up to 200 mandi records for the district
    const result = await fetchMandiPrices({
        state: resolvedState,
        district: resolvedDistrict,
        limit: 200
    });

    if (!result.success || !result.records || result.records.length === 0) {
        return {
            success: true,
            records: [],
            location: {
                state: resolvedState,
                district: resolvedDistrict,
                lat,
                lon
            }
        };
    }

    // Extract unique market names
    const uniqueMarkets = [...new Set(result.records.map(r => r.market))];
    const marketCoords = {};

    for (const market of uniqueMarkets) {
        try {
            let cache = await MandiLocation.findOne({ market, district: resolvedDistrict, state: resolvedState });
            if (!cache) {
                const coords = await geocodeMarket(market, resolvedDistrict, resolvedState);
                if (coords) {
                    cache = await MandiLocation.create({
                        market,
                        district: resolvedDistrict,
                        state: resolvedState,
                        latitude: coords.lat,
                        longitude: coords.lon
                    });
                }
            }

            if (cache) {
                marketCoords[market] = {
                    lat: cache.latitude,
                    lon: cache.longitude
                };
            }
        } catch (err) {
            console.error(`Error caching location for market ${market}:`, err.message);
        }
    }

    // Map records with distance and filter
    let processedRecords = result.records.map(record => {
        const coords = marketCoords[record.market];
        let distance = null;

        if (coords && lat !== null && lon !== null) {
            distance = getHaversineDistance(lat, lon, coords.lat, coords.lon);
        }

        return {
            ...record,
            distance: distance !== null ? parseFloat(distance.toFixed(2)) : null,
            coordinates: coords || null
        };
    });

    // Filter and sort if coordinates are available
    if (lat !== null && lon !== null) {
        processedRecords = processedRecords.filter(r => r.distance === null || r.distance <= radius);
        processedRecords.sort((a, b) => {
            if (a.distance === null) return 1;
            if (b.distance === null) return -1;
            return a.distance - b.distance;
        });
    }

    return {
        success: true,
        location: {
            state: resolvedState,
            district: resolvedDistrict,
            lat,
            lon
        },
        records: processedRecords
    };
}


export {
    fetchMandiPrices,
    detectLocation,
    getMyLocationPrices,
    fetchAllPages,
    buildURL,
    getTodayString,
    getLatestDate,
    computeSummary,
    getNearbyMandiPricesHelper
};