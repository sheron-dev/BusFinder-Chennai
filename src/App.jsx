import { useEffect, useState } from "react";
import "./App.css";
import ChatWidget from "./ChatWidget.jsx";

const API_BASE = (import.meta.env.VITE_API_BASE_URL || "http://localhost:3001/api").replace(/\/$/, "");

async function apiGet(path, signal) {
  const response = await fetch(`${API_BASE}${path}`, { signal });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || `Request failed (${response.status})`);
  return data;
}

function formatGtfsTime(value) {
  if (!value || typeof value !== "string") return "Time unavailable";
  const match = value.match(/^(\d{1,3}):(\d{2})(?::\d{2})?$/);
  if (!match) return value;
  const hours = Number(match[1]);
  const minutes = match[2];
  const dayOffset = Math.floor(hours / 24);
  const hourOfDay = hours % 24;
  const clock = `${hourOfDay % 12 || 12}:${minutes} ${hourOfDay >= 12 ? "PM" : "AM"}`;
  return dayOffset > 0 ? `${clock} (+${dayOffset} day)` : clock;
}

function formatDistance(meters) {
  if (!Number.isFinite(meters)) return "";
  return meters < 1000 ? `${meters} m away` : `${(meters / 1000).toFixed(1)} km away`;
}

function StopPicker({ label, value, selected, placeholder, onInput, onPick }) {
  const [suggestions, setSuggestions] = useState([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (selected || value.trim().length < 2) {
      setSuggestions([]);
      return undefined;
    }
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const result = await apiGet(`/stops?search=${encodeURIComponent(value.trim())}&limit=8`, controller.signal);
        setSuggestions(result.stops || []);
        setOpen(true);
      } catch (error) {
        if (error.name !== "AbortError") setSuggestions([]);
      } finally {
        setLoading(false);
      }
    }, 240);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [value, selected]);

  return (
    <div className="picker-field">
      <label>{label}</label>
      <div className={`picker-input ${selected ? "is-selected" : ""}`}>
        <span className="picker-symbol">⌖</span>
        <input
          value={selected ? selected.name : value}
          onChange={(event) => { onInput(event.target.value); setOpen(true); }}
          onFocus={() => { if (suggestions.length) setOpen(true); }}
          placeholder={placeholder}
          autoComplete="off"
          aria-label={label}
        />
        {selected && <button type="button" className="mini-clear" aria-label={`Clear ${label}`} onClick={() => { onInput(""); setOpen(false); }}>×</button>}
      </div>
      {open && !selected && value.trim().length >= 2 && (
        <div className="suggestion-list">
          {loading && <div className="suggestion-muted">Searching stops…</div>}
          {!loading && suggestions.map((stop) => (
            <button type="button" className="suggestion-item" key={stop.stopId} onClick={() => { onPick(stop); setOpen(false); }}>
              <span className="suggestion-pin">⌖</span>
              <span><strong>{stop.name}</strong><small>Stop ID: {stop.stopId}</small></span>
            </button>
          ))}
          {!loading && suggestions.length === 0 && <div className="suggestion-muted">No stops found. Try a different spelling.</div>}
        </div>
      )}
    </div>
  );
}

function App() {
  const [view, setView] = useState("home");
  const [health, setHealth] = useState(null);
  const [apiOnline, setApiOnline] = useState(false);
  const [apiError, setApiError] = useState("");

  const [location, setLocation] = useState(null);
  const [locationStatus, setLocationStatus] = useState("Location can help find stops near you.");
  const [loadingLocation, setLoadingLocation] = useState(false);
  const [nearbyStops, setNearbyStops] = useState([]);
  const [nearbyLoading, setNearbyLoading] = useState(false);

  const [homeMode, setHomeMode] = useState("stops");
  const [homeSearch, setHomeSearch] = useState("");
  const [homeStops, setHomeStops] = useState([]);
  const [homeRoutes, setHomeRoutes] = useState([]);
  const [homeSearchLoading, setHomeSearchLoading] = useState(false);

  const [routeQuery, setRouteQuery] = useState("");
  const [routeCategory, setRouteCategory] = useState("all");
  const [routes, setRoutes] = useState([]);
  const [routeCount, setRouteCount] = useState(0);
  const [routeOffset, setRouteOffset] = useState(0);
  const [routeHasMore, setRouteHasMore] = useState(false);
  const [routesLoading, setRoutesLoading] = useState(false);

  const [stopQuery, setStopQuery] = useState("");
  const [stops, setStops] = useState([]);
  const [stopCount, setStopCount] = useState(0);
  const [stopOffset, setStopOffset] = useState(0);
  const [stopHasMore, setStopHasMore] = useState(false);
  const [stopsLoading, setStopsLoading] = useState(false);

  const [selectedStop, setSelectedStop] = useState(null);
  const [selectedStopSchedules, setSelectedStopSchedules] = useState([]);
  const [selectedStopNote, setSelectedStopNote] = useState("");
  const [loadingStopSchedules, setLoadingStopSchedules] = useState(false);

  const [selectedRoute, setSelectedRoute] = useState(null);
  const [routeReturnView, setRouteReturnView] = useState("routes");
  const [routeDetails, setRouteDetails] = useState(null);
  const [loadingRouteDetails, setLoadingRouteDetails] = useState(false);
  const [selectedJourney, setSelectedJourney] = useState(null);
  const [journeyStops, setJourneyStops] = useState([]);
  const [loadingJourneyStops, setLoadingJourneyStops] = useState(false);
  const [journeyStopsError, setJourneyStopsError] = useState("");

  const [fromText, setFromText] = useState("");
  const [fromStop, setFromStop] = useState(null);
  const [toText, setToText] = useState("");
  const [toStop, setToStop] = useState(null);
  const [planJourneys, setPlanJourneys] = useState([]);
  const [planSearched, setPlanSearched] = useState(false);
  const [planNote, setPlanNote] = useState("");
  const [planLoading, setPlanLoading] = useState(false);
  const [planError, setPlanError] = useState("");
  const [planUpcomingAvailable, setPlanUpcomingAvailable] = useState(true);
  const [planJourneyMode, setPlanJourneyMode] = useState("direct");
  const [planSelectedJourney, setPlanSelectedJourney] = useState(null);
  const [planJourneyStops, setPlanJourneyStops] = useState([]);
  const [planJourneyStopsLoading, setPlanJourneyStopsLoading] = useState(false);

  useEffect(() => {
    let active = true;
    apiGet("/health")
      .then((data) => { if (active) { setHealth(data); setApiOnline(Boolean(data.ok)); setApiError(""); } })
      .catch(() => { if (active) { setApiOnline(false); setApiError("Bus data API is offline. Start it with `node server.cjs` in another VS Code terminal."); } });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!navigator.geolocation) {
      setLocationStatus("This browser does not support location. You can search for stops manually.");
      return;
    }
    setLoadingLocation(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({ lat: position.coords.latitude, lon: position.coords.longitude });
        setLocationStatus("Location detected. Nearby stops are sorted by distance.");
        setLoadingLocation(false);
      },
      (error) => {
        setLocationStatus(error.code === 1 ? "Location permission was denied. Search for a stop manually or allow location in browser settings." : "Location is unavailable. You can retry or search manually.");
        setLoadingLocation(false);
      },
      { enableHighAccuracy: false, timeout: 12000, maximumAge: 60000 }
    );
  }, []);

  useEffect(() => {
    if (view !== "home" || !location) return undefined;
    const controller = new AbortController();
    setNearbyLoading(true);
    apiGet(`/stops?lat=${location.lat}&lon=${location.lon}&limit=6`, controller.signal)
      .then((result) => setNearbyStops(result.stops || []))
      .catch((error) => { if (error.name !== "AbortError") setNearbyStops([]); })
      .finally(() => setNearbyLoading(false));
    return () => controller.abort();
  }, [view, location]);

  useEffect(() => {
    if (view !== "home" || !homeSearch.trim()) {
      setHomeStops([]);
      setHomeRoutes([]);
      return undefined;
    }
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setHomeSearchLoading(true);
      try {
        if (homeMode === "stops") {
          const result = await apiGet(`/stops?search=${encodeURIComponent(homeSearch.trim())}&limit=8`, controller.signal);
          setHomeStops(result.stops || []);
          setHomeRoutes([]);
        } else {
          const result = await apiGet(`/routes?search=${encodeURIComponent(homeSearch.trim())}&limit=12&offset=0`, controller.signal);
          setHomeRoutes(result.routes || []);
          setHomeStops([]);
        }
      } catch (error) {
        if (error.name !== "AbortError") setApiError(error.message || "Search failed.");
      } finally { setHomeSearchLoading(false); }
    }, 230);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [homeSearch, homeMode, view]);

  useEffect(() => {
    if ((view !== "routes" && view !== "night") || selectedRoute) return undefined;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setRoutesLoading(true);
      try {
        const params = new URLSearchParams({ search: routeQuery.trim(), category: routeCategory, limit: "30", offset: String(routeOffset) });
        const result = await apiGet(`/routes?${params.toString()}`, controller.signal);
        setRouteCount(result.count || 0);
        setRouteHasMore(Boolean(result.hasMore));
        setRoutes((current) => routeOffset === 0 ? (result.routes || []) : [...current, ...(result.routes || [])]);
      } catch (error) {
        if (error.name !== "AbortError") setApiError(error.message || "Could not load routes.");
      } finally { setRoutesLoading(false); }
    }, routeQuery.trim() ? 220 : 0);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [view, selectedRoute, routeQuery, routeCategory, routeOffset]);

  useEffect(() => {
    if (view !== "stops" || selectedStop) return undefined;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setStopsLoading(true);
      try {
        const params = new URLSearchParams({ search: stopQuery.trim(), limit: "30", offset: String(stopOffset) });
        if (location && !stopQuery.trim()) { params.set("lat", String(location.lat)); params.set("lon", String(location.lon)); }
        const result = await apiGet(`/stops?${params.toString()}`, controller.signal);
        setStopCount(result.count || 0);
        setStopHasMore(Boolean(result.hasMore));
        setStops((current) => stopOffset === 0 ? (result.stops || []) : [...current, ...(result.stops || [])]);
      } catch (error) {
        if (error.name !== "AbortError") setApiError(error.message || "Could not load stops.");
      } finally { setStopsLoading(false); }
    }, stopQuery.trim() ? 220 : 0);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [view, selectedStop, stopQuery, stopOffset, location]);

  function clearDetails() {
    setSelectedStop(null); setSelectedStopSchedules([]); setSelectedStopNote("");
    setSelectedRoute(null); setRouteDetails(null); setSelectedJourney(null); setJourneyStops([]); setJourneyStopsError("");
  }

  function navigate(nextView) {
    clearDetails();
    setApiError("");
    setView(nextView);
    if (nextView === "routes") { setRouteQuery(""); setRouteCategory("all"); setRouteOffset(0); setRoutes([]); }
    if (nextView === "stops") { setStopQuery(""); setStopOffset(0); setStops([]); }
    if (nextView === "night") { setRouteQuery(""); setRouteCategory("night"); setRouteOffset(0); setRoutes([]); }
    if (nextView === "plan") { setPlanJourneys([]); setPlanSelectedJourney(null); setPlanJourneyStops([]); setPlanError(""); }
  }

  function findMyLocation() {
    navigate("stops");
    if (!navigator.geolocation) { setLocationStatus("This browser does not support location access."); return; }
    setLoadingLocation(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({ lat: position.coords.latitude, lon: position.coords.longitude });
        setLocationStatus("Location detected. The nearest stops are shown first.");
        setStopQuery(""); setStopOffset(0); setStops([]); setLoadingLocation(false);
      },
      (error) => {
        setLocationStatus(error.code === 1 ? "Location permission was denied. Search manually or allow location in browser settings." : "Could not detect your location. Please try again.");
        setLoadingLocation(false);
      },
      { enableHighAccuracy: false, timeout: 12000, maximumAge: 60000 }
    );
  }

  async function chooseStop(stop) {
    clearDetails();
    setSelectedStop(stop);
    setView("stops");
    setLoadingStopSchedules(true);
    setApiError("");
    try {
      const result = await apiGet(`/stops/${encodeURIComponent(stop.stopId)}/buses?limit=50`);
      setSelectedStopSchedules(result.schedules || []);
      setSelectedStopNote(result.note || "");
    } catch (error) { setApiError(error.message || "Could not load this stop's timetable."); }
    finally { setLoadingStopSchedules(false); }
  }

  async function chooseRoute(route) {
    const returnTo = view === "night" ? "night" : "routes";
    setRouteReturnView(returnTo);
    clearDetails();
    setSelectedRoute(route);
    setView("routes");
    setLoadingRouteDetails(true);
    setApiError("");
    try {
      const result = await apiGet(`/routes/${encodeURIComponent(route.routeId)}`);
      setRouteDetails(result);
    } catch (error) { setApiError(error.message || "Could not load this route."); }
    finally { setLoadingRouteDetails(false); }
  }

  async function loadJourneyStops(journey, mode = "route") {
    if (mode === "route") {
      setSelectedJourney(journey); setJourneyStops([]); setJourneyStopsError(""); setLoadingJourneyStops(true);
    } else {
      setPlanSelectedJourney(journey); setPlanJourneyStops([]); setPlanJourneyStopsLoading(true);
    }
    try {
      const result = await apiGet(`/trips/${encodeURIComponent(journey.tripId)}/stops`);
      if (mode === "route") setJourneyStops(result.stops || []);
      else {
        const all = result.stops || [];
        const fromIndex = all.findIndex((stop) => stop.stopId === journey.fromStopId);
        const toIndex = all.findIndex((stop) => stop.stopId === journey.toStopId && (fromIndex < 0 || stop.sequence > all[fromIndex].sequence));
        setPlanJourneyStops(fromIndex >= 0 && toIndex > fromIndex ? all.slice(fromIndex, toIndex + 1) : all);
      }
    } catch (error) {
      if (mode === "route") setJourneyStopsError(error.message || "Could not load this journey's stops.");
      else setPlanError(error.message || "Could not load the journey's stops.");
    } finally {
      if (mode === "route") setLoadingJourneyStops(false);
      else setPlanJourneyStopsLoading(false);
    }
  }

  function updatePlanFromText(value) {
    setFromText(value);
    setFromStop(null);
    setPlanSearched(false);
    setPlanError("");
    setPlanJourneys([]);
    setPlanNote("");
    setPlanSelectedJourney(null);
    setPlanJourneyStops([]);
  }

  function updatePlanToText(value) {
    setToText(value);
    setToStop(null);
    setPlanSearched(false);
    setPlanError("");
    setPlanJourneys([]);
    setPlanNote("");
    setPlanSelectedJourney(null);
    setPlanJourneyStops([]);
  }

  function selectPlanFromStop(stop) {
    setFromStop(stop);
    setFromText(stop.name);
    setPlanSearched(false);
    setPlanError("");
  }

  function selectPlanToStop(stop) {
    setToStop(stop);
    setToText(stop.name);
    setPlanSearched(false);
    setPlanError("");
  }

  function swapPlanStops() {
    const oldStop = fromStop;
    const oldText = fromText;
    setFromStop(toStop);
    setFromText(toStop?.name || toText);
    setToStop(oldStop);
    setToText(oldStop?.name || oldText);
    setPlanSearched(false);
    setPlanError("");
    setPlanJourneys([]);
    setPlanNote("");
    setPlanSelectedJourney(null);
    setPlanJourneyStops([]);
  }

  async function submitPlan(event) {
    event.preventDefault();
    setPlanSearched(true);
    setPlanError("");
    setPlanJourneys([]);
    setPlanJourneyMode("direct");
    setPlanNote("");
    setPlanSelectedJourney(null);
    setPlanJourneyStops([]);
    if (!fromStop || !toStop) {
      setPlanError("Choose both stops from the dropdown suggestions. Typing a stop name alone does not select a stop.");
      return;
    }
    if (fromStop.stopId === toStop.stopId) {
      setPlanError("Choose two different stops for your journey.");
      return;
    }
    setPlanLoading(true);
    try {
      const result = await apiGet(`/plan?fromStopId=${encodeURIComponent(fromStop.stopId)}&toStopId=${encodeURIComponent(toStop.stopId)}&limit=30`);
      setPlanJourneys(result.journeys || []);
      setPlanJourneyMode(result.mode || "direct");
      setPlanNote(result.note || "");
      setPlanUpcomingAvailable(result.upcomingAvailable !== false);
    } catch (error) {
      setPlanError(error.message || "Could not plan this journey.");
    } finally {
      setPlanLoading(false);
    }
  }

  function renderPlanResults() {
    if (!planJourneys.length) return null;
    const usingTransfers = planJourneyMode === "transfer";
    const usingNearbyDirect = planJourneyMode === "nearby-direct";
    return <div className="plan-results">
      <div className="subsection-head"><div><h3>{usingTransfers ? "Journeys with one transfer" : usingNearbyDirect ? "Direct buses from nearby stops" : "Direct scheduled services"}</h3><p>{fromStop?.name} → {toStop?.name}</p></div><span className="summary-pill">{planJourneys.length} options shown</span></div>
      {!planUpcomingAvailable && <div className="warning-box">No later departures were found for today. These are earlier scheduled trips from the current service day.</div>}
      {usingTransfers ? <div className="transfer-itinerary-list">{planJourneys.map((journey) => <article className="transfer-itinerary" key={journey.itineraryId}>
        <div className="transfer-itinerary-head"><div><strong>{journey.legs[0]?.busNumber || "Bus"} → {journey.legs[1]?.busNumber || "Bus"}</strong><small>{formatGtfsTime(journey.departureTime)} departure · {formatGtfsTime(journey.arrivalTime)} arrival</small></div><span className="summary-pill">{journey.totalDurationMinutes} min</span></div>
        <div className="transfer-wait-note">Change buses at <strong>{journey.transferStopName}</strong> · scheduled wait about {journey.transferWaitMinutes} min</div>
        {journey.legs.map((leg, index) => <div className="transfer-leg-row" key={`${journey.itineraryId}-${leg.tripId}`}>
          <span className="transfer-leg-label">Leg {index + 1}<br />{leg.busNumber || "Bus"}</span>
          <span className="plan-trip-time"><strong>{formatGtfsTime(leg.departureTime)}</strong><small>{leg.fromStop}</small></span>
          <span className="plan-trip-time"><strong>{formatGtfsTime(leg.arrivalTime)}</strong><small>{leg.toStop}</small></span>
          <button type="button" className="text-button" onClick={() => loadJourneyStops(leg, "plan")}>View stops</button>
        </div>)}
      </article>)}</div> : <div className="plan-trip-list">{planJourneys.map((journey) => <div className="plan-trip-row" key={journey.tripId}><span className="route-number">{journey.busNumber || "Route"}</span><span className="plan-trip-time"><strong>{formatGtfsTime(journey.departureTime)}</strong><small>{journey.fromStop}{Number(journey.fromStopDistanceMeters) > 0 ? ` · ${formatDistance(Number(journey.fromStopDistanceMeters))} from selected stop` : ""}</small></span><span className="plan-trip-time"><strong>{formatGtfsTime(journey.arrivalTime)}</strong><small>{journey.toStop}{Number(journey.toStopDistanceMeters) > 0 ? ` · ${formatDistance(Number(journey.toStopDistanceMeters))} from selected stop` : ""}</small></span><span className="plan-trip-meta">{journey.durationMinutes} min · {journey.stopCount} stops</span><button type="button" className="text-button" onClick={() => loadJourneyStops(journey, "plan")}>View stops</button></div>)}</div>}
      {planNote && <p className="small-muted disclaimer-inline">{planNote}</p>}
    </div>;
  }

  function quickStopSearch(name) {
    setHomeMode("stops"); setHomeSearch(name); setView("home"); clearDetails();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function quickRouteSearch(number) {
    setRouteQuery(number); setRouteCategory("all"); setRouteOffset(0); setRoutes([]); clearDetails(); setView("routes");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const networkStats = health?.dataset ? [
    { value: Number(health.dataset.routes || 0).toLocaleString("en-IN"), label: "Route entries in feed" },
    { value: Number(health.dataset.stops || 0).toLocaleString("en-IN"), label: "Stop records" },
    { value: Number(health.dataset.trips || 0).toLocaleString("en-IN"), label: "Scheduled trips" },
  ] : null;

  const activeRouteTitle = selectedRoute ? `${selectedRoute.number || "Route"} — ${selectedRoute.name || "Route details"}` : "";

  function renderStopCard(stop, compact = false) {
    return (
      <button type="button" className={`stop-card ${compact ? "stop-card-compact" : ""}`} key={stop.stopId} onClick={() => chooseStop(stop)}>
        <div className="card-topline"><span className="icon-square">⌖</span><span className="card-arrow">↗</span></div>
        <h3>{stop.name}</h3>
        <p className="small-muted">Stop ID: {stop.stopId}</p>
        <div className="card-divider-row"><span><strong>{stop.routeCount || 0}</strong> routes</span><span className="green-text">{formatDistance(stop.distanceMeters) || "View stop →"}</span></div>
      </button>
    );
  }

  function renderRouteCard(route) {
    return (
      <button type="button" className="route-card" key={route.routeId} onClick={() => chooseRoute(route)}>
        <div className="route-card-top"><span className="route-number">{route.number || "Route"}</span><span className="route-kind">{route.hasNightService ? "Night service" : route.hasSchedule ? "Scheduled" : "No schedule"}</span></div>
        <h3>{route.name || "Route name unavailable"}</h3>
        <div className="card-divider-row"><span><strong>{Number(route.tripCount || 0).toLocaleString("en-IN")}</strong> trips in feed</span><span className="card-arrow">↗</span></div>
      </button>
    );
  }

  function renderJourneyStopList(items, onViewStop = chooseStop) {
    return <>
      <div className="stop-sequence-head"><span>#</span><span>STOP</span><span>ARRIVAL / DEPARTURE</span><span></span></div>
      <div className="stop-sequence-list">
        {items.map((stop, index) => <div className="stop-sequence-row" key={`${stop.stopId}-${stop.sequence}`}>
          <span className="sequence-number">{index + 1}</span>
          <span className="sequence-stop"><strong>{stop.name}</strong><small>Stop ID: {stop.stopId}</small></span>
          <span className="sequence-times"><span><b>Arrive</b> {stop.arrivalTime ? formatGtfsTime(stop.arrivalTime) : "—"}</span><span><b>Depart</b> {stop.departureTime ? formatGtfsTime(stop.departureTime) : "—"}</span></span>
          <button type="button" className="text-button" onClick={() => onViewStop({ ...stop, routeCount: 0 })}>Buses at stop</button>
        </div>)}
      </div>
    </>;
  }

  function renderRouteDetails() {
    if (loadingRouteDetails) return <div className="loading-panel">Loading route information…</div>;
    if (!routeDetails) return null;
    return <div className="detail-view">
      <div className="detail-heading-row"><div><span className="overline">ROUTE DETAILS</span><h2>{activeRouteTitle}</h2><p>Choose a scheduled trip to view its stop-by-stop times.</p></div><button type="button" className="outline-button" onClick={() => { setSelectedRoute(null); setRouteDetails(null); setSelectedJourney(null); setJourneyStops([]); setView(routeReturnView); }}>← Back to routes</button></div>
      <div className="route-detail-summary"><span className="route-number large">{routeDetails.route?.number || selectedRoute.number}</span><div><strong>{routeDetails.route?.name || selectedRoute.name}</strong><small>{Number(routeDetails.availableTripCount || 0).toLocaleString("en-IN")} scheduled trips in this feed</small></div><span className="summary-pill">Chennai MTC dataset</span></div>
      {routeDetails.journeys?.length ? <>
        <h3 className="block-title">Scheduled departures</h3><p className="block-subtitle">These are timetable records, not live bus locations. Times may include trips on multiple service patterns.</p>
        <div className="data-table">
          <div className="data-table-head"><span>DEPARTURE</span><span>ARRIVAL</span><span>STOPS</span></div>
          {routeDetails.journeys.slice(0, 30).map((journey) => <button type="button" className={`data-table-row trip-row ${selectedJourney?.tripId === journey.tripId ? "selected-row" : ""}`} key={journey.tripId} onClick={() => loadJourneyStops(journey, "route")}>
            <span><strong>{formatGtfsTime(journey.departureTime)}</strong><small>{journey.origin}</small></span><span><strong>{formatGtfsTime(journey.arrivalTime)}</strong><small>{journey.destination}</small></span><span><strong>{journey.stopCount}</strong><small className="green-text">View stops ↗</small></span>
          </button>)}
        </div>
      </> : <div className="empty-box"><h3>No scheduled trips found</h3><p>This route entry has no usable stop-time records in the loaded feed.</p></div>}
      {selectedJourney && <section className="detail-subsection">
        <div className="subsection-head"><div><h3>Stops for selected journey</h3><p>{formatGtfsTime(selectedJourney.departureTime)} from {selectedJourney.origin} → {formatGtfsTime(selectedJourney.arrivalTime)} at {selectedJourney.destination}</p></div><span className="summary-pill">{journeyStops.length || selectedJourney.stopCount} stops</span></div>
        {loadingJourneyStops ? <div className="loading-panel">Loading all stops…</div> : journeyStopsError ? <div className="warning-box">{journeyStopsError}</div> : journeyStops.length ? renderJourneyStopList(journeyStops) : <div className="empty-box">No stop sequence is available for this trip.</div>}
      </section>}
      <div className="disclaimer-box">Scheduled times from an unofficial GTFS feed. The feed may be incomplete and its current accuracy has not been independently verified for every route. Confirm important trips with MTC before travelling.</div>
    </div>;
  }

  function renderStopDetails() {
    if (loadingStopSchedules) return <div className="loading-panel">Loading scheduled buses at this stop…</div>;
    return <div className="detail-view">
      <div className="detail-heading-row"><div><span className="overline">BUS STOP</span><h2>{selectedStop.name}</h2><p>Routes and scheduled trips associated with this stop.</p></div><button type="button" className="outline-button" onClick={() => { setSelectedStop(null); setSelectedStopSchedules([]); setSelectedStopNote(""); }}>← Back to stops</button></div>
      <div className="route-detail-summary"><span className="icon-square large-icon">⌖</span><div><strong>{selectedStop.name}</strong><small>Stop ID: {selectedStop.stopId}{selectedStop.distanceMeters != null ? ` · ${formatDistance(selectedStop.distanceMeters)}` : ""}</small></div><span className="summary-pill">{selectedStop.routeCount || 0} routes</span></div>
      {selectedStopSchedules.length ? <div className="data-table">
        <div className="data-table-head"><span>BUS / ROUTE</span><span>DESTINATION</span><span>SCHEDULED TIME</span></div>
        {selectedStopSchedules.map((bus, index) => <div className="data-table-row" key={`${bus.tripId}-${index}`}><span><strong className="route-number">{bus.busNumber || "Route"}</strong><small>{bus.day === "Tomorrow" ? "Tomorrow" : `In ${bus.minutesUntil} min`}</small></span><span><strong>{bus.destination || "Destination unavailable"}</strong></span><span><strong>{bus.arrivalTime || formatGtfsTime(bus.departureTime)}</strong></span></div>)}
      </div> : <div className="empty-box"><h3>No upcoming scheduled trips found</h3><p>The source feed may not have a matching service for this stop and service day.</p></div>}
      <div className="disclaimer-box">{selectedStopNote || "Scheduled timetable records only; no live bus location is available."}</div>
    </div>;
  }

  function renderHome() {
    return <>
      <section className="hero-section">
        <div className="hero-copy">
          <span className="overline">CHENNAI MTC · SCHEDULED BUS GUIDE</span>
          <h1>Find your <span>bus.</span></h1>
          <p>Search Chennai bus routes, discover stops, compare scheduled departures, and plan a direct journey across the city.</p>
          <div className="hero-search-card">
            <div className="search-mode-tabs"><button className={homeMode === "stops" ? "active" : ""} onClick={() => { setHomeMode("stops"); setHomeSearch(""); }}>Search stops</button><button className={homeMode === "routes" ? "active" : ""} onClick={() => { setHomeMode("routes"); setHomeSearch(""); }}>Search route number</button></div>
            <label className="hero-search-input"><span>⌕</span><input value={homeSearch} onChange={(event) => setHomeSearch(event.target.value)} placeholder={homeMode === "stops" ? "Search a stop or area" : "Enter a route number, e.g. 29A"} aria-label={homeMode === "stops" ? "Search bus stop" : "Search route number"} /><button type="button" aria-label="Clear search" onClick={() => setHomeSearch("")}>×</button></label>
            {homeSearch.trim() && <div className="hero-search-results">
              {homeSearchLoading && <p className="suggestion-muted">Searching the Chennai dataset…</p>}
              {!homeSearchLoading && homeMode === "stops" && homeStops.map((stop) => <button type="button" className="suggestion-item" key={stop.stopId} onClick={() => chooseStop(stop)}><span className="suggestion-pin">⌖</span><span><strong>{stop.name}</strong><small>{stop.routeCount || 0} routes · Stop ID {stop.stopId}</small></span><span className="suggestion-arrow">↗</span></button>)}
              {!homeSearchLoading && homeMode === "routes" && homeRoutes.map((route) => <button type="button" className="suggestion-item" key={route.routeId} onClick={() => chooseRoute(route)}><span className="route-number">{route.number || "Route"}</span><span><strong>{route.name}</strong><small>{route.tripCount || 0} scheduled trips in feed</small></span><span className="suggestion-arrow">↗</span></button>)}
              {!homeSearchLoading && (homeMode === "stops" ? homeStops.length === 0 : homeRoutes.length === 0) && <p className="suggestion-muted">No matching results. Try another search.</p>}
            </div>}
          </div>
          <div className="trust-row"><span>✓ Schedule-based results</span><span>⌖ Nearby-stop search</span><span>↗ Stop-by-stop details</span></div>
        </div>
        <div className="hero-art" aria-hidden="true"><div className="hero-map-grid"></div><div className="route-path path-one"></div><div className="route-path path-two"></div><div className="hero-bus">🚌</div><div className="map-label map-label-one"><span className="map-dot"></span><span><strong>Nearby stops</strong><small>Search by location</small></span></div><div className="map-label map-label-two"><span className="map-time-icon">◷</span><span><strong>Fixed timings</strong><small>Plan before you travel</small></span></div><div className="map-pin pin-one">●</div><div className="map-pin pin-two">●</div></div>
      </section>

      <section className="journey-planner-section" id="plan">
        <div className="section-title-row"><div><span className="overline">PLAN YOUR JOURNEY</span><h2>From here to there.</h2><p>Find direct buses, including nearby stop records, or a connection with one transfer.</p></div><span className="tiny-badge">DIRECT + 1 TRANSFER</span></div>
        <form className="planner-card" onSubmit={submitPlan}>
          <StopPicker label="From" value={fromText} selected={fromStop} placeholder="Search boarding stop" onInput={updatePlanFromText} onPick={selectPlanFromStop} />
          <button type="button" className="swap-button" aria-label="Swap start and destination" onClick={swapPlanStops}>⇄</button>
          <StopPicker label="To" value={toText} selected={toStop} placeholder="Search destination stop" onInput={updatePlanToText} onPick={selectPlanToStop} />
          <button className="primary-button planner-submit" type="submit" disabled={planLoading}>{planLoading ? "Finding buses…" : "Find buses →"}</button>
        </form>
        <div className="destination-shortcuts"><span>Popular destinations</span>{["Tambaram", "Broadway", "M.G.R. Central", "T. Nagar", "Koyambedu", "Velachery", "Adyar B.S.", "Ennore"].map((name) => <button type="button" key={name} onClick={() => { updatePlanToText(name); document.getElementById("plan")?.scrollIntoView({ behavior: "smooth", block: "start" }); }}>{name}</button>)}</div>
        {planError && <div className="warning-box plan-message" role="alert">{planError}</div>}
        {planSearched && !planLoading && !planError && planJourneys.length === 0 && <div className="empty-box plan-no-results" role="status"><h3>No direct or one-transfer journey found</h3><p>The timetable does not show a direct bus or a feasible one-transfer connection for these exact stop records. Try choosing another nearby stop from the suggestions. Walking between nearby stop IDs and multi-transfer journeys are not included yet.</p>{planNote && <p className="small-muted">{planNote}</p>}</div>}
        {renderPlanResults()}
              {planSelectedJourney && <div className="plan-results"><div className="subsection-head"><div><h3>{planSelectedJourney.busNumber} · Stop sequence</h3><p>{planSelectedJourney.fromStop} → {planSelectedJourney.toStop}</p></div><button type="button" className="outline-button" onClick={() => { setPlanSelectedJourney(null); setPlanJourneyStops([]); }}>Close</button></div>{planJourneyStopsLoading ? <div className="loading-panel">Loading stops…</div> : planJourneyStops.length ? renderJourneyStopList(planJourneyStops) : <div className="empty-box">No stop sequence was returned for this journey.</div>}</div>}
      </section>

      <section className="quick-actions-section"><div className="section-title-row"><div><span className="overline">QUICK ACTIONS</span><h2>Get where you need to go.</h2></div></div><div className="quick-action-grid">
        <button type="button" className="quick-action" onClick={findMyLocation}><span className="quick-icon">⌖</span><strong>Nearby stops</strong><small>{loadingLocation ? "Finding your location…" : "See stops around you"}</small><b>Explore nearby ↗</b></button>
        <button type="button" className="quick-action" onClick={() => navigate("plan")}><span className="quick-icon">⇄</span><strong>Plan a journey</strong><small>Search buses from A to B</small><b>Plan trip ↗</b></button>
        <button type="button" className="quick-action" onClick={() => navigate("routes")}><span className="quick-icon">▤</span><strong>All routes</strong><small>Search route number or name</small><b>Browse routes ↗</b></button>
        <button type="button" className="quick-action" onClick={() => navigate("night")}><span className="quick-icon">☾</span><strong>Night buses</strong><small>Explore late-hour services</small><b>View night routes ↗</b></button>
      </div></section>

      <section className="nearby-section">
        <div className="section-title-row"><div><span className="overline">NEAR YOU</span><h2>Stops around you.</h2><p>{location ? "Sorted by distance from your current location." : "Allow location access to see the closest stops."}</p></div><button type="button" className="outline-button" onClick={findMyLocation}>{loadingLocation ? "Finding…" : "Find stops near me"}</button></div>
        {locationStatus && <p className="location-status" role="status">{locationStatus}</p>}
        {nearbyLoading ? <div className="loading-panel">Finding nearby stops…</div> : location && nearbyStops.length ? <div className="stop-card-grid">{nearbyStops.slice(0, 6).map((stop) => renderStopCard(stop, true))}</div> : <div className="inline-empty"><span className="inline-empty-icon">⌖</span><div><strong>Find nearby bus stops</strong><p>Location is optional. You can also search by stop name.</p></div><button type="button" className="primary-button small-button" onClick={findMyLocation}>Use my location</button></div>}
      </section>

      {networkStats && <section className="network-section"><div className="section-title-row"><div><span className="overline">THE DATASET</span><h2>Chennai MTC at a glance.</h2><p>Counts reflect the loaded feed records, not unique route numbers or live buses.</p></div></div><div className="stats-grid">{networkStats.map((stat) => <div className="stat-card" key={stat.label}><strong>{stat.value}</strong><span>{stat.label}</span></div>)}</div></section>}

      <section className="popular-section"><div className="section-title-row"><div><span className="overline">START EXPLORING</span><h2>Popular stops.</h2><p>Shortcuts search the loaded stop index for matching names.</p></div><button type="button" className="text-button" onClick={() => navigate("stops")}>All stops →</button></div><div className="popular-stop-grid">{["Tambaram", "Koyambedu", "Broadway", "T. Nagar", "Velachery", "Adyar B.S."].map((name) => <button type="button" key={name} onClick={() => { setStopQuery(name); setStopOffset(0); setStops([]); setSelectedStop(null); setView("stops"); }}><span className="popular-stop-icon">⌖</span><span><strong>{name}</strong><small>Search matching stops</small></span><b>↗</b></button>)}</div></section>

      <section className="popular-routes-section"><div className="section-title-row"><div><span className="overline">ROUTE DIRECTORY</span><h2>Look up a route.</h2><p>Jump into a route number and inspect its scheduled trips.</p></div><button type="button" className="text-button" onClick={() => navigate("routes")}>Browse routes →</button></div><div className="route-shortcuts">{["29A", "95", "70V", "91", "570", "101", "6D", "102K"].map((number) => <button type="button" key={number} onClick={() => quickRouteSearch(number)}>{number}<span>↗</span></button>)}</div></section>

      <section className="how-section"><div className="section-title-row"><div><span className="overline">HOW IT WORKS</span><h2>Three steps to a better trip.</h2></div></div><div className="how-grid"><article><span>01</span><h3>Tell us where you’re going</h3><p>Search a route number or stop, or enter your boarding point and destination.</p></article><article><span>02</span><h3>See timings and stops</h3><p>Explore scheduled trips, stop sequences, and available intermediate timings.</p></article><article><span>03</span><h3>Confirm before you travel</h3><p>Schedules can change. Check the current MTC information before depending on a particular departure.</p></article></div></section>
    </>;
  }

  function renderRoutesView() {
    if (selectedRoute) return renderRouteDetails();
    return <section className="catalog-view"><div className="page-heading"><span className="overline">CHENNAI MTC</span><h1>{view === "night" ? "Night bus services" : "All bus routes"}</h1><p>{view === "night" ? "Routes with scheduled trips departing between 9 PM and 4:30 AM in the loaded feed." : "Browse the loaded route index by bus number or destination."}</p></div>
      <div className="catalog-tools"><label className="catalog-search"><span>⌕</span><input value={routeQuery} onChange={(event) => { setRouteQuery(event.target.value); setRouteOffset(0); setRoutes([]); }} placeholder="Search by route number or destination" /></label><div className="filter-chips"><button type="button" className={routeCategory === "all" ? "active" : ""} onClick={() => { setRouteCategory("all"); setRouteOffset(0); setRoutes([]); }}>All routes</button><button type="button" className={routeCategory === "night" ? "active" : ""} onClick={() => { setRouteCategory("night"); setRouteOffset(0); setRoutes([]); }}>Night service</button><button type="button" className={routeCategory === "frequent" ? "active" : ""} onClick={() => { setRouteCategory("frequent"); setRouteOffset(0); setRoutes([]); }}>High trip count</button></div></div>
      <div className="catalog-meta"><strong>{routeCount.toLocaleString("en-IN")} matching route entries</strong><span>Feed records may include multiple variants of a route number.</span></div>
      {apiError && <div className="warning-box">{apiError}</div>}
      {routesLoading && routes.length === 0 ? <div className="loading-panel">Loading route directory…</div> : routes.length ? <div className="route-card-grid">{routes.map(renderRouteCard)}</div> : <div className="empty-box"><h3>No routes found</h3><p>Try another route number or destination.</p></div>}
      {routesLoading && routes.length > 0 && <p className="loading-inline">Loading more routes…</p>}
      {routeHasMore && !routesLoading && <div className="load-more-wrap"><button type="button" className="outline-button" onClick={() => setRouteOffset((value) => value + 30)}>Load more routes</button></div>}
    </section>;
  }

  function renderStopsView() {
    if (selectedStop) return renderStopDetails();
    return <section className="catalog-view"><div className="page-heading"><span className="overline">CHENNAI MTC</span><h1>Find a bus stop.</h1><p>Search by stop name, or use your location to sort nearby stops first.</p></div>
      <div className="catalog-tools"><label className="catalog-search"><span>⌕</span><input value={stopQuery} onChange={(event) => { setStopQuery(event.target.value); setStopOffset(0); setStops([]); }} placeholder="Search bus stop" /></label><button type="button" className="primary-button" onClick={findMyLocation}>{loadingLocation ? "Finding location…" : "⌖ Find near me"}</button></div>
      {location && !stopQuery.trim() && <p className="location-status">{locationStatus} Results are sorted by distance.</p>}
      <div className="catalog-meta"><strong>{stopCount.toLocaleString("en-IN")} matching stop records</strong><span>Some closely located stops may have similar names.</span></div>
      {stopsLoading && stops.length === 0 ? <div className="loading-panel">Loading bus stops…</div> : stops.length ? <div className="stop-card-grid">{stops.map((stop) => renderStopCard(stop))}</div> : <div className="empty-box"><h3>No matching stops</h3><p>Try another spelling or remove the search query.</p></div>}
      {stopsLoading && stops.length > 0 && <p className="loading-inline">Loading more stops…</p>}
      {stopHasMore && !stopsLoading && <div className="load-more-wrap"><button type="button" className="outline-button" onClick={() => setStopOffset((value) => value + 30)}>Load more stops</button></div>}
    </section>;
  }

  function renderPlanView() {
    return <section className="catalog-view plan-page"><div className="page-heading"><span className="overline">CHENNAI MTC</span><h1>Plan your journey.</h1><p>Choose the boarding stop and destination. We’ll search for direct buses first, then look for a connection with one transfer if needed.</p></div>
      <form className="planner-card planner-card-page" onSubmit={submitPlan}>
        <StopPicker label="From" value={fromText} selected={fromStop} placeholder="Search boarding stop" onInput={updatePlanFromText} onPick={selectPlanFromStop} />
        <button type="button" className="swap-button" aria-label="Swap start and destination" onClick={swapPlanStops}>⇄</button>
        <StopPicker label="To" value={toText} selected={toStop} placeholder="Search destination stop" onInput={updatePlanToText} onPick={selectPlanToStop} />
        <button className="primary-button planner-submit" type="submit" disabled={planLoading}>{planLoading ? "Finding buses…" : "Find buses →"}</button>
      </form>
      {planError && <div className="warning-box plan-message" role="alert">{planError}</div>}
      {planSearched && !planLoading && !planError && planJourneys.length === 0 && <div className="empty-box plan-no-results" role="status"><h3>No direct or one-transfer journey found</h3><p>The timetable does not show a direct bus or a feasible one-transfer connection for these exact stop records. Try choosing another nearby stop from the suggestions. Walking between nearby stop IDs and multi-transfer journeys are not included yet.</p>{planNote && <p className="small-muted">{planNote}</p>}</div>}
      {renderPlanResults()}
            {planSelectedJourney && <div className="plan-results"><div className="subsection-head"><div><h3>{planSelectedJourney.busNumber} · Stop sequence</h3><p>{planSelectedJourney.fromStop} → {planSelectedJourney.toStop}</p></div><button type="button" className="outline-button" onClick={() => { setPlanSelectedJourney(null); setPlanJourneyStops([]); }}>Close</button></div>{planJourneyStopsLoading ? <div className="loading-panel">Loading stops…</div> : planJourneyStops.length ? renderJourneyStopList(planJourneyStops) : <div className="empty-box">No stop sequence was returned for this journey.</div>}</div>}
    </section>;
  }

  return <main className="site-shell">
    <div className="announcement-strip"><span className={`api-light ${apiOnline ? "online" : "offline"}`}></span>{apiOnline ? "Chennai bus schedule index connected" : "Bus data API is offline"}<span className="strip-separator">·</span>Timetable data is scheduled, not live GPS</div>
    <header className="site-header">
      <button type="button" className="site-brand" onClick={() => navigate("home")}><span className="brand-mark">B</span><span><strong>BusFinder</strong><small>CHENNAI</small></span></button>
      <nav className="desktop-nav" aria-label="Main navigation"><button className={view === "home" ? "active" : ""} onClick={() => navigate("home")}>Home</button><button className={view === "routes" ? "active" : ""} onClick={() => navigate("routes")}>All routes</button><button className={view === "stops" ? "active" : ""} onClick={() => navigate("stops")}>Bus stops</button><button className={view === "night" ? "active" : ""} onClick={() => navigate("night")}>Night buses</button><button className={view === "plan" ? "active" : ""} onClick={() => navigate("plan")}>Plan a journey</button></nav>
      <button type="button" className="header-location-button" onClick={findMyLocation}>⌖ <span>Near me</span></button>
    </header>

    {apiError && <div className="global-error" role="alert">{apiError}<button type="button" onClick={() => setApiError("")}>Dismiss</button></div>}

    {view === "home" && renderHome()}
    {view === "routes" && renderRoutesView()}
    {view === "night" && renderRoutesView()}
    {view === "stops" && renderStopsView()}
    {view === "plan" && renderPlanView()}

    <section className="source-notice"><span className="notice-icon">i</span><p><strong>Timetable notice.</strong> This is an independent Chennai bus information project, not an official MTC app. It uses an unofficial GTFS dataset; schedules may be incomplete or change. Confirm important departures with official MTC information before travelling.</p></section>
    <footer className="site-footer"><div className="footer-top"><button type="button" className="site-brand" onClick={() => navigate("home")}><span className="brand-mark">B</span><span><strong>BusFinder</strong><small>CHENNAI</small></span></button><div className="footer-nav"><button onClick={() => navigate("routes")}>Routes</button><button onClick={() => navigate("stops")}>Stops</button><button onClick={() => navigate("night")}>Night buses</button><button onClick={() => navigate("plan")}>Journey planner</button></div></div><div className="footer-bottom"><span>Independent project · Not affiliated with MTC or any government body</span><span>{health?.dataset?.feedPublisher ? `Data publisher: ${health.dataset.feedPublisher}` : "Chennai timetable guide"}</span></div></footer>
    <nav className="mobile-bottom-nav" aria-label="Mobile navigation"><button className={view === "home" ? "active" : ""} onClick={() => navigate("home")}><span>⌂</span>Home</button><button className={view === "routes" ? "active" : ""} onClick={() => navigate("routes")}><span>▤</span>Routes</button><button className={view === "stops" ? "active" : ""} onClick={() => navigate("stops")}><span>⌖</span>Stops</button><button className={view === "plan" ? "active" : ""} onClick={() => navigate("plan")}><span>⇄</span>Plan</button></nav>
    <ChatWidget apiBase={API_BASE} />
  </main>;
}

export default App;
