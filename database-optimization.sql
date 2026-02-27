-- ===================================================
-- Aviation Dashboard - Database Optimization Queries
-- Run these in Supabase SQL Editor for better performance
-- ===================================================

-- 1. CREATE INDEXES FOR FASTER QUERIES
-- ===================================================

-- Index on snapshot_time (most common filter/sort)
CREATE INDEX IF NOT EXISTS idx_flights_snapshot_time 
ON flights(snapshot_time DESC);

-- Index on callsign for airline analytics
CREATE INDEX IF NOT EXISTS idx_flights_callsign 
ON flights(callsign);

-- Index on origin_country for geographic queries
CREATE INDEX IF NOT EXISTS idx_flights_origin_country 
ON flights(origin_country);

-- Index on on_ground status for filtering
CREATE INDEX IF NOT EXISTS idx_flights_on_ground 
ON flights(on_ground);

-- Composite index for common query patterns
CREATE INDEX IF NOT EXISTS idx_flights_time_ground 
ON flights(snapshot_time DESC, on_ground);

-- ===================================================
-- 2. USEFUL VIEWS FOR METABASE
-- ===================================================

-- View: Latest flights (last 5 minutes)
CREATE OR REPLACE VIEW latest_flights AS
SELECT *
FROM flights
WHERE snapshot_time >= NOW() - INTERVAL '5 minutes'
ORDER BY snapshot_time DESC;

-- View: Active airborne flights
CREATE OR REPLACE VIEW active_airborne AS
SELECT *
FROM flights
WHERE on_ground = false
  AND snapshot_time >= NOW() - INTERVAL '10 minutes'
ORDER BY altitude DESC;

-- View: Flight statistics by country
CREATE OR REPLACE VIEW country_stats AS
SELECT 
  origin_country,
  COUNT(*) as total_flights,
  COUNT(CASE WHEN on_ground = false THEN 1 END) as airborne,
  COUNT(CASE WHEN on_ground = true THEN 1 END) as grounded,
  ROUND(AVG(CASE WHEN altitude IS NOT NULL THEN altitude END)::numeric, 2) as avg_altitude,
  ROUND(AVG(CASE WHEN velocity IS NOT NULL THEN velocity END)::numeric, 2) as avg_velocity,
  MAX(snapshot_time) as last_seen
FROM flights
WHERE snapshot_time >= NOW() - INTERVAL '1 hour'
GROUP BY origin_country
ORDER BY total_flights DESC;

-- View: Airline activity (extracted from callsign)
CREATE OR REPLACE VIEW airline_stats AS
SELECT 
  SUBSTRING(callsign FROM 1 FOR 3) as airline_code,
  COUNT(*) as flight_count,
  COUNT(DISTINCT icao24) as unique_aircraft,
  COUNT(CASE WHEN on_ground = false THEN 1 END) as airborne,
  ROUND(AVG(altitude)::numeric, 2) as avg_altitude,
  MAX(snapshot_time) as last_updated
FROM flights
WHERE callsign IS NOT NULL
  AND callsign != ''
  AND snapshot_time >= NOW() - INTERVAL '1 hour'
GROUP BY SUBSTRING(callsign FROM 1 FOR 3)
ORDER BY flight_count DESC;

-- ===================================================
-- 3. DATA CLEANUP QUERIES
-- ===================================================

-- Delete flights older than 24 hours (run periodically)
-- WARNING: Only run this if you don't need historical data
/*
DELETE FROM flights
WHERE snapshot_time < NOW() - INTERVAL '24 hours';
*/

-- Find and remove duplicate entries
-- (same aircraft, same time, same position)
/*
DELETE FROM flights a
USING flights b
WHERE a.id > b.id
  AND a.icao24 = b.icao24
  AND a.snapshot_time = b.snapshot_time
  AND a.latitude = b.latitude
  AND a.longitude = b.longitude;
*/

-- ===================================================
-- 4. ANALYTICS QUERIES
-- ===================================================

-- Top 10 busiest airlines (last hour)
SELECT 
  SUBSTRING(callsign FROM 1 FOR 3) as airline,
  COUNT(*) as flights,
  COUNT(DISTINCT icao24) as aircraft
FROM flights
WHERE callsign IS NOT NULL
  AND snapshot_time >= NOW() - INTERVAL '1 hour'
GROUP BY SUBSTRING(callsign FROM 1 FOR 3)
ORDER BY flights DESC
LIMIT 10;

-- Flights by region
SELECT 
  CASE 
    WHEN origin_country IN ('United States', 'Canada', 'Mexico') THEN 'North America'
    WHEN origin_country IN ('Brazil', 'Argentina', 'Chile', 'Colombia', 'Peru') THEN 'South America'
    WHEN origin_country IN ('United Kingdom', 'Germany', 'France', 'Spain', 'Italy', 'Netherlands') THEN 'Europe'
    WHEN origin_country IN ('China', 'Japan', 'South Korea', 'India', 'Singapore', 'Thailand') THEN 'Asia'
    WHEN origin_country IN ('United Arab Emirates', 'Saudi Arabia', 'Qatar', 'Israel') THEN 'Middle East'
    WHEN origin_country IN ('Egypt', 'South Africa', 'Kenya', 'Nigeria') THEN 'Africa'
    WHEN origin_country IN ('Australia', 'New Zealand') THEN 'Oceania'
    ELSE 'Other'
  END as region,
  COUNT(*) as flights
FROM flights
WHERE snapshot_time >= NOW() - INTERVAL '1 hour'
GROUP BY region
ORDER BY flights DESC;

-- Altitude distribution
SELECT 
  CASE 
    WHEN altitude < 1000 THEN '0-1km'
    WHEN altitude < 3000 THEN '1-3km'
    WHEN altitude < 5000 THEN '3-5km'
    WHEN altitude < 8000 THEN '5-8km'
    WHEN altitude < 12000 THEN '8-12km'
    ELSE '12km+'
  END as altitude_range,
  COUNT(*) as count
FROM flights
WHERE altitude IS NOT NULL
  AND on_ground = false
  AND snapshot_time >= NOW() - INTERVAL '30 minutes'
GROUP BY altitude_range
ORDER BY MIN(altitude);

-- Speed distribution
SELECT 
  CASE 
    WHEN velocity < 50 THEN '0-50 m/s'
    WHEN velocity < 100 THEN '50-100 m/s'
    WHEN velocity < 150 THEN '100-150 m/s'
    WHEN velocity < 200 THEN '150-200 m/s'
    WHEN velocity < 250 THEN '200-250 m/s'
    ELSE '250+ m/s'
  END as speed_range,
  COUNT(*) as count
FROM flights
WHERE velocity IS NOT NULL
  AND snapshot_time >= NOW() - INTERVAL '30 minutes'
GROUP BY speed_range
ORDER BY MIN(velocity);

-- ===================================================
-- 5. PERFORMANCE MONITORING
-- ===================================================

-- Check table size
SELECT 
  pg_size_pretty(pg_total_relation_size('flights')) as total_size,
  pg_size_pretty(pg_relation_size('flights')) as table_size,
  pg_size_pretty(pg_indexes_size('flights')) as indexes_size;

-- Index usage statistics
SELECT 
  schemaname,
  tablename,
  indexname,
  idx_scan as index_scans,
  idx_tup_read as tuples_read,
  idx_tup_fetch as tuples_fetched
FROM pg_stat_user_indexes
WHERE tablename = 'flights'
ORDER BY idx_scan DESC;

-- Row count by time period
SELECT 
  DATE_TRUNC('hour', snapshot_time) as hour,
  COUNT(*) as rows
FROM flights
WHERE snapshot_time >= NOW() - INTERVAL '24 hours'
GROUP BY hour
ORDER BY hour DESC;

-- ===================================================
-- 6. AUTOMATED CLEANUP (Optional)
-- ===================================================

-- Create function to auto-delete old data
CREATE OR REPLACE FUNCTION cleanup_old_flights()
RETURNS void AS $$
BEGIN
  DELETE FROM flights
  WHERE snapshot_time < NOW() - INTERVAL '7 days';
END;
$$ LANGUAGE plpgsql;

-- Schedule cleanup (requires pg_cron extension)
-- Run daily at 2 AM
/*
SELECT cron.schedule('cleanup-flights', '0 2 * * *', 'SELECT cleanup_old_flights();');
*/

-- ===================================================
-- 7. REAL-TIME SUBSCRIPTIONS
-- ===================================================

-- Enable real-time for the flights table (if not already enabled)
-- Run in Supabase SQL Editor:
/*
ALTER PUBLICATION supabase_realtime ADD TABLE flights;
*/

-- ===================================================
-- 8. TABLE STATISTICS
-- ===================================================

-- Get detailed table info
SELECT 
  COUNT(*) as total_flights,
  COUNT(DISTINCT icao24) as unique_aircraft,
  COUNT(DISTINCT origin_country) as countries,
  COUNT(DISTINCT SUBSTRING(callsign FROM 1 FOR 3)) as airlines,
  MIN(snapshot_time) as oldest_record,
  MAX(snapshot_time) as newest_record,
  COUNT(CASE WHEN on_ground THEN 1 END) as grounded,
  COUNT(CASE WHEN NOT on_ground THEN 1 END) as airborne
FROM flights;

-- ===================================================
-- NOTES
-- ===================================================
-- 
-- 1. Run indexes first for better query performance
-- 2. Use views in Metabase instead of writing queries from scratch
-- 3. Set up automated cleanup if your database grows too large
-- 4. Monitor index usage to ensure they're being used
-- 5. Adjust time intervals based on your Airflow update frequency
-- 
-- ===================================================
