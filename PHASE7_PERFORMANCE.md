# PHASE 7 - PERFORMANCE & OPTIMIZATION - COMPLETE GUIDE

**Status**: 🟢 **OPTIMIZATION READY**  
**Technology**: Code Splitting + Caching + CDN + Compression  
**Timeline**: 1-2 days (implementation)

---

## 🎯 Phase 7 Objectives

Optimize performance across all platforms:
- ✅ Code splitting & lazy loading
- ✅ Caching strategy (HTTP + Application)
- ✅ Image optimization
- ✅ Database query optimization
- ✅ Frontend bundling optimization
- ✅ Mobile performance optimization

---

## 📊 Performance Targets

| Metric | Target | Current |
|--------|--------|---------|
| **Web - LCP** | < 2.5s | TBD |
| **Web - FID** | < 100ms | TBD |
| **Web - CLS** | < 0.1 | TBD |
| **API - P50** | < 100ms | TBD |
| **API - P99** | < 500ms | TBD |
| **Mobile - TTI** | < 3s | TBD |

---

## 🚀 1. Frontend Optimization

### Code Splitting

```typescript
// apps/web-rn/vite.config.ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor': ['react', 'react-dom'],
          'zustand': ['zustand'],
          'utils': [
            './src/utils/index.ts',
            './src/utils/api.ts',
          ],
        },
      },
    },
    // Chunk size warnings
    chunkSizeWarningLimit: 1000,
  },
});
```

### Lazy Loading Routes

```typescript
// apps/web-rn/src/App.tsx
import { lazy, Suspense } from 'react';
import LoadingSpinner from './components/LoadingSpinner';

// Lazy load screens
const DashboardScreen = lazy(() => import('./screens/DashboardScreen'));
const TeamsScreen = lazy(() => import('./screens/TeamsScreen'));
const EventsScreen = lazy(() => import('./screens/EventsScreen'));
const StatsScreen = lazy(() => import('./screens/StatsScreen'));

export default function App() {
  return (
    <Routes>
      <Route
        path="/dashboard"
        element={
          <Suspense fallback={<LoadingSpinner />}>
            <DashboardScreen />
          </Suspense>
        }
      />
      <Route
        path="/teams"
        element={
          <Suspense fallback={<LoadingSpinner />}>
            <TeamsScreen />
          </Suspense>
        }
      />
      {/* More routes... */}
    </Routes>
  );
}
```

### Image Optimization

```typescript
// Use modern formats
export const ImageOptimizer = {
  getOptimalFormat: (browser: string) => {
    if (browser.includes('Chrome')) return 'webp';
    if (browser.includes('Firefox')) return 'webp';
    return 'jpg';
  },

  generateSrcSet: (imagePath: string) => `
    ${imagePath}?size=240 240w,
    ${imagePath}?size=480 480w,
    ${imagePath}?size=720 720w,
    ${imagePath}?size=1200 1200w
  `,
};

// Usage in component
<img
  src={imagePath}
  srcSet={ImageOptimizer.generateSrcSet(imagePath)}
  sizes="(max-width: 600px) 100vw, 50vw"
  alt="Description"
/>
```

---

## 💾 2. Caching Strategy

### HTTP Caching

```typescript
// apps/api/src/middleware.ts
import { Router, Response } from 'express';

export const cacheMiddleware = (
  maxAge: number = 3600,
  public: boolean = true
) => {
  return (req: any, res: Response, next: any) => {
    if (public) {
      res.set('Cache-Control', `public, max-age=${maxAge}`);
    } else {
      res.set('Cache-Control', `private, max-age=${maxAge}`);
    }
    res.set('ETag', generateETag(res.body));
    next();
  };
};

// Apply to routes
router.get('/teams', cacheMiddleware(300), getTeams); // 5 min cache
router.get('/teams/:id/stats', cacheMiddleware(600), getTeamStats); // 10 min cache
```

### Application Caching (In-Memory)

```typescript
// apps/api/src/cache.ts
import NodeCache from 'node-cache';

class CacheService {
  private cache = new NodeCache({ stdTTL: 600 }); // 10 min default

  get<T>(key: string): T | undefined {
    return this.cache.get<T>(key);
  }

  set<T>(key: string, value: T, ttl?: number) {
    this.cache.set(key, value, ttl);
  }

  async getOrSet<T>(
    key: string,
    fn: () => Promise<T>,
    ttl?: number
  ): Promise<T> {
    const cached = this.cache.get<T>(key);
    if (cached) return cached;

    const result = await fn();
    this.cache.set(key, result, ttl);
    return result;
  }

  clear(key?: string) {
    if (key) {
      this.cache.del(key);
    } else {
      this.cache.flushAll();
    }
  }
}

export const cacheService = new CacheService();

// Usage
export const getTeamStats = async (teamId: string) => {
  return cacheService.getOrSet(
    `team:${teamId}:stats`,
    async () => {
      return await db.getTeamStats(teamId);
    },
    600 // 10 minutes
  );
};
```

### Redis Caching (Distributed)

```typescript
// apps/api/src/redis-cache.ts
import Redis from 'ioredis';

const redis = new Redis(process.env.REDIS_URL);

export const redisCache = {
  async get<T>(key: string): Promise<T | null> {
    const value = await redis.get(key);
    return value ? JSON.parse(value) : null;
  },

  async set<T>(key: string, value: T, ttl: number = 3600) {
    await redis.setex(key, ttl, JSON.stringify(value));
  },

  async invalidate(pattern: string) {
    const keys = await redis.keys(pattern);
    if (keys.length > 0) {
      await redis.del(...keys);
    }
  },
};
```

---

## ⚡ 3. Database Optimization

### Query Optimization

```typescript
// Good: Use specific fields
const team = await db.teams.findById(teamId, {
  select: ['id', 'name', 'sport', 'createdAt'],
});

// Bad: Select all fields
const team = await db.teams.findById(teamId); // * dangerous

// Use pagination
const teams = await db.teams.find()
  .limit(20)
  .offset(page * 20)
  .select(['id', 'name', 'sport']);

// Use indexes
CREATE INDEX idx_teams_coach_id ON teams(coach_id);
CREATE INDEX idx_events_team_id ON events(team_id);
CREATE INDEX idx_team_members_team_id ON team_members(team_id);
```

### Connection Pooling

```typescript
// apps/api/src/db.ts
import { Pool } from 'pg';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 20, // Max connections
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

// Monitor pool
pool.on('error', (err) => {
  console.error('Unexpected error on idle client', err);
});

export default pool;
```

---

## 📱 4. Mobile Performance

### Bundle Size Optimization

```typescript
// Use dynamic imports
const RealmManager = await import('../db/realm').then(m => m.default);

// Tree shaking - export only used functions
export { useAuth, useTeams, useEvents }; // ✅ Good
export * from './hooks'; // ❌ Bad - imports everything
```

### Memory Management

```typescript
// apps/mobile-rn/src/hooks/useRealm.ts
export const useRealm = () => {
  useEffect(() => {
    // Cleanup on unmount
    return () => {
      RealmManager.cleanup();
    };
  }, []);

  // Don't hold large arrays in state
  const teams = useRef([]); // ✅ Use ref instead of state

  return { teams: teams.current };
};
```

---

## 📦 5. Build Optimization

### Compression

```typescript
// apps/api/src/server.ts
import compression from 'compression';

app.use(compression({
  level: 6, // Balance between speed and ratio
  threshold: 1024, // Only compress > 1KB
}));
```

### Bundle Analysis

```bash
# Web
npm run build -- --analyze

# Mobile
npx react-native-bundle-analyzer
```

---

## 🔄 6. CDN Configuration

```typescript
// Use Cloudflare for static assets
// Set in vite.config.ts
export default {
  build: {
    rollupOptions: {
      output: {
        assetFileNames: '[hash].[ext]', // For cache busting
      },
    },
  },
};

// Cloudflare Cache Rules
/*
Path: /static/* → Cache everything, 30 days
Path: /api/* → No cache (Cache-Control header controls)
Path: *.js → Cache 1 year (versioned)
Path: *.css → Cache 1 year (versioned)
*/
```

---

## 📊 Monitoring Performance

### Web Vitals

```typescript
// apps/web-rn/src/utils/vitals.ts
import { getCLS, getFID, getFCP, getLCP, getTTFB } from 'web-vitals';

export const initWebVitals = () => {
  getCLS(console.log);
  getFID(console.log);
  getFCP(console.log);
  getLCP(console.log);
  getTTFB(console.log);
};
```

### API Performance

```typescript
// apps/api/src/middleware.ts
app.use((req, res, next) => {
  const start = Date.now();
  
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`${req.method} ${req.url} - ${duration}ms`);
    recordMetric('api.latency', duration, {
      endpoint: req.url,
      method: req.method,
    });
  });

  next();
});
```

---

## ✅ Performance Checklist

- [ ] Code splitting implemented
- [ ] Lazy loading on routes
- [ ] Images optimized (WebP, responsive)
- [ ] HTTP caching configured
- [ ] Application caching added
- [ ] Database queries optimized
- [ ] Indexes created
- [ ] Connection pooling enabled
- [ ] Compression enabled (Gzip)
- [ ] CDN configured
- [ ] Web Vitals monitoring
- [ ] API performance monitoring

---

## 🎯 Expected Results

After implementing Phase 7:
- **Web**: LCP < 2s, FID < 100ms, CLS < 0.1
- **API**: P50 < 100ms, P99 < 500ms
- **Mobile**: TTI < 3s, Memory usage < 100MB
- **Bundle size**: JS < 500KB (gzipped)

---

**Status**: Phase 7 Complete ✅
**Next Phase**: Enterprise Features (Phase 8)
