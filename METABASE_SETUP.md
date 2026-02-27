# 📊 Metabase Setup Guide for Aviation Dashboard

## Overview
Metabase is a powerful open-source BI tool that will connect directly to your Supabase PostgreSQL database to create interactive dashboards and analytics.

---

## 🚀 Quick Start

### Option 1: Docker Setup (Recommended)

#### Prerequisites
- Docker Desktop installed on Windows
- Your Supabase credentials from `.env` file

#### Step 1: Start Metabase
```powershell
# From the aviation project directory
docker-compose -f docker-compose.metabase.yml up -d
```

#### Step 2: Access Metabase
1. Open browser: `http://localhost:3002`
2. Wait 30-60 seconds for Metabase to initialize
3. You'll see the setup wizard

#### Step 3: Initial Setup
1. **Create Admin Account**
   - Email: your-email@example.com
   - Password: (choose a secure password)
   - Name: Your Name

2. **Skip** "Add your data" (we'll do this next)

3. **Skip** usage tracking (optional)

---

## 🔌 Connect Metabase to Supabase

### Step 1: Get Supabase Database Credentials

1. Go to your Supabase Dashboard: https://app.supabase.com
2. Select your project: `byqogrtvzlftxialfbhf`
3. Go to **Settings** → **Database**
4. Note down:
   - **Host**: `db.byqogrtvzlftxialfbhf.supabase.co`
   - **Database name**: `postgres`
   - **Port**: `5432`
   - **User**: `postgres`
   - **Password**: (your database password, NOT the anon key)

> ⚠️ **Important**: You need the database password (from Supabase settings), not the anon API key from `.env`

### Step 2: Add Database in Metabase

1. In Metabase, click **Settings** (gear icon) → **Admin Settings**
2. Click **Databases** → **Add Database**
3. Fill in the connection details:

```
Database type: PostgreSQL
Name: Aviation Supabase
Host: db.byqogrtvzlftxialfbhf.supabase.co
Port: 5432
Database name: postgres
Username: postgres
Password: [Your Supabase DB password]
```

4. **Advanced Options**:
   - SSL Mode: `require` (important for Supabase)
   - Schema: `public`

5. Click **Save**

6. Metabase will test the connection and sync your `flights` table

---

## 📈 Creating Your Aviation Dashboards

### Dashboard 1: Active Flights Overview

#### 1. Active Flights Count
**Type**: Number (Big Number)
```sql
SELECT COUNT(*) as active_flights
FROM flights
WHERE snapshot_time >= NOW() - INTERVAL '5 minutes'
AND on_ground = false
```

#### 2. Total Flights (Last Hour)
**Type**: Number
```sql
SELECT COUNT(*) as total_flights
FROM flights
WHERE snapshot_time >= NOW() - INTERVAL '1 hour'
```

#### 3. Flights Timeline
**Type**: Line Chart
```sql
SELECT 
  DATE_TRUNC('minute', snapshot_time) as time,
  COUNT(*) as flight_count,
  SUM(CASE WHEN on_ground THEN 1 ELSE 0 END) as grounded,
  SUM(CASE WHEN NOT on_ground THEN 1 ELSE 0 END) as airborne
FROM flights
WHERE snapshot_time >= NOW() - INTERVAL '24 hours'
GROUP BY DATE_TRUNC('minute', snapshot_time)
ORDER BY time
```

---

### Dashboard 2: Airline Analytics

#### 1. Top 10 Airlines by Active Flights
**Type**: Bar Chart (Horizontal)
```sql
SELECT 
  COALESCE(SUBSTRING(callsign FROM '^[A-Z]{3}'), 'UNKNOWN') as airline_code,
  COUNT(*) as flight_count
FROM flights
WHERE snapshot_time >= NOW() - INTERVAL '1 hour'
AND callsign IS NOT NULL
GROUP BY airline_code
ORDER BY flight_count DESC
LIMIT 10
```

#### 2. Airline Distribution
**Type**: Donut Chart
```sql
SELECT 
  COALESCE(SUBSTRING(callsign FROM '^[A-Z]{3}'), 'UNKNOWN') as airline,
  COUNT(*) as flights
FROM flights
WHERE snapshot_time >= NOW() - INTERVAL '2 hours'
GROUP BY airline
ORDER BY flights DESC
LIMIT 15
```

#### 3. Flights per Country
**Type**: Horizontal Bar Chart
```sql
SELECT 
  origin_country,
  COUNT(*) as flight_count
FROM flights
WHERE snapshot_time >= NOW() - INTERVAL '1 hour'
GROUP BY origin_country
ORDER BY flight_count DESC
LIMIT 20
```

---

### Dashboard 3: Geographic Insights

#### 1. Flights by Region
**Type**: Bar Chart
```sql
SELECT 
  CASE 
    WHEN origin_country IN ('United States', 'Canada', 'Mexico') THEN 'North America'
    WHEN origin_country IN ('Brazil', 'Argentina', 'Chile', 'Colombia') THEN 'South America'
    WHEN origin_country IN ('United Kingdom', 'Germany', 'France', 'Spain', 'Italy') THEN 'Europe'
    WHEN origin_country IN ('China', 'Japan', 'South Korea', 'India', 'Singapore') THEN 'Asia'
    WHEN origin_country IN ('Australia', 'New Zealand') THEN 'Oceania'
    WHEN origin_country IN ('Egypt', 'South Africa', 'Kenya', 'Nigeria') THEN 'Africa'
    ELSE 'Other'
  END as region,
  COUNT(*) as flights
FROM flights
WHERE snapshot_time >= NOW() - INTERVAL '2 hours'
GROUP BY region
ORDER BY flights DESC
```

#### 2. Average Altitude by Country
**Type**: Bar Chart
```sql
SELECT 
  origin_country,
  ROUND(AVG(altitude)::numeric, 2) as avg_altitude,
  COUNT(*) as flight_count
FROM flights
WHERE snapshot_time >= NOW() - INTERVAL '1 hour'
AND altitude IS NOT NULL
AND on_ground = false
GROUP BY origin_country
HAVING COUNT(*) >= 5
ORDER BY avg_altitude DESC
LIMIT 15
```

#### 3. Speed Distribution
**Type**: Histogram
```sql
SELECT 
  ROUND(velocity::numeric, 0) as speed_ms,
  COUNT(*) as count
FROM flights
WHERE snapshot_time >= NOW() - INTERVAL '1 hour'
AND velocity IS NOT NULL
AND on_ground = false
GROUP BY speed_ms
ORDER BY speed_ms
```

---

### Dashboard 4: Operational Metrics

#### 1. On-Ground vs Airborne Ratio
**Type**: Pie Chart
```sql
SELECT 
  CASE WHEN on_ground THEN 'On Ground' ELSE 'Airborne' END as status,
  COUNT(*) as count
FROM flights
WHERE snapshot_time >= NOW() - INTERVAL '30 minutes'
GROUP BY on_ground
```

#### 2. Flight Activity Heatmap (by hour)
**Type**: Line Chart
```sql
SELECT 
  EXTRACT(HOUR FROM snapshot_time) as hour,
  COUNT(*) as flights
FROM flights
WHERE snapshot_time >= NOW() - INTERVAL '24 hours'
GROUP BY hour
ORDER BY hour
```

#### 3. Highest Flying Aircraft
**Type**: Table
```sql
SELECT 
  callsign,
  icao24,
  origin_country,
  ROUND(altitude::numeric, 0) as altitude_m,
  ROUND((altitude * 3.28084)::numeric, 0) as altitude_ft,
  snapshot_time
FROM flights
WHERE snapshot_time >= NOW() - INTERVAL '30 minutes'
AND altitude IS NOT NULL
ORDER BY altitude DESC
LIMIT 20
```

---

## 🎨 Dashboard Creation Steps

1. **Create New Dashboard**
   - Click **+** → **New Dashboard**
   - Name it: "Aviation Real-Time Analytics"

2. **Add Questions** (Charts)
   - Click **+** → **Question**
   - Choose "Native Query" for custom SQL
   - Paste the SQL from above
   - Choose visualization type
   - Save to dashboard

3. **Arrange Layout**
   - Drag cards to arrange
   - Resize by dragging corners
   - Use grid layout for alignment

4. **Auto-Refresh**
   - Edit dashboard
   - Click settings icon
   - Set "Auto-refresh": Every 1 minute

5. **Filters** (Optional)
   - Add time range filter
   - Add country filter
   - Add airline filter

---

## 🔄 Advanced Features

### Real-Time Updates
Set dashboard auto-refresh:
1. Edit Dashboard
2. **Dashboard Settings** → **Auto Refresh**
3. Select: **1 minute** or **30 seconds**

### Alerts
Create email alerts for metrics:
1. Open any question
2. Click **…** → **Get Alerts**
3. Set conditions (e.g., "Active flights > 1000")
4. Add email recipients

### Sharing
- **Public Link**: Share dashboard with team (read-only)
- **Subscriptions**: Email dashboard snapshots daily/weekly
- **Embedding**: Embed in other apps (with Metabase Pro)

---

## 📍 Map Visualization (Requires Plugin)

For geographic visualization, you'll need to:

1. **Create Scatter Plot on Map**
```sql
SELECT 
  latitude,
  longitude,
  callsign,
  altitude,
  origin_country
FROM flights
WHERE snapshot_time >= NOW() - INTERVAL '5 minutes'
AND latitude IS NOT NULL
AND longitude IS NOT NULL
```

2. **Configure Map**
   - Visualization: Map
   - Latitude field: `latitude`
   - Longitude field: `longitude`
   - Metric: Count or Altitude (for bubble size)

---

## 🛠️ Troubleshooting

### Connection Issues
- ✅ Check Supabase database password (not API key)
- ✅ Ensure SSL mode is set to "require"
- ✅ Verify host: `db.byqogrtvzlftxialfbhf.supabase.co`
- ✅ Check Supabase allows external connections

### Docker Issues
```powershell
# View logs
docker logs aviation-metabase

# Restart Metabase
docker-compose -f docker-compose.metabase.yml restart

# Stop Metabase
docker-compose -f docker-compose.metabase.yml down
```

### Performance Optimization
1. **Add Index on snapshot_time**:
```sql
CREATE INDEX idx_flights_snapshot_time ON flights(snapshot_time DESC);
CREATE INDEX idx_flights_callsign ON flights(callsign);
CREATE INDEX idx_flights_origin_country ON flights(origin_country);
```

2. Run in Supabase SQL Editor

---

## 🎯 Next Steps

1. ✅ Start Metabase with Docker
2. ✅ Connect to Supabase database
3. ✅ Create dashboards using SQL queries above
4. ✅ Set up auto-refresh (1 minute)
5. ✅ Share with team
6. ✅ Set up alerts for key metrics

---

## 📚 Resources

- Metabase Documentation: https://metabase.com/docs
- SQL Query Reference: https://metabase.com/learn/sql-questions
- Supabase Connection: https://supabase.com/docs/guides/database

---

## ⚙️ Alternative: Metabase Cloud

Don't want to run Docker?

1. Go to: https://metabase.com/start
2. Sign up for free cloud account
3. Connect to Supabase using same credentials
4. No installation needed!

**Pricing**: Free tier available, paid plans for teams

---

Enjoy your Aviation Analytics Dashboard! ✈️📊
