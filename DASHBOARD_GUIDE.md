# 🛫 Aviation Dashboard - Quick Start Guide

## Overview
This project provides **TWO powerful dashboards** for your aviation data:

1. **React Dashboard** - Real-time embedded analytics in your app
2. **Metabase** - Professional BI tool for deep data analysis

---

## 🚀 Part 1: React Dashboard (Integrated)

### Start the Development Server

```powershell
npm run dev
```

Then open: `http://localhost:5173`

### Features

#### 📊 Analytics View
- **Stats Cards**: Active flights, countries, avg altitude, avg velocity
- **Timeline Chart**: Flight activity over time (airborne vs grounded)
- **Top 10 Airlines**: Bar chart showing busiest airlines
- **Airline Distribution**: Pie chart of market share
- **Flights per Country**: Horizontal bar chart

#### 🗺️ Geographic View
- **Flights by Region**: North America, Europe, Asia, etc.
- **Average Altitude by Country**: See which countries fly highest
- **Flight Positions Map**: Scatter plot of all active flights (lat/lon)

#### 📋 Data Table View
- Sortable columns (click headers)
- Pagination (20 flights per page)
- Detailed flight information
- Real-time status indicators

### Auto-Refresh
- Supabase real-time subscriptions (instant updates)
- 30-second polling fallback
- Manual refresh button

---

## 📊 Part 2: Metabase Setup (Professional BI)

### Step 1: Prerequisites
✅ Docker Desktop installed and running on Windows
✅ Supabase database credentials

### Step 2: Start Metabase

```powershell
# From the aviation project directory
docker-compose -f docker-compose.metabase.yml up -d
```

Wait 30-60 seconds for initialization.

### Step 3: Access Metabase

Open browser: **http://localhost:3002**

### Step 4: Initial Setup

1. **Create Admin Account**
   - Email: your-email@example.com
   - Password: (choose secure password)
   - Name: Your Name

2. Skip "Add your data" for now
3. Skip usage tracking

### Step 5: Connect to Supabase

1. Go to Supabase Dashboard: https://app.supabase.com
2. Select project: `byqogrtvzlftxialfbhf`
3. Settings → Database → Connection Info
4. Note the **database password** (different from API key)

In Metabase:
1. Admin Settings → Databases → Add Database
2. Fill in:
   ```
   Type: PostgreSQL
   Name: Aviation Supabase
   Host: db.byqogrtvzlftxialfbhf.supabase.co
   Port: 5432
   Database: postgres
   Username: postgres
   Password: [Your DB password]
   SSL Mode: require ✅ (important!)
   ```

### Step 6: Create Dashboards

See [METABASE_SETUP.md](METABASE_SETUP.md) for:
- 20+ ready-to-use SQL queries
- Dashboard templates
- Chart configurations
- Geographic visualizations
- Auto-refresh setup

---

## 🎨 Dashboard Comparison

| Feature | React Dashboard | Metabase |
|---------|----------------|----------|
| **Speed** | ⚡ Instant | Fast (1-2s) |
| **Real-time** | ✅ Live updates | ⏱️ Auto-refresh (1 min) |
| **Customization** | 🔧 Code required | 🖱️ Click & drag |
| **Charts** | 8 pre-built | ♾️ Unlimited |
| **SQL Queries** | ❌ Not needed | ✅ Full power |
| **Sharing** | 🔗 Web link | 📧 Email, embed, PDF |
| **Mobile** | ✅ Responsive | ✅ Responsive |
| **Best For** | Daily monitoring | Deep analytics |

---

## 📈 Available Visualizations

### React Dashboard
✅ Total flights count  
✅ Airborne vs grounded ratio  
✅ Active countries & airlines  
✅ Average altitude & velocity  
✅ Timeline (last hour activity)  
✅ Top 10 airlines (bar chart)  
✅ Airline distribution (pie chart)  
✅ Flights per country (bar chart)  
✅ Flights by region (bar chart)  
✅ Average altitude by country  
✅ Geographic scatter plot (lat/lon)  
✅ Sortable data table with pagination  

### Metabase (Additional)
✅ Custom time range filters  
✅ Flight speed distributions  
✅ Busiest air routes  
✅ Historical trend analysis  
✅ Alerts & notifications  
✅ Scheduled reports  
✅ Complex SQL queries  

---

## 🔧 Configuration

### Environment Variables
Already set in `.env`:
```env
VITE_SUPABASE_URL=https://byqogrtvzlftxialfbhf.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJ...
```

### Data Refresh Rates

**React Dashboard:**
- Real-time: Instant (via Supabase subscriptions)
- Polling: Every 30 seconds
- Manual: Click refresh button

**Metabase:**
- Set dashboard auto-refresh to 1 minute
- Database sync: Every hour (automatic)

---

## 🗄️ Database Optimization

For better performance, add these indexes in Supabase SQL Editor:

```sql
-- Improve query speed
CREATE INDEX IF NOT EXISTS idx_flights_snapshot_time 
ON flights(snapshot_time DESC);

CREATE INDEX IF NOT EXISTS idx_flights_callsign 
ON flights(callsign);

CREATE INDEX IF NOT EXISTS idx_flights_origin_country 
ON flights(origin_country);

CREATE INDEX IF NOT EXISTS idx_flights_on_ground 
ON flights(on_ground);
```

---

## 🛠️ Troubleshooting

### React Dashboard Issues

**No data showing:**
1. Check `.env` file has correct Supabase credentials
2. Verify Supabase connection in browser console
3. Check `flights` table has data in Supabase dashboard

**Build errors:**
```powershell
# Clear node_modules and reinstall
rm -r node_modules
rm package-lock.json
npm install
```

### Metabase Issues

**Can't access localhost:3002:**
```powershell
# Check if Metabase is running
docker ps

# View logs
docker logs aviation-metabase

# Restart
docker-compose -f docker-compose.metabase.yml restart
```

**Connection to Supabase fails:**
- ✅ Ensure SSL mode is "require"
- ✅ Use database password, not API key
- ✅ Check Supabase allows external connections
- ✅ Verify host: `db.byqogrtvzlftxialfbhf.supabase.co`

**Stop Metabase:**
```powershell
docker-compose -f docker-compose.metabase.yml down
```

---

## 📚 Next Steps

### Enhance React Dashboard
- [ ] Add interactive map (Mapbox/Leaflet)
- [ ] Add filters (country, airline, altitude range)
- [ ] Export data to CSV
- [ ] Dark/light theme toggle

### Metabase Advanced
- [ ] Create email alerts for anomalies
- [ ] Set up weekly summary reports
- [ ] Build route density heatmaps
- [ ] Track delay patterns (when available)

### Performance
- [ ] Add database indexes (see above)
- [ ] Implement data archiving (old flights)
- [ ] Add caching layer (Redis)

---

## 🎯 Recommended Workflow

**For Daily Monitoring:**
→ Use React Dashboard (http://localhost:5173)
- Quick overview
- Real-time updates
- Beautiful UI

**For Deep Analysis:**
→ Use Metabase (http://localhost:3002)
- Custom queries
- Historical trends
- Exportable reports

**Best Practice:**
Use both! React dashboard as your "mission control" and Metabase as your "data lab"

---

## 📞 Support Resources

- **Supabase Docs**: https://supabase.com/docs
- **Metabase Docs**: https://metabase.com/docs
- **Recharts Docs**: https://recharts.org
- **OpenSky API**: https://openskynetwork.github.io/opensky-api

---

## ✨ Credits

- Data: OpenSky Network
- Database: Supabase
- Charts: Recharts
- BI Tool: Metabase
- Automation: Apache Airflow

---

**Enjoy your Aviation Analytics! ✈️📊**
